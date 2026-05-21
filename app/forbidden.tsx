import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Fonts } from "../constants/fonts";
import { useAuth } from "../context/AuthContext";

export default function ForbiddenScreen() {
    const { logout } = useAuth();
    const router = useRouter();

    const handleLogout = async () => {
        await logout();
        router.replace("/auth/login");
    };

    return (
        <View style={styles.container}>
            <Ionicons name="shield-checkmark" size={72} color="#ef4444" />
            <Text style={styles.code}>403</Text>
            <Text style={styles.title}>Accès refusé</Text>
            <Text style={styles.subtitle}>
                Vous n'avez pas les permissions nécessaires pour accéder à cette application.
            </Text>
            <TouchableOpacity style={styles.button} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={20} color="#fff" />
                <Text style={styles.buttonText}>Se déconnecter</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f9fafb",
        justifyContent: "center",
        alignItems: "center",
        padding: 32,
    },
    code: {
        fontSize: 64,
        fontFamily: Fonts.semiBold,
        color: "#ef4444",
        marginTop: 16,
    },
    title: {
        fontSize: 22,
        fontFamily: Fonts.semiBold,
        marginTop: 8,
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 14,
        fontFamily: Fonts.regular,
        color: "#6b7280",
        textAlign: "center",
        lineHeight: 22,
        marginBottom: 40,
    },
    button: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#ef4444",
        paddingVertical: 14,
        paddingHorizontal: 32,
        borderRadius: 8,
    },
    buttonText: {
        color: "#fff",
        fontSize: 16,
        fontFamily: Fonts.semiBold,
    },
});