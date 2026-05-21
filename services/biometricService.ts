import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import { refreshTokenRequest } from "./authService";

const STORAGE_KEYS = {
    REFRESH_TOKEN: "refreshToken",
    BIOMETRIC_AVAILABLE: "biometric_available"
};

export const isBiometricAvailable = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    return hasHardware && enrolled;
};

export const authenticateBiometric = async () => {
    const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Authentification biométrique",
        fallbackLabel: "Utiliser mot de passe",
        cancelLabel: "Annuler",
    });
    return result.success;
};

export const saveBiometricCredentials = async (refreshToken: string) => {
    try {
        await SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
        await SecureStore.setItemAsync(STORAGE_KEYS.BIOMETRIC_AVAILABLE, "true");
        console.log("✅ Biometric credentials ajouter sucess");
    } catch (error) {
        console.error("Error ajouter biometric credentials:", error);
    }
};

// 🔥 CORRIGÉ : retourne TOUTE la réponse Auth
export const loginWithBiometric = async (): Promise<{
    token: string;
    Role: string;
    refreshToken: string;
    passwordMustChange: boolean;
} | null> => {
    try {
        console.log("🔐 Starting biometric login...");

        // ✅ 1. Vérifier la disponibilité du biométrique
        const isAvailable = await isBiometricAvailable();
        if (!isAvailable) {
            console.log("❌ Biometric non Dispo");
            await clearBiometricCredentials();
            return null;
        }

        // ✅ 2. Récupérer le refresh token
        const refreshToken = await SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
        if (!refreshToken) {
            console.log("❌ Non refresh token existe");
            await clearBiometricCredentials();
            return null;
        }

        // ✅ 3. Authentification biométrique
        const authSuccess = await authenticateBiometric();
        if (!authSuccess) {
            console.log("❌ Biometric auth failed or cancelled");
            return null; // ⚠️ Ne pas supprimer les credentials si user annule
        }

        // ✅ 4. Demander un nouveau token à l'API
        console.log("🔄 Refreshing token...");
        const response = await refreshTokenRequest(refreshToken);

        console.log("✅ New auth data received", {
            hasToken: !!response.token,
            role: response.Role,
            hasRefreshToken: !!response.refreshToken
        });

        // ✅ 5. Retourner toute la réponse
        return {
            token: response.token,
            Role: response.Role,
            refreshToken: response.refreshToken,
            passwordMustChange: response.passwordMustChange || false
        };

    } catch (error: any) {
        console.error("Biometric login error:", {
            status: error?.response?.status,
            message: error?.message,
            data: error?.response?.data
        });

        // ✅ CORRIGÉ : Supprimer les credentials si le token est expiré
        if (error?.response?.status === 401 || error?.response?.status === 403) {
            console.log("🗑️ Token expiré/invalide - Clearing biometric credentials");
            await clearBiometricCredentials();
        }

        return null;
    }
};
export const clearBiometricCredentials = async () => {
    await SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
    await SecureStore.deleteItemAsync(STORAGE_KEYS.BIOMETRIC_AVAILABLE);
    console.log("🗑️ Biometric credentials cleared");
};

/*export const canUseBiometric = async (): Promise<boolean> => {
    const refreshToken = await SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
    const bioAvailable = await SecureStore.getItemAsync(STORAGE_KEYS.BIOMETRIC_AVAILABLE);
    const hasBiometric = await isBiometricAvailable();

    return !!(refreshToken && bioAvailable === "true" && hasBiometric);
};
*/
export const canUseBiometric = async (): Promise<boolean> => {
    try {
        const refreshToken = await SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
        const bioAvailable = await SecureStore.getItemAsync(STORAGE_KEYS.BIOMETRIC_AVAILABLE);
        const hasBiometric = await isBiometricAvailable();

        const canUse = !!(refreshToken && bioAvailable === "true" && hasBiometric);

        if (!canUse) {
            console.log("❌ Cannot use biometric:", {
                hasRefreshToken: !!refreshToken,
                bioAvailable: bioAvailable === "true",
                hasBiometric
            });
        }

        return canUse;
    } catch (error) {
        console.error("Error checking if can use biometric:", error);
        return false;
    }
};