import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Animated,
    Image,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useAuth, User } from "../context/AuthContext";
import { loginRequest } from "../services/authService";
import { canUseBiometric, loginWithBiometric, saveBiometricCredentials } from "../services/biometricService";

export default function LoginForm() {
    const [unix, setUnix] = useState("");
    const [pwd, setPwd] = useState("");
    const [showPwd, setShowPwd] = useState(false);
    const [loading, setLoading] = useState(false);
    const [unixFocused, setUnixFocused] = useState(false);
    const [pwdFocused, setPwdFocused] = useState(false);
    const [showBiometric, setShowBiometric] = useState(false);
    const [biometricLoading, setBiometricLoading] = useState(false);

    const { login, user } = useAuth();
    const router = useRouter();
    const btnScale = useRef(new Animated.Value(1)).current;
    const biometricRunning = useRef(false);

    // ✅ Fallback pour le chargement initial
    useEffect(() => {
        const check = async () => {
            try {
                if (user) return;

                const available = await canUseBiometric();
                setShowBiometric(available);

            } catch (error) {
                console.error("Error in initial biometric check:", error);
                setShowBiometric(false);
            }
        };

        check();
    }, [user]);


    const handleLogin = async () => {
        if (!unix || !pwd) {
            Alert.alert("Champs requis", "Veuillez remplir tous les champs.");
            return;
        }
        setLoading(true);
        try {
            const data = await loginRequest(unix, pwd);

            // ✅ Sauvegarder le refresh token pour biométrique futur
            if (data.refreshToken) {
                await saveBiometricCredentials(data.refreshToken);
            }

            await login(data);

            if (data.Role === "EMP") {
                if (data.passwordMustChange) {
                    router.replace("/(emp)/changePassword");
                } else {
                    router.replace("/(emp)/(tabs)/home");
                }
            } else {
                router.replace("/forbidden");
            }
        } catch (error: any) {
            Alert.alert(
                "Erreur d'authentification",
                error.response?.data?.message || "Identifiants incorrects."
            );
        } finally {
            setLoading(false);
        }
    };

    /**
     * 🔥 CORRIGÉ : Gestion complète du biométrique
     * - Gère les erreurs (session expirée, token invalide)
     * - Nettoie les credentials en cas d'erreur API
     * - Ferme la connexion biométrique après tentative
     */
    const handleBiometricLogin = async () => {
        // Éviter les appels multiples
        if (biometricRunning.current) return;
        biometricRunning.current = true;

        try {
            setBiometricLoading(true);

            // ✅ Obtenir TOUTE la réponse Auth
            const biometricData = await loginWithBiometric();

            // ❌ Si null → erreur (token expiré, hw pas disponible, etc.)
            if (!biometricData?.token) {
                console.log("❌ Biometric login returned null");

                // ✅ Vérifier si le token était expiré
                const canStillUse = await canUseBiometric();

                if (!canStillUse) {
                    // Token a été supprimé en raison d'une erreur 401/403
                    console.log("🗑️ Token was invalidated - showing login form");
                    setShowBiometric(false);
                    Alert.alert(
                        "Session expirée",
                        "Votre session a expiré. Veuillez vous reconnecter."
                    );
                } else {
                    // Erreur générale (user a annulé, etc.)
                    Alert.alert(
                        "Erreur",
                        "La connexion biométrique a échoué. Veuillez réessayer."
                    );
                }
                return;
            }

            // ✅ Données reçues → créer l'utilisateur
            const userData: User = {
                token: biometricData.token,
                Role: biometricData.Role,
                refreshToken: biometricData.refreshToken,
                passwordMustChange: biometricData.passwordMustChange
            };

            // ✅ Sauvegarder le NOUVEAU refresh token
            await saveBiometricCredentials(biometricData.refreshToken);
            await login(userData);

            // ✅ Redirection selon le rôle
            if (userData.Role === "EMP") {
                if (userData.passwordMustChange) {
                    router.replace("/(emp)/changePassword");
                } else {
                    router.replace("/(emp)/(tabs)/home");
                }
            } else {
                router.replace("/forbidden");
            }

        } catch (error: any) {
            console.error("Biometric error:", error);
            Alert.alert(
                "Erreur",
                "Connexion biométrique échouée. Veuillez réessayer."
            );
        } finally {
            // ✅ IMPORTANT : Attendre un peu avant de réinitialiser le flag
            setTimeout(() => {
                biometricRunning.current = false;
            }, 500);
            setBiometricLoading(false);
        }
    };

    const onBtnPressIn = () => Animated.spring(btnScale, { toValue: 0.97, useNativeDriver: true }).start();
    const onBtnPressOut = () => Animated.spring(btnScale, { toValue: 1, useNativeDriver: true }).start();

    return (
        <LinearGradient
            colors={["#070F20", "#1c3865", "#1c3d70"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.6, y: 1 }}
            style={styles.container}
        >
            {/* Background decoration */}
            <View style={styles.bgCircle1} />
            <View style={styles.bgCircle2} />
            <View style={styles.bgCircle3} />

            <KeyboardAvoidingView
                style={styles.inner}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.logoWrap}>
                        <Image
                            source={require("../assets/images/BTK.png")}
                            style={styles.logo}
                            resizeMode="contain"
                        />
                    </View>
                    <Text style={styles.title}>Bon retour</Text>
                    <Text style={styles.subtitle}>Banque Tuniso-Koweïtienne — Accès interne</Text>
                    <View style={styles.titleUnderline} />
                </View>

                {/* Card */}
                <View style={styles.card}>
                    {/* Gold accent strip */}
                    <View style={styles.cardAccent} />

                    <Text style={styles.cardTitle}>Connexion sécurisée</Text>

                    {/* Identifiant */}
                    <View style={[styles.inputWrap, unixFocused && styles.inputWrapFocused]}>
                        <View style={[styles.inputIcon, unixFocused && styles.inputIconFocused]}>
                            <Ionicons name="person-outline" size={16} color={unixFocused ? "#0A2463" : "#94a3b8"} />
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="Identifiant"
                            placeholderTextColor="#B0BDC8"
                            value={unix}
                            onChangeText={setUnix}
                            autoCapitalize="none"
                            onFocus={() => setUnixFocused(true)}
                            onBlur={() => setUnixFocused(false)}
                        />
                    </View>

                    {/* Password */}
                    <View style={[styles.inputWrap, pwdFocused && styles.inputWrapFocused]}>
                        <View style={[styles.inputIcon, pwdFocused && styles.inputIconFocused]}>
                            <Ionicons name="lock-closed-outline" size={16} color={pwdFocused ? "#0A2463" : "#94a3b8"} />
                        </View>
                        <TextInput
                            style={[styles.input, { flex: 1 }]}
                            placeholder="Mot de passe"
                            placeholderTextColor="#B0BDC8"
                            value={pwd}
                            onChangeText={setPwd}
                            secureTextEntry={!showPwd}
                            onFocus={() => setPwdFocused(true)}
                            onBlur={() => setPwdFocused(false)}
                        />
                        <TouchableOpacity onPress={() => setShowPwd(!showPwd)} style={styles.eyeBtn}>
                            <Ionicons
                                name={showPwd ? "eye-off-outline" : "eye-outline"}
                                size={17}
                                color="#94a3b8"
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Submit button */}
                    <Animated.View style={{ transform: [{ scale: btnScale }] }}>
                        <TouchableOpacity
                            onPress={handleLogin}
                            onPressIn={onBtnPressIn}
                            onPressOut={onBtnPressOut}
                            disabled={loading}
                            activeOpacity={1}
                        >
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
                                        <Text style={styles.buttonText}>Se connecter</Text>
                                        <View style={styles.btnArrow}>
                                            <Ionicons name="arrow-forward" size={16} color="#0A2463" />
                                        </View>
                                    </>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    </Animated.View>

                    {/* Biometric Login Button */}
                    {showBiometric && (
                        <TouchableOpacity
                            style={styles.bioBtn}
                            onPress={handleBiometricLogin}
                            disabled={biometricLoading}
                        >
                            {biometricLoading ? (
                                <ActivityIndicator size="small" color="#0A2463" />
                            ) : (
                                <>
                                    <Ionicons name="finger-print-outline" size={20} color="#0A2463" />
                                    <Text style={styles.bioText}>
                                        Connexion rapide (empreinte)
                                    </Text>
                                </>
                            )}
                        </TouchableOpacity>
                    )}

                    {showBiometric && (
                        <Text style={styles.bioHint}>
                            Utilisez votre empreinte digitale pour vous connecter
                        </Text>
                    )}
                </View>

                <Text style={styles.footer}>© 2026 BTK — Tous droits réservés</Text>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    inner: { flex: 1, justifyContent: "center", paddingHorizontal: 24 },
    bgCircle1: {
        position: "absolute", width: 300, height: 300, borderRadius: 150,
        backgroundColor: "rgba(255,255,255,0.025)", top: -80, right: -80,
    },
    bgCircle2: {
        position: "absolute", width: 200, height: 200, borderRadius: 100,
        backgroundColor: "rgba(255,255,255,0.02)", bottom: 120, left: -60,
    },
    bgCircle3: {
        position: "absolute", width: 120, height: 120, borderRadius: 60,
        backgroundColor: "rgba(100,150,255,0.04)", top: "40%", right: 20,
    },
    header: { alignItems: "center", marginBottom: 32 },
    logoWrap: {
        backgroundColor: "rgba(255,255,255,0.08)",
        borderRadius: 18,
        padding: 10,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.12)",
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    logo: { width: 110, height: 40 },
    title: { fontSize: 28, fontWeight: "800", color: "#fff", letterSpacing: -0.8, marginBottom: 6 },
    subtitle: { fontSize: 12, color: "rgba(255,255,255,0.45)", letterSpacing: 0.2, textAlign: "center" },
    titleUnderline: {
        width: 40, height: 2,
        backgroundColor: "#3a7ef3",
        borderRadius: 2,
        marginTop: 14,
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 24,
        padding: 24,
        gap: 14,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.25,
        shadowRadius: 40,
        elevation: 14,
    },
    cardAccent: {
        position: "absolute",
        top: 0, left: 0, right: 0,
        height: 3,
        backgroundColor: "#3a7ef3",
    },
    cardTitle: {
        textAlign: "center",
        fontSize: 13,
        fontWeight: "700",
        color: "#64748b",
        textTransform: "uppercase",
        letterSpacing: 1,
        marginBottom: 4,
    },
    inputWrap: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: "#E5E7EB",
        height: 52,
        paddingRight: 12,
    },
    inputWrapFocused: {
        borderColor: "#0A2463",
        backgroundColor: "#EEF2FF",
    },
    inputIcon: {
        width: 44,
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
    },
    inputIconFocused: {},
    input: { flex: 1, fontSize: 14.5, color: "#0f172a", fontWeight: "500" },
    eyeBtn: { padding: 4 },
    button: {
        height: 52,
        borderRadius: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        marginTop: 4,
    },
    buttonText: { color: "#fff", fontWeight: "800", fontSize: 15, letterSpacing: -0.2 },
    btnArrow: {
        width: 26, height: 26, borderRadius: 13,
        backgroundColor: "#fff",
        alignItems: "center", justifyContent: "center",
    },
    footer: { textAlign: "center", color: "rgba(255,255,255,0.3)", fontSize: 11, marginTop: 24 },
    bioBtn: {
        marginTop: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    bioText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#0A2463",
    },
    bioHint: {
        textAlign: "center",
        fontSize: 11,
        color: "#94a3b8",
        marginTop: 6,
    },
});