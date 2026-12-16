import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';

import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    CardFooter,
} from '@/components/ui/card';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

import useAuth from '@/context/useAuth.js';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { login } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const successMessage = location.state?.message;

    async function handleSubmit(e) {
        e.preventDefault();

        setLoading(true);
        setError('');

        try {
            const result = await login({ email, password });

            if (!result.success) {
                setError(result.message);
                return;
            }

            navigate('/dashboard', { replace: true });
        } catch (error) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#ECEAE4] px-4 py-10">
            <Card className="w-full max-w-md border-[#D8D5CD] bg-white text-[#18181B] shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
                <CardHeader className="space-y-2 text-center">
                    <div className="mx-auto flex size-9 items-center justify-center rounded-md bg-[#1B4332] text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
                        T
                    </div>

                    <CardTitle className="text-2xl font-semibold tracking-[-0.025em] text-[#18181B]">
                        TaskFlow
                    </CardTitle>

                    <CardDescription className="text-[#52525B]">
                        Sign in to manage your tasks
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    {successMessage && (
                        <div className="mb-4 rounded-md border border-[#C3D8CE] bg-[#E8F0EC] px-3 py-2.5 text-xs font-medium text-[#1B4332]">
                            {successMessage}
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-4"
                    >
                        <div className="space-y-2">
                            <Label
                                htmlFor="email"
                                className="text-xs font-medium text-[#18181B]"
                            >
                                Email
                            </Label>

                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="border-[#D8D5CD] bg-white text-[#18181B] placeholder:text-[#8E8D86] focus-visible:ring-[#1B4332]"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label
                                htmlFor="password"
                                className="text-xs font-medium text-[#18181B]"
                            >
                                Password
                            </Label>

                            <Input
                                id="password"
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="border-[#D8D5CD] bg-white text-[#18181B] placeholder:text-[#8E8D86] focus-visible:ring-[#1B4332]"
                            />
                        </div>

                        {error && (
                            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            className="h-9 w-full bg-[#1B4332] text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] hover:bg-[#143326]"
                            disabled={loading}
                        >
                            {loading ? 'Logging in...' : 'Login'}
                        </Button>
                    </form>
                </CardContent>

                <CardFooter className="justify-center border-t border-[#E5E2DA] pt-4">
                    <p className="text-xs text-[#52525B]">
                        Don&apos;t have an account?{' '}
                        <Link
                            to="/register"
                            className="font-medium text-[#1B4332] underline-offset-4 hover:text-[#143326] hover:underline"
                        >
                            Register
                        </Link>
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}

export default Login;
