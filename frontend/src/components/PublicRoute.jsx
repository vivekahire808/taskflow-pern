import { Navigate, Outlet } from 'react-router';
import useAuth from '@/context/useAuth.js';

function PublicRoute() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Loading...</p>
            </div>
        );
    }

    // Already logged in? Go to Dashboard.
    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}

export default PublicRoute;