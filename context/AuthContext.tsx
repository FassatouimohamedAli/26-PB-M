import { setSessionCache } from "@/services/axiosInstance";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { jwtDecode } from "jwt-decode";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

export interface User {
    token: string;
    Role: string;
    refreshToken: string;
    passwordMustChange: boolean;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (data: User) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

/** Vérifie si le token JWT est expiré */
export const isTokenExpired = (token: string): boolean => {
    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        const now = Date.now() / 1000;
        return payload.exp < now;
    } catch {
        return true;
    }
};

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [biometricEnabled, setBiometricEnabled] = useState(true);

    useEffect(() => {
        const restoreSession = async () => {
            try {
                const stored = await AsyncStorage.getItem("user");

                if (!stored) {
                    setUser(null);
                    return;
                }

                const parsed: User = JSON.parse(stored);

                if (!parsed?.token) {
                    setUser(null);
                    return;
                }

                if (isTokenExpired(parsed.token)) {
                    // ✅ CORRECTION : Ne pas appeler logout() ici
                    // Juste nettoyer et laisser le layout rediriger
                    await AsyncStorage.removeItem("user");
                    // 🔥 garde user pour biométrique
                    setUser(null);
                    setSessionCache(null);
                    return;
                }

                setUser(parsed);
                setSessionCache(parsed);

            } catch (e) {
                console.error("Session restore error:", e);
                setUser(null);
            } finally {
                // 🔥 TOUJOURS arrêter loading
                setLoading(false);
            }
        };

        restoreSession();
    }, []);

    const login = async (data: User) => {
        await AsyncStorage.setItem("user", JSON.stringify(data));
        setSessionCache(data);
        setUser(data);


    };


    const logout = async () => {
        await AsyncStorage.removeItem("user");
        setSessionCache(null);
        setUser(null);

        router.replace("/auth/login");
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside AuthProvider");
    return context;
};

export const getUnixFromToken = (token: string): string => { try { const decoded = jwtDecode<any>(token); return decoded.sub; } catch { return ""; } };