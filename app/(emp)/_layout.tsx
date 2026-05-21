import { Redirect, Slot } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { isTokenExpired, useAuth } from "../../context/AuthContext";

export default function EmpLayout() {

    const { user, loading, logout } = useAuth();

    // Vérifier périodiquement l'expiration du token (optionnel)
    useEffect(() => {
        const checkTokenExpiration = () => {
            if (user?.token && isTokenExpired(user.token)) {
                console.log("🔴 Token expired, logging out...");
                logout();
            }
        };

        // Vérifier immédiatement
        checkTokenExpiration();

        // Vérifier toutes les minutes (optionnel, l'intercepteur 401 le fera aussi)
        const interval = setInterval(checkTokenExpiration, 60000);

        return () => clearInterval(interval);
    }, [user]);

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" color="#3b82f6" />
            </View>
        );
    }


    // ✅ PAS de user → login direct
    if (!user || !user.token || isTokenExpired(user.token)) {
        console.log("🔴 Token expired - redirect to login");
        return <Redirect href="/auth/login" />
    }



    if (user.Role !== "EMP") return <Redirect href="/forbidden" />;


    return <Slot />;
}

function logout() {
    throw new Error("Function not implemented.");
}
