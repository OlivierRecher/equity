import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as storage from '../utils/storage';
import { apiLogin, apiRegister, apiUpdateProfile, setAuthHeaders, clearAuthHeaders, setOnUnauthorized } from '../services/api';

// ─────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────

interface AuthUser {
    id: string;
    name: string;
    email: string;
}

interface UpdateProfileInput {
    name?: string;
    email?: string;
    currentPassword?: string;
    newPassword?: string;
}

interface AuthContextType {
    user: AuthUser | null;
    groupId: string | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    switchGroup: (newGroupId: string) => Promise<void>;
    updateProfile: (input: UpdateProfileInput) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

// ─────────────────────────────────────────────────
// Storage keys
// ─────────────────────────────────────────────────

const STORE_KEYS = {
    TOKEN: 'equity_token',
    USER_ID: 'equity_user_id',
    USER_NAME: 'equity_user_name',
    USER_EMAIL: 'equity_user_email',
    GROUP_ID: 'equity_group_id',
} as const;

// ─────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [groupId, setGroupId] = useState<string | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Restore session from storage on mount
    useEffect(() => {
        (async () => {
            try {
                const token = await storage.getItem(STORE_KEYS.TOKEN);
                const userId = await storage.getItem(STORE_KEYS.USER_ID);
                const userName = await storage.getItem(STORE_KEYS.USER_NAME);
                const userEmail = await storage.getItem(STORE_KEYS.USER_EMAIL);
                const storedGroupId = await storage.getItem(STORE_KEYS.GROUP_ID);

                if (token && userId && userName && userEmail) {
                    setUser({ id: userId, name: userName, email: userEmail });
                    setGroupId(storedGroupId);
                    setToken(token);
                    setAuthHeaders(token, storedGroupId);
                }
            } catch {
                // Storage unavailable — start logged out
            } finally {
                setIsLoading(false);
            }
        })();
    }, []);

    const persistSession = useCallback(
        async (authUser: AuthUser, authGroupId: string | null, authToken: string) => {
            setUser(authUser);
            setGroupId(authGroupId);
            setToken(authToken);
            setAuthHeaders(authToken, authGroupId);

            await storage.setItem(STORE_KEYS.TOKEN, authToken);
            await storage.setItem(STORE_KEYS.USER_ID, authUser.id);
            await storage.setItem(STORE_KEYS.USER_NAME, authUser.name);
            await storage.setItem(STORE_KEYS.USER_EMAIL, authUser.email);
            if (authGroupId) {
                await storage.setItem(STORE_KEYS.GROUP_ID, authGroupId);
            } else {
                await storage.deleteItem(STORE_KEYS.GROUP_ID);
            }
        },
        [],
    );

    const login = useCallback(
        async (email: string, password: string) => {
            const result = await apiLogin(email, password);
            await persistSession(result.user, result.groupId, result.token);
        },
        [persistSession],
    );

    const register = useCallback(
        async (name: string, email: string, password: string) => {
            const result = await apiRegister(name, email, password);
            await persistSession(result.user, result.groupId, result.token);
        },
        [persistSession],
    );

    const logout = useCallback(async () => {
        setUser(null);
        setGroupId(null);
        setToken(null);
        clearAuthHeaders();

        try {
            await storage.deleteItem(STORE_KEYS.TOKEN);
            await storage.deleteItem(STORE_KEYS.USER_ID);
            await storage.deleteItem(STORE_KEYS.USER_NAME);
            await storage.deleteItem(STORE_KEYS.USER_EMAIL);
            await storage.deleteItem(STORE_KEYS.GROUP_ID);
        } catch {
            // Storage unavailable — ignore
        }
    }, []);

    // Auto-logout on 401 (expired/rotated token)
    useEffect(() => {
        setOnUnauthorized(() => {
            logout();
        });
    }, [logout]);

    const updateProfile = useCallback(
        async (input: UpdateProfileInput) => {
            const result = await apiUpdateProfile(input);
            const updatedUser = result.user;
            setUser(updatedUser);

            try {
                await storage.setItem(STORE_KEYS.USER_NAME, updatedUser.name);
                await storage.setItem(STORE_KEYS.USER_EMAIL, updatedUser.email);
            } catch {
                // Storage unavailable — ignore
            }
        },
        [],
    );

    const switchGroup = useCallback(
        async (newGroupId: string) => {
            setGroupId(newGroupId);
            if (token) {
                setAuthHeaders(token, newGroupId);
            }
            try {
                await storage.setItem(STORE_KEYS.GROUP_ID, newGroupId);
            } catch {
                // Storage unavailable — ignore
            }
        },
        [token],
    );

    return (
        <AuthContext.Provider value={{ user, groupId, isLoading, login, register, logout, switchGroup, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
}

// ─────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
