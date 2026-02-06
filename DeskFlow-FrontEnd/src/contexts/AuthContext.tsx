import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export interface User {
    id: string;
    email: string;
    fullName: string;
    role: 'Admin' | 'Employee';
    avatarUrl?: string;
}

export interface AuthContextType {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isAdmin: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, fullName: string, role?: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const API_URL = 'http://localhost:5125/api';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(() => localStorage.getItem('deskflow_token'));
    const [isLoading, setIsLoading] = useState(true);

    // Fetch user info on initial load if token exists
    useEffect(() => {
        const initAuth = async () => {
            if (token) {
                try {
                    const response = await fetch(`${API_URL}/auth/me`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });

                    if (response.ok) {
                        const userData = await response.json();
                        setUser({
                            id: userData.id,
                            email: userData.email,
                            fullName: userData.fullName,
                            role: userData.role as 'Admin' | 'Employee',
                            avatarUrl: userData.avatarUrl
                        });
                    } else {
                        // Token invalid, clear it
                        localStorage.removeItem('deskflow_token');
                        setToken(null);
                    }
                } catch (err) {
                    console.error('Auth initialization failed:', err);
                    localStorage.removeItem('deskflow_token');
                    setToken(null);
                }
            }
            setIsLoading(false);
        };

        initAuth();
    }, [token]);

    const login = async (email: string, password: string) => {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Login failed');
        }

        const data = await response.json();

        localStorage.setItem('deskflow_token', data.token);
        setToken(data.token);
        setUser({
            id: data.userId,
            email: data.email,
            fullName: data.fullName,
            role: data.role as 'Admin' | 'Employee',
            avatarUrl: data.avatarUrl
        });
    };

    const register = async (email: string, password: string, fullName: string, role: string = 'Employee') => {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {})
            },
            body: JSON.stringify({ email, password, fullName, role })
        });

        if (!response.ok) {
            let errorMessage = 'Registration failed';
            try {
                const error = await response.json();
                errorMessage = error.error || errorMessage;
            } catch {
                if (response.status === 403) errorMessage = 'You are not authorized to create an Admin account.';
                else if (response.status === 401) errorMessage = 'Unauthorized session.';
                else errorMessage = `Server error: ${response.status}`;
            }
            throw new Error(errorMessage);
        }

        const data = await response.json();

        // Only auto-login if registering for self (no token means self-registration)
        if (!token) {
            localStorage.setItem('deskflow_token', data.token);
            setToken(data.token);
            setUser({
                id: data.userId,
                email: data.email,
                fullName: data.fullName,
                role: data.role as 'Admin' | 'Employee',
                avatarUrl: data.avatarUrl
            });
        }
    };

    const logout = () => {
        localStorage.removeItem('deskflow_token');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            isAuthenticated: !!user,
            isAdmin: user?.role === 'Admin',
            isLoading,
            login,
            register,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}
