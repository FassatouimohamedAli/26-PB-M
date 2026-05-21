import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import Constants from "expo-constants";
/*
//const API_URL = "http://localhost:8081/api"; // ⚠️ Remplace par ton IP locale (pas localhost)
const API_URL = "http://192.168.10.36:8081/api"; // ⚠️ Remplace par ton IP locale (pas localhost)
const axiosInstance = axios.create({
    baseURL: API_URL,
    timeout: 10000,
});
*/

const getApiUrl = () => {
    const debuggerHost = Constants.expoConfig?.hostUri?.split(":")[0];
    if (debuggerHost) return `http://${debuggerHost}:8081/api`;
    return "http://localhost:8081/api"; // fallback
};

const API_URL = getApiUrl();

console.log("API_URL:", API_URL); // ✅ vérifie l'IP dans le terminal

const axiosInstance = axios.create({
    baseURL: API_URL,
    timeout: 10000,
});


let sessionCache: { token: string; Role: string; refreshToken: string; passwordMustChange: boolean } | null = null;

export const setSessionCache = (user: typeof sessionCache) => {
    sessionCache = user;
};

// Intercepteur REQUEST : ajoute le token JWT
axiosInstance.interceptors.request.use(
    async (config) => {
        const user = sessionCache ?? JSON.parse(await AsyncStorage.getItem("user") ?? "null");
        if (user?.token) {
            config.headers.Authorization = `Bearer ${user.token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Intercepteur RESPONSE : gère les 401 (token expiré/invalide)
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            console.log("🔐 401 Unauthorized - Token expired or invalid");

            try {
                // Nettoyer la session
                await AsyncStorage.removeItem("user");
                setSessionCache(null);

                // Nettoyer les credentials biométriques
                try {
                    const { clearBiometricCredentials } = require("../services/biometricService");
                    await clearBiometricCredentials();
                } catch (e) {
                    // Ignorer
                }

                // Rediriger vers login
                const { router } = require("expo-router");
                router.replace("/auth/login");

            } catch (e) {
                console.error("Logout error:", e);
            }
        }

        return Promise.reject(error);
    }
);

/*
session auto 
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const stored = await AsyncStorage.getItem("user");
                if (!stored) throw new Error("No session");

                const user = JSON.parse(stored);
                if (!user?.refreshToken) throw new Error("No refresh token");

                const newData = await refreshTokenRequest(user.refreshToken);

                const updatedUser = {
                    ...user,
                    token: newData.token,
                };

                await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
                setSessionCache(updatedUser);

                originalRequest.headers.Authorization = `Bearer ${newData.token}`;
                return axiosInstance(originalRequest);

            } catch (e) {
                await AsyncStorage.removeItem("user");
                setSessionCache(null);

                return Promise.reject(error);
            }
        }

        return Promise.reject(error);
    }
);
*/
export default axiosInstance;

