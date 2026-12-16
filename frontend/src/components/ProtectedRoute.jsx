import { Navigate, Outlet } from 'react-router';
import useAuth from '@/context/useAuth.js';

function ProtectedRoute() {
    const { user, loading, authError, checkAuth } = useAuth();

    // Wait until authentication checking finishes.
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Checking authentication...</p>
            </div>
        );
    }

    // If session verification failed because of a network/server issue,
    // don't incorrectly redirect the user to Login.
    if (authError) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                <p>{authError}</p>

                <button
                    onClick={checkAuth}
                    className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
                >
                    Try again
                </button>
            </div>
        );
    }

    // Redirect unauthenticated users.
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Render the protected child route.
    return <Outlet />;
}

export default ProtectedRoute;