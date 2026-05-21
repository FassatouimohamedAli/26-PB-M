import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView, Platform,
    StyleSheet,
    Text, TextInput, TouchableOpacity,
    View,
} from "react-native";
import { changePasswordReq } from "../../services/authService";

export default function ChangePasswordScreen() {
    const [newPwd, setNewPwd] = useState("");
    const [confirmPwd, setConfirmPwd] = useState("");
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [newFocused, setNewFocused] = useState(false);
    const [confirmFocused, setConfirmFocused] = useState(false);

    const router = useRouter();

    const getStrength = (pwd: string): { level: number; label: string; color: string } => {
        if (pwd.length === 0) return { level: 0, label: "", color: "#E5E7EB" };
        if (pwd.length < 6) return { level: 1, label: "Faible", color: "#EF4444" };
        if (pwd.length < 10) return { level: 2, label: "Moyen", color: "#F59E0B" };
        return { level: 3, label: "Fort", color: "#10B981" };
    };

    const strength = getStrength(newPwd);

    const handleChange = async () => {
        if (!newPwd || !confirmPwd) {
            Alert.alert("Champs requis", "Veuillez remplir tous les champs.");
            return;
        }
        if (newPwd !== confirmPwd) {
            Alert.alert("Erreur", "Les mots de passe ne correspondent pas.");
            return;
        }
        if (newPwd.length < 8) {
            Alert.alert("Erreur", "Le mot de passe doit contenir au moins 8 caractères.");
            return;
        }
        setLoading(true);
        try {
            await changePasswordReq(newPwd);
            Alert.alert("Succès", "Mot de passe changé avec succès !", [
                { text: "OK", onPress: () => router.replace("/(emp)/(tabs)/home") },
            ]);
        } catch (error: any) {
            const msg = error.response?.data || "Erreur lors du changement.";
            Alert.alert("Erreur", msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <LinearGradient
           colors={["#070F20", "#1c3865", "#1c3d70"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.6, y: 1 }}
            style={styles.container}
        >
            {/* Decorative elements */}
            <View style={styles.bgCircle1} />
            <View style={styles.bgCircle2} />

            <KeyboardAvoidingView
                style={styles.inner}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                {/* Icon header */}
                <View style={styles.header}>
                    <View style={styles.iconRing}>
                        <View style={styles.iconInner}>
                            <Ionicons name="lock-closed" size={30} color="#0A2463" />
                        </View>
                    </View>
                    <Text style={styles.title}>Nouveau mot de passe</Text>
                    <Text style={styles.subtitle}>
                        Pour votre sécurité, définissez un mot de passe robuste.
                    </Text>
                    <View style={styles.titleUnderline} />
                </View>

                {/* Card */}
                <View style={styles.card}>
                    <View style={styles.cardAccent} />

                    {/* Requirements info */}
                    <View style={styles.infoBox}>
                        <Ionicons name="information-circle-outline" size={14} color="#0A2463" />
                        <Text style={styles.infoText}>Minimum 8 caractères requis</Text>
                    </View>

                    {/* New password */}
                    <View>
                        <Text style={styles.fieldLabel}>Nouveau mot de passe</Text>
                        <View style={[styles.inputWrap, newFocused && styles.inputWrapFocused]}>
                            <View style={styles.inputIcon}>
                                <Ionicons name="lock-closed-outline" size={16} color={newFocused ? "#0A2463" : "#94a3b8"} />
                            </View>
                            <TextInput
                                style={[styles.input, { flex: 1 }]}
                                placeholder="Entrez votre mot de passe"
                                placeholderTextColor="#B0BDC8"
                                value={newPwd}
                                onChangeText={setNewPwd}
                                secureTextEntry={!showNew}
                                onFocus={() => setNewFocused(true)}
                                onBlur={() => setNewFocused(false)}
                            />
                            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowNew(!showNew)}>
                                <Ionicons name={showNew ? "eye-off-outline" : "eye-outline"} size={17} color="#94a3b8" />
                            </TouchableOpacity>
                        </View>

                        {/* Strength bar */}
                        {newPwd.length > 0 && (
                            <View style={styles.strengthWrap}>
                                <View style={styles.strengthBar}>
                                    <View style={[
                                        styles.strengthFill,
                                        {
                                            width: `${(strength.level / 3) * 100}%`,
                                            backgroundColor: strength.color,
                                        }
                                    ]} />
                                </View>
                                <Text style={[styles.strengthLabel, { color: strength.color }]}>{strength.label}</Text>
                            </View>
                        )}
                    </View>

                    {/* Confirm password */}
                    <View>
                        <Text style={styles.fieldLabel}>Confirmer le mot de passe</Text>
                        <View style={[styles.inputWrap, confirmFocused && styles.inputWrapFocused,
                        confirmPwd.length > 0 && confirmPwd !== newPwd && styles.inputWrapError]}>
                            <View style={styles.inputIcon}>
                                <Ionicons
                                    name="shield-checkmark-outline"
                                    size={16}
                                    color={confirmFocused ? "#0A2463" : "#94a3b8"}
                                />
                            </View>
                            <TextInput
                                style={[styles.input, { flex: 1 }]}
                                placeholder="Répétez votre mot de passe"
                                placeholderTextColor="#B0BDC8"
                                value={confirmPwd}
                                onChangeText={setConfirmPwd}
                                secureTextEntry={!showConfirm}
                                onFocus={() => setConfirmFocused(true)}
                                onBlur={() => setConfirmFocused(false)}
                            />
                            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowConfirm(!showConfirm)}>
                                <Ionicons name={showConfirm ? "eye-off-outline" : "eye-outline"} size={17} color="#94a3b8" />
                            </TouchableOpacity>
                        </View>
                        {confirmPwd.length > 0 && confirmPwd !== newPwd && (
                            <Text style={styles.errorHint}>Les mots de passe ne correspondent pas</Text>
                        )}
                        {confirmPwd.length > 0 && confirmPwd === newPwd && (
                            <View style={styles.matchHint}>
                                <Ionicons name="checkmark-circle" size={13} color="#10B981" />
                                <Text style={styles.matchHintText}>Mots de passe identiques</Text>
                            </View>
                        )}
                    </View>

                    {/* Button */}
                    <TouchableOpacity onPress={handleChange} disabled={loading} activeOpacity={0.9}>
                        <LinearGradient
                            colors={loading ? ["#9CA3AF", "#9CA3AF"] : ["#0B1D6E", "#0A2463", "#1044A0"]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.button}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <Text style={styles.buttonText}>Confirmer le changement</Text>
                                    <View style={styles.btnArrow}>
                                        <Ionicons name="checkmark" size={16} color="#0A2463" />
                                    </View>
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                <Text style={styles.footer}>© 2026 BTK — Accès sécurisé</Text>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    inner: { flex: 1, justifyContent: "center", paddingHorizontal: 24 },
    bgCircle1: {
        position: "absolute", width: 280, height: 280, borderRadius: 140,
        backgroundColor: "rgba(255,255,255,0.025)", top: -60, right: -80,
    },
    bgCircle2: {
        position: "absolute", width: 180, height: 180, borderRadius: 90,
        backgroundColor: "rgba(255,255,255,0.02)", bottom: 100, left: -50,
    },
    header: { alignItems: "center", marginBottom: 30 },
    iconRing: {
        width: 88, height: 88, borderRadius: 44,
        backgroundColor: "rgba(255,255,255,0.1)",
        justifyContent: "center", alignItems: "center",
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.15)",
    },
    iconInner: {
        width: 66, height: 66, borderRadius: 33,
        backgroundColor: "#fff",
        justifyContent: "center", alignItems: "center",
    },
    title: { fontSize: 26, fontWeight: "800", color: "#fff", letterSpacing: -0.6, marginBottom: 8 },
    subtitle: { fontSize: 13, color: "rgba(255,255,255,0.45)", textAlign: "center", lineHeight: 20, maxWidth: 260 },
    titleUnderline: { width: 36, height: 2, backgroundColor: "#C9A84C", borderRadius: 2, marginTop: 14 },

    card: {
        backgroundColor: "#fff",
        borderRadius: 24,
        padding: 24,
        gap: 18,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.25,
        shadowRadius: 40,
        elevation: 14,
    },
    cardAccent: {
        position: "absolute", top: 0, left: 0, right: 0, height: 3,
        backgroundColor: "#C9A84C",
    },
    infoBox: {
        flexDirection: "row", alignItems: "center", gap: 7,
        backgroundColor: "#E8EEFF", borderRadius: 10,
        paddingHorizontal: 12, paddingVertical: 9,
    },
    infoText: { fontSize: 12, color: "#0A2463", fontWeight: "600" },

    fieldLabel: {
        fontSize: 11, fontWeight: "700", color: "#64748B",
        textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 8,
    },
    inputWrap: {
        flexDirection: "row", alignItems: "center",
        backgroundColor: "#F8FAFC", borderRadius: 14,
        borderWidth: 1.5, borderColor: "#E5E7EB",
        height: 52,
        paddingRight: 12,
    },
    inputWrapFocused: { borderColor: "#0A2463", backgroundColor: "#EEF2FF" },
    inputWrapError: { borderColor: "#EF4444", backgroundColor: "#FEF2F2" },
    inputIcon: { width: 44, height: "100%", alignItems: "center", justifyContent: "center" },
    input: { fontSize: 15, color: "#0f172a", fontWeight: "500" },
    eyeBtn: { padding: 4 },

    strengthWrap: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
    strengthBar: { flex: 1, height: 4, backgroundColor: "#E5E7EB", borderRadius: 2, overflow: "hidden" },
    strengthFill: { height: "100%", borderRadius: 2 },
    strengthLabel: { fontSize: 11, fontWeight: "700", minWidth: 40, textAlign: "right" },

    errorHint: { fontSize: 12, color: "#EF4444", fontWeight: "600", marginTop: 6 },
    matchHint: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 },
    matchHintText: { fontSize: 12, color: "#10B981", fontWeight: "600" },

    button: {
        height: 52, borderRadius: 14,
        flexDirection: "row", alignItems: "center",
        justifyContent: "center", gap: 12,
    },
    buttonText: { color: "#fff", fontWeight: "800", fontSize: 15, letterSpacing: -0.2 },
    btnArrow: {
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: "#fff",
        alignItems: "center", justifyContent: "center",
    },
    footer: { textAlign: "center", color: "rgba(255,255,255,0.3)", fontSize: 11, marginTop: 22 },
});