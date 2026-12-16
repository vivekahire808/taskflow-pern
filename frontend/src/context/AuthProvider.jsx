import { useState, useEffect } from 'react';

import AuthContext from './AuthContext.jsx';
import {
    loginUser,
    getCurrentUser,
} from '../services/authService.js';

function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState(null);

    // Check whether an existing session is valid.
    async function checkAuth() {
        setLoading(true);
        setAuthError(null);

        try {
            const token = localStorage.getItem('taskflow_token');

            if (!token) {
                setUser(null);
                return;
            }

            const result = await getCurrentUser();

            setUser(result.data.user);
        } catch (error) {
            if (error.response?.status === 401) {
                // Invalid or expired token.
                localStorage.removeItem('taskflow_token');
                setUser(null);
            } else {
                // Network or server problem.
                setAuthError(
                    'Unable to verify your session. Please try again.'
                );
            }
        } finally {
            setLoading(false);
        }
    }

    // Run the session check when the application starts.
    useEffect(() => {
        checkAuth();
    }, []);

    // Log in a user.
    async function login(credentials) {
        try {
            const result = await loginUser(credentials);

            const token = result.data.token;
            const loggedInUser = result.data.user;

            localStorage.setItem('taskflow_token', token);

            setUser(loggedInUser);
            setAuthError(null);

            return { success: true };
        } catch (error) {
            const message =
                error.response?.data?.message ||
                'Login failed. Please try again.';

            return {
                success: false,
                message,
            };
        }
    }

    // Log out a user.
    function logout() {
        localStorage.removeItem('taskflow_token');

        setUser(null);
        setAuthError(null);
    }

    const value = {
        user,
        loading,
        authError,
        login,
        logout,
        checkAuth,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;