import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

import useAuth from '@/context/useAuth.js';

import {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
} from '@/services/taskService.js';

const STATUS_LABELS = {
    pending: 'Pending',
    in_progress: 'In Progress',
    completed: 'Completed',
};

const STATUS_STYLES = {
    pending: 'bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]',
    in_progress: 'bg-[#DBEAFE] text-[#1E40AF] border border-[#BFDBFE]',
    completed: 'bg-[#E8F0EC] text-[#1B4332] border border-[#C3D8CE]',
};

const STATUS_DOTS = {
    pending: 'bg-[#B45309]',
    in_progress: 'bg-[#1E40AF]',
    completed: 'bg-[#1B4332]',
};

const FILTER_OPTIONS = [
    { label: 'All tasks', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Completed', value: 'completed' },
];

const STATUS_OPTIONS = [
    { label: 'Pending', value: 'pending' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Completed', value: 'completed' },
];

function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState('');

    const [statusFilter, setStatusFilter] = useState('all');
    const [statusUpdatingId, setStatusUpdatingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    async function loadTasks() {
        setLoading(true);
        setError('');

        try {
            const result = await getTasks();
            setTasks(result.data.tasks);
        } catch (error) {
            if (error.response?.status === 401) {
                logout();
                navigate('/login', { replace: true });
                return;
            }

            setError(
                error.response?.data?.message ||
                'Unable to load tasks. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadTasks();
    }, []);

    const statistics = useMemo(() => ({
        total: tasks.length,
        pending: tasks.filter(
            (task) => task.status === 'pending'
        ).length,
        inProgress: tasks.filter(
            (task) => task.status === 'in_progress'
        ).length,
        completed: tasks.filter(
            (task) => task.status === 'completed'
        ).length,
    }), [tasks]);

    const filteredTasks = useMemo(() => {
        if (statusFilter === 'all') return tasks;

        return tasks.filter(
            (task) => task.status === statusFilter
        );
    }, [tasks, statusFilter]);

    function openCreateDialog() {
        setEditingTask(null);
        setTitle('');
        setDescription('');
        setFormError('');
        setDialogOpen(true);
    }

    function openEditDialog(task) {
        setEditingTask(task);
        setTitle(task.title);
        setDescription(task.description || '');
        setFormError('');
        setDialogOpen(true);
    }

    async function handleSubmit(e) {
        e.preventDefault();

        setFormLoading(true);
        setFormError('');

        const taskData = {
            title: title.trim(),
            description: description.trim(),
        };

        try {
            if (editingTask) {
                const result = await updateTask(
                    editingTask.id,
                    taskData
                );

                const updatedTask = result.data.task;

                setTasks((currentTasks) =>
                    currentTasks.map((task) =>
                        task.id === updatedTask.id
                            ? updatedTask
                            : task
                    )
                );
            } else {
                const result = await createTask(taskData);

                setTasks((currentTasks) => [
                    result.data.task,
                    ...currentTasks,
                ]);
            }

            setDialogOpen(false);
            setTitle('');
            setDescription('');
            setEditingTask(null);
        } catch (error) {
            setFormError(
                error.response?.data?.message ||
                'Unable to save task. Please try again.'
            );
        } finally {
            setFormLoading(false);
        }
    }

    async function handleStatusChange(taskId, newStatus) {
        setStatusUpdatingId(taskId);
        setError('');

        try {
            const result = await updateTask(taskId, {
                status: newStatus,
            });

            const updatedTask = result.data.task;

            setTasks((currentTasks) =>
                currentTasks.map((task) =>
                    task.id === updatedTask.id
                        ? updatedTask
                        : task
                )
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to update task status.'
            );
        } finally {
            setStatusUpdatingId(null);
        }
    }

    async function handleDelete(taskId) {
        const confirmed = window.confirm(
            'Are you sure you want to delete this task?'
        );

        if (!confirmed) return;

        setDeletingId(taskId);
        setError('');

        try {
            await deleteTask(taskId);

            setTasks((currentTasks) =>
                currentTasks.filter(
                    (task) => task.id !== taskId
                )
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to delete task.'
            );
        } finally {
            setDeletingId(null);
        }
    }

    function handleLogout() {
        logout();
        navigate('/login', { replace: true });
    }

    const metrics = [
        { label: 'TOTAL TASKS', value: statistics.total, dot: 'bg-[#18181B]' },
        { label: 'PENDING', value: statistics.pending, dot: 'bg-[#B45309]' },
        { label: 'IN PROGRESS', value: statistics.inProgress, dot: 'bg-[#1E40AF]' },
        { label: 'COMPLETED', value: statistics.completed, dot: 'bg-[#1B4332]' },
    ];

    const initials = user?.name
        ? user.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()
        : 'U';

    return (
        <div className="min-h-screen bg-[#ECEAE4]">

            {/* Sticky Navigation */}
            <header className="sticky top-0 z-40 h-14 border-b border-[#D8D5CD] bg-[#F5F4F0]">
                <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6">

                    <div className="flex items-center gap-2.5">
                        <div className="flex size-7 items-center justify-center rounded-md bg-[#1B4332] text-xs font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
                            T
                        </div>

                        <span className="text-sm font-semibold tracking-tight text-[#18181B]">
                            TaskFlow
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            onClick={openCreateDialog}
                            size="sm"
                            className="h-8 bg-[#1B4332] px-3 text-xs text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] hover:bg-[#143326]"
                        >
                            + New Task
                        </Button>

                        <div className="hidden h-6 w-px bg-[#D8D5CD] sm:block" />

                        <div className="flex items-center gap-2">
                            <div className="flex size-8 items-center justify-center rounded-full border border-[#C3D8CE] bg-[#E8F0EC] text-xs font-semibold text-[#1B4332]">
                                {initials}
                            </div>

                            <span className="hidden max-w-32 truncate text-xs font-medium text-[#52525B] sm:block">
                                {user?.name || 'User'}
                            </span>

                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleLogout}
                                className="h-8 px-2 text-xs text-[#52525B] hover:bg-[#E5E2DA] hover:text-[#18181B]"
                            >
                                Logout
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">

                {/* Page Heading */}
                <section className="mb-7">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E8D86]">
                        Workspace
                    </p>

                    <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#18181B] sm:text-3xl">
                        Overview
                    </h1>

                    <p className="mt-1 text-sm text-[#52525B]">
                        Manage your tasks and track your progress.
                    </p>
                </section>

                {/* Compact Metric Strip */}
                <section className="mb-9 overflow-hidden rounded-lg border border-[#D8D5CD] bg-white shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
                    <div className="grid grid-cols-2 divide-x divide-y divide-[#E5E2DA] sm:grid-cols-4 sm:divide-y-0">
                        {metrics.map((metric) => (
                            <div
                                key={metric.label}
                                className="flex min-h-[76px] flex-col justify-center px-4 py-3 sm:px-5"
                            >
                                <div className="mb-1.5 flex items-center gap-2">
                                    <span className={`size-1.5 rounded-full ${metric.dot}`} />

                                    <span className="text-[10px] font-semibold tracking-[0.08em] text-[#52525B]">
                                        {metric.label}
                                    </span>
                                </div>

                                <p className="text-2xl font-semibold leading-none tracking-tight tabular-nums text-[#18181B]">
                                    {metric.value}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Task List Heading */}
                <section>
                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight text-[#18181B]">
                                Tasks
                            </h2>

                            <p className="mt-0.5 text-xs text-[#52525B]">
                                {filteredTasks.length} tasks displayed
                            </p>
                        </div>

                        <div className="w-full sm:w-44">
                            <Select
                                items={FILTER_OPTIONS}
                                value={statusFilter}
                                onValueChange={(value) =>
                                    setStatusFilter(value ?? 'all')
                                }
                            >
                                <SelectTrigger className="h-9 w-full border-[#D8D5CD] bg-white text-xs text-[#18181B]">
                                    <SelectValue placeholder="Filter tasks" />
                                </SelectTrigger>

                                <SelectContent className="border-[#D8D5CD] bg-white">
                                    <SelectGroup>
                                        {FILTER_OPTIONS.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                            <span>{error}</span>

                            <Button
                                size="sm"
                                variant="outline"
                                onClick={loadTasks}
                                className="h-7 border-red-200 bg-white text-xs text-red-700 hover:bg-red-100/50"
                            >
                                Retry
                            </Button>
                        </div>
                    )}

                    {/* Unified Task Container */}
                    <div className="overflow-hidden rounded-lg border border-[#D8D5CD] bg-white shadow-[0_1px_2px_rgba(24,24,27,0.04)]">

                        {loading ? (
                            <div className="px-4 py-12 text-center text-sm text-[#52525B]">
                                Loading tasks...
                            </div>
                        ) : filteredTasks.length === 0 ? (
                            <div className="px-4 py-14 text-center">
                                <p className="text-sm font-medium text-[#18181B]">
                                    {tasks.length === 0
                                        ? 'No tasks yet'
                                        : 'No matching tasks'}
                                </p>

                                <p className="mt-1 text-xs text-[#52525B]">
                                    {tasks.length === 0
                                        ? 'Create your first task to get started.'
                                        : 'Try changing your status filter.'}
                                </p>

                                {tasks.length === 0 && (
                                    <Button
                                        onClick={openCreateDialog}
                                        size="sm"
                                        className="mt-4 bg-[#1B4332] text-white hover:bg-[#143326]"
                                    >
                                        Create Task
                                    </Button>
                                )}
                            </div>
                        ) : (
                            filteredTasks.map((task, index) => (
                                <div
                                    key={task.id}
                                    className={`flex flex-col gap-3 px-4 py-3 transition-colors hover:bg-[#F8F7F4] sm:flex-row sm:items-center sm:gap-4 sm:px-5 ${
                                        index !== filteredTasks.length - 1
                                            ? 'border-b border-[#E5E2DA]'
                                            : ''
                                    }`}
                                >
                                    {/* Status Indicator */}
                                    <div className="hidden shrink-0 sm:block">
                                        <span
                                            className={`block size-2 rounded-full ${
                                                STATUS_DOTS[task.status] ||
                                                'bg-[#8E8D86]'
                                            }`}
                                        />
                                    </div>

                                    {/* Task Information */}
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="break-words text-sm font-medium text-[#18181B]">
                                                {task.title}
                                            </h3>

                                            <span className="text-[10px] tabular-nums text-[#8E8D86]">
                                                #{task.id}
                                            </span>
                                        </div>

                                        {task.description && (
                                            <p className="mt-1 line-clamp-1 break-words text-xs text-[#52525B]">
                                                {task.description}
                                            </p>
                                        )}
                                    </div>

                                    {/* Status and Actions */}
                                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${
                                                STATUS_STYLES[task.status] ||
                                                'border border-[#E5E2DA] bg-[#F5F4F0] text-[#52525B]'
                                            }`}
                                        >
                                            {STATUS_LABELS[task.status] ||
                                                task.status}
                                        </span>

                                        <div className="w-32">
                                            <Select
                                                items={STATUS_OPTIONS}
                                                value={task.status}
                                                disabled={
                                                    statusUpdatingId === task.id
                                                }
                                                onValueChange={(value) => {
                                                    if (value) {
                                                        handleStatusChange(
                                                            task.id,
                                                            value
                                                        );
                                                    }
                                                }}
                                            >
                                                <SelectTrigger className="h-8 w-full border-[#D8D5CD] bg-white text-[11px] text-[#18181B]">
                                                    <SelectValue placeholder="Status" />
                                                </SelectTrigger>

                                                <SelectContent className="border-[#D8D5CD] bg-white">
                                                    <SelectGroup>
                                                        {STATUS_OPTIONS.map(
                                                            (option) => (
                                                                <SelectItem
                                                                    key={option.value}
                                                                    value={option.value}
                                                                >
                                                                    {option.label}
                                                                </SelectItem>
                                                            )
                                                        )}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                openEditDialog(task)
                                            }
                                            className="h-8 px-2 text-xs text-[#52525B] hover:bg-[#F5F4F0] hover:text-[#18181B]"
                                        >
                                            Edit
                                        </Button>

                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            disabled={deletingId === task.id}
                                            onClick={() =>
                                                handleDelete(task.id)
                                            }
                                            className="h-8 px-2 text-xs text-[#8E8D86] hover:bg-red-50 hover:text-red-600"
                                        >
                                            {deletingId === task.id
                                                ? 'Deleting...'
                                                : 'Delete'}
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </main>

            {/* Create / Edit Dialog */}
            <Dialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
            >
                <DialogContent className="w-[calc(100%-2rem)] border-[#D8D5CD] bg-white text-[#18181B] sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="tracking-tight text-[#18181B]">
                            {editingTask
                                ? 'Edit Task'
                                : 'Create New Task'}
                        </DialogTitle>

                        <DialogDescription className="text-[#52525B]">
                            {editingTask
                                ? 'Update your task details.'
                                : 'Add a new task to your workspace.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-4"
                    >
                        <div className="space-y-2">
                            <Label htmlFor="title" className="text-[#18181B]">
                                Task Title
                            </Label>

                            <Input
                                id="title"
                                placeholder="Enter task title"
                                value={title}
                                onChange={(e) =>
                                    setTitle(e.target.value)
                                }
                                maxLength={200}
                                required
                                className="border-[#D8D5CD] bg-white text-[#18181B] focus-visible:ring-[#1B4332]"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description" className="text-[#18181B]">
                                Description
                            </Label>

                            <Textarea
                                id="description"
                                placeholder="Describe your task..."
                                value={description}
                                onChange={(e) =>
                                    setDescription(e.target.value)
                                }
                                rows={4}
                                className="border-[#D8D5CD] bg-white text-[#18181B] focus-visible:ring-[#1B4332]"
                            />
                        </div>

                        {formError && (
                            <p className="text-sm text-destructive">
                                {formError}
                            </p>
                        )}

                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                                disabled={formLoading}
                                className="border-[#D8D5CD] bg-white text-[#18181B] hover:bg-[#F5F4F0]"
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                disabled={formLoading || !title.trim()}
                                className="bg-[#1B4332] text-white hover:bg-[#143326]"
                            >
                                {formLoading
                                    ? 'Saving...'
                                    : editingTask
                                        ? 'Save Changes'
                                        : 'Create Task'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default Dashboard;
