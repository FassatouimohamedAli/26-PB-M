import { useAuth } from "@/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as IntentLauncher from "expo-intent-launcher";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import { fetch } from "expo/fetch";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator, Alert, Animated, Modal, Platform,
    ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppHeader from "../../components/AppHeader";
import { annonceService } from "../../services/annonceService";
import { Demandereq, demandeService } from "../../services/demandeService";

export default function ReservationScreen() {
    const router = useRouter();
    const { id, conv } = useLocalSearchParams();
    const { user } = useAuth();
    const insets = useSafeAreaInsets();
    const annonceId = Number(id);
    const conventionRequise = conv === "true";

    const [codeClient, setCodeClient] = useState("");
    const [numerotel, setNumerotel] = useState("");
    const [commentaire, setCommentaire] = useState("");
    const [file, setFile] = useState<any>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [progressMessage, setProgressMessage] = useState("");
    const [focusedField, setFocusedField] = useState<string | null>(null);

    const progressAnim = useRef(new Animated.Value(0)).current;
    const cardAnim1 = useRef(new Animated.Value(0)).current;
    const cardAnim2 = useRef(new Animated.Value(0)).current;
    const successScale = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.stagger(100, [
            Animated.spring(cardAnim1, { toValue: 1, useNativeDriver: true, tension: 80, friction: 11 }),
            Animated.spring(cardAnim2, { toValue: 1, useNativeDriver: true, tension: 80, friction: 11 }),
        ]).start();
    }, []);

    useEffect(() => {
        if (progressMessage === "Demande envoyée !") {
            Animated.spring(successScale, { toValue: 1, useNativeDriver: true, tension: 100, friction: 8 }).start();
        }
    }, [progressMessage]);

    const animateProgress = (val: number) =>
        Animated.timing(progressAnim, { toValue: val, duration: 500, useNativeDriver: false }).start();

    const pickFile = async () => {
        if (isSubmitting) return;
        const result = await DocumentPicker.getDocumentAsync({ type: "application/pdf", copyToCacheDirectory: true });
        if (!result.canceled && result.assets?.[0]) {
            const f = result.assets[0];
            setFile({ ...f, fileInstance: new File(f.uri) });
        }
    };

    const downloadConvention = async () => {
        if (isSubmitting) return;
        try {
            const url = annonceService.downloadConvention(annonceId);
            const response = await fetch(url, { headers: { Authorization: `Bearer ${user?.token}` } });
            if (!response.ok) throw new Error();
            const bytes = await response.bytes();
            const pdfFile = new File(Paths.cache, `convention_${annonceId}.pdf`);
            if (!pdfFile.exists) pdfFile.create();
            pdfFile.write(bytes);
            if (Platform.OS === "android") {
                const Leg = require("expo-file-system/legacy");
                const uri = await Leg.getContentUriAsync(pdfFile.uri);
                await IntentLauncher.startActivityAsync("android.intent.action.VIEW", { data: uri, flags: 1, type: "application/pdf" });
            } else {
                await Sharing.shareAsync(pdfFile.uri);
            }
        } catch {
            Alert.alert("Erreur", "Impossible de télécharger la convention");
        }
    };

    const handleSubmit = async () => {
        if (!codeClient || !numerotel) {
            Alert.alert("Champs requis", "Code client et numéro de téléphone sont obligatoires.");
            return;
        }
        if (conventionRequise && !file) {
            Alert.alert("Convention requise", "Veuillez uploader la convention signée.");
            return;
        }
        if (isSubmitting) return;

        setIsSubmitting(true);
        animateProgress(0.35);
        setProgressMessage("Préparation…");

        try {
            animateProgress(0.7);
            setProgressMessage("Envoi en cours…");
            await demandeService.creerDemande({
                annonceId, codeClient, numerotel,
                commentaire: commentaire || undefined,
                conventionSigne: file?.fileInstance ?? null,
            } as Demandereq);
            animateProgress(1);
            setProgressMessage("Demande envoyée !");
            setTimeout(() => router.push("/(emp)/(tabs)/home"), 1600);
        } catch (e: any) {
            setProgressMessage("");
            Alert.alert("Erreur", e?.response?.data || e?.message || "Erreur lors de l'envoi");
            setIsSubmitting(false);
        }
    };

    const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
    const cardStyle = (anim: Animated.Value) => ({
        opacity: anim,
        transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) }],
    });

    const isSuccess = progressMessage === "Demande envoyée !";

    return (
        <View style={styles.container}>

            {/* Loading modal */}
            <Modal transparent visible={isSubmitting} animationType="fade" onRequestClose={() => { }}>
                <View style={styles.overlay}>
                    <View style={styles.modalCard}>
                        <View style={[styles.modalIconWrap, isSuccess && styles.modalIconSuccess]}>
                            {isSuccess ? (
                                <Animated.View style={{ transform: [{ scale: successScale }] }}>
                                    <Ionicons name="checkmark-circle" size={44} color="#16a34a" />
                                </Animated.View>
                            ) : (
                                <ActivityIndicator size="large" color="#0A2463" />
                            )}
                        </View>
                        <Text style={styles.modalTitle}>{isSuccess ? "Envoyée !" : "Traitement"}</Text>
                        <Text style={styles.modalMsg}>{progressMessage}</Text>
                        <View style={styles.progressTrack}>
                            <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
                        </View>
                    </View>
                </View>
            </Modal>

            <AppHeader title="Nouvelle demande"  actions={[
                { icon: "arrow-back-outline", onPress: () => router.push("/(emp)/(tabs)/home") },
            ]} />
            <View style={styles.headerCurve} />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={[styles.form, { paddingBottom: insets.bottom + 44 }]}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.sectionLabel}>Informations personnelles</Text>

                <Animated.View style={[styles.card, cardStyle(cardAnim1)]}>

                    {/* Code client */}
                    <View style={styles.fieldRow}>
                        <View style={styles.fieldIconWrap}>
                            <Ionicons name="person-outline" size={15} color="#0A2463" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.fieldLabel}>Pin client</Text>
                            <TextInput
                                style={[styles.input, focusedField === "code" && styles.inputFocused, isSubmitting && styles.inputDisabled]}
                                placeholder="ex : PIN-00123"
                                placeholderTextColor="#C0CAD8"
                                value={codeClient}
                                onChangeText={setCodeClient}
                                onFocus={() => setFocusedField("code")}
                                onBlur={() => setFocusedField(null)}
                                editable={!isSubmitting}
                            />
                        </View>
                    </View>

                    <View style={styles.cardDivider} />

                    {/* Téléphone */}
                    <View style={styles.fieldRow}>
                        <View style={styles.fieldIconWrap}>
                            <Ionicons name="call-outline" size={15} color="#0A2463" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.fieldLabel}>Numéro de téléphone</Text>
                            <TextInput
                                style={[styles.input, focusedField === "tel" && styles.inputFocused, isSubmitting && styles.inputDisabled]}
                                placeholder="+216 XX XXX XXX"
                                placeholderTextColor="#C0CAD8"
                                keyboardType="phone-pad"
                                value={numerotel}
                                onChangeText={setNumerotel}
                                onFocus={() => setFocusedField("tel")}
                                onBlur={() => setFocusedField(null)}
                                editable={!isSubmitting}
                            />
                        </View>
                    </View>

                    <View style={styles.cardDivider} />

                    {/* Commentaire */}
                    <View style={styles.fieldRow}>
                        <View style={[styles.fieldIconWrap, { marginTop: 2 }]}>
                            <Ionicons name="chatbubble-outline" size={15} color="#0A2463" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.fieldLabel}>
                                Commentaire <Text style={styles.optional}>(optionnel)</Text>
                            </Text>
                            <TextInput
                                style={[styles.input, styles.textarea, focusedField === "comment" && styles.inputFocused, isSubmitting && styles.inputDisabled]}
                                placeholder="Informations complémentaires…"
                                placeholderTextColor="#C0CAD8"
                                multiline
                                numberOfLines={3}
                                value={commentaire}
                                onChangeText={setCommentaire}
                                onFocus={() => setFocusedField("comment")}
                                onBlur={() => setFocusedField(null)}
                                editable={!isSubmitting}
                            />
                        </View>
                    </View>
                </Animated.View>

                {conventionRequise && (
                    <>
                        <Text style={styles.sectionLabel}>Convention signée</Text>
                        <Animated.View style={[styles.card, cardStyle(cardAnim2)]}>
                            <TouchableOpacity
                                style={[styles.actionRow, isSubmitting && styles.disabledRow]}
                                onPress={downloadConvention}
                                disabled={isSubmitting}
                                activeOpacity={0.7}
                            >
                                <View style={[styles.actionIconWrap, { backgroundColor: "#E8EEFF" }]}>
                                    <Ionicons name="download-outline" size={18} color="#0A2463" />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.actionTitle}>Télécharger la convention</Text>
                                    <Text style={styles.actionSubtitle}>PDF fourni par BTK</Text>
                                </View>
                                <View style={styles.chevron}>
                                    <Ionicons name="chevron-forward" size={14} color="#9CA3AF" />
                                </View>
                            </TouchableOpacity>

                            <View style={styles.cardDivider} />

                            <TouchableOpacity
                                style={[styles.actionRow, isSubmitting && styles.disabledRow]}
                                onPress={pickFile}
                                disabled={isSubmitting}
                                activeOpacity={0.7}
                            >
                                <View style={[styles.actionIconWrap, file ? { backgroundColor: "#DCFCE7" } : { backgroundColor: "#E8EEFF" }]}>
                                    <Ionicons
                                        name={file ? "checkmark-circle" : "document-attach-outline"}
                                        size={18}
                                        color={file ? "#16a34a" : "#0A2463"}
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.actionTitle}>{file ? "Convention uploadée" : "Uploader la convention"}</Text>
                                    <Text style={styles.actionSubtitle} numberOfLines={1}>{file ? file.name : "Fichier PDF uniquement"}</Text>
                                </View>
                                {file && (
                                    <View style={[styles.fileTag]}>
                                        <Text style={styles.fileTagText}>✓ PDF</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        </Animated.View>
                    </>
                )}

                {/* Submit */}
                <TouchableOpacity
                    style={[styles.submitBtn, isSubmitting && styles.submitDisabled]}
                    onPress={handleSubmit}
                    disabled={isSubmitting}
                    activeOpacity={0.85}
                >
                    {isSubmitting ? (
                        <LinearGradient colors={["#9CA3AF", "#9CA3AF"]} style={styles.submitGradient}>
                            <ActivityIndicator size="small" color="#fff" />
                            <Text style={styles.submitText}>Envoi en cours…</Text>
                        </LinearGradient>
                    ) : (
                        <LinearGradient
                            colors={["#0B1D6E", "#0A2463", "#1044A0"]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.submitGradient}
                        >
                            <Text style={styles.submitText}>Envoyer la demande</Text>
                            <Ionicons name="send" size={15} color="#fff" />
                        </LinearGradient>
                    )}
                </TouchableOpacity>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F0F4FF" },
    headerCurve: {
        //backgroundColor: "#0A2463",
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        height: 16,
        marginBottom: 6,
    },
    scroll: { flex: 1 },
    form: { paddingHorizontal: 16, paddingTop: 10, gap: 6 },
    sectionLabel: {
        fontSize: 10, fontWeight: "800", color: "#94A3B8",
        textTransform: "uppercase", letterSpacing: 1.2,
        marginTop: 18, marginBottom: 10, paddingHorizontal: 2,
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 20,
        overflow: "hidden",
        shadowColor: "#0A2463",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.07,
        shadowRadius: 16,
        elevation: 4,
        borderWidth: 1,
        borderColor: "rgba(10,36,99,0.06)",
    },
    cardDivider: { height: 1, backgroundColor: "#F3F4F6" },
    fieldRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 16 },
    fieldIconWrap: {
        width: 36, height: 36, borderRadius: 11,
        backgroundColor: "#E8EEFF",
        alignItems: "center", justifyContent: "center",
        marginTop: 1,
    },
    fieldLabel: {
        fontSize: 10, fontWeight: "700", color: "#94A3B8",
        textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 5,
    },
    optional: { fontWeight: "400", color: "#CBD5E1", textTransform: "none" },
    input: {
        fontSize: 15, color: "#111827", fontWeight: "500",
        paddingVertical: 2, borderBottomWidth: 1.5, borderBottomColor: "transparent",
    },
    inputFocused: { borderBottomColor: "#0A2463" },
    textarea: { height: 66, textAlignVertical: "top" },
    inputDisabled: { color: "#9CA3AF" },
    actionRow: {
        flexDirection: "row", alignItems: "center",
        gap: 14, padding: 16,
    },
    disabledRow: { opacity: 0.5 },
    actionIconWrap: {
        width: 42, height: 42, borderRadius: 13,
        alignItems: "center", justifyContent: "center",
    },
    actionTitle: { fontSize: 14, fontWeight: "700", color: "#111827" },
    actionSubtitle: { fontSize: 11, color: "#9CA3AF", marginTop: 2 },
    chevron: {
        width: 26, height: 26, borderRadius: 13,
        backgroundColor: "#F3F4F6", alignItems: "center", justifyContent: "center",
    },
    fileTag: {
        backgroundColor: "#DCFCE7", paddingHorizontal: 10, paddingVertical: 4,
        borderRadius: 8,
    },
    fileTagText: { fontSize: 11, fontWeight: "700", color: "#16a34a" },
    submitBtn: { marginTop: 24, borderRadius: 16, overflow: "hidden" },
    submitDisabled: { opacity: 0.7 },
    submitGradient: {
        flexDirection: "row", alignItems: "center", justifyContent: "center",
        gap: 10, paddingVertical: 16,
    },
    submitText: { color: "#fff", fontSize: 15, fontWeight: "800", letterSpacing: -0.2 },

    // Modal
    overlay: { flex: 1, backgroundColor: "rgba(7,15,40,0.7)", justifyContent: "center", alignItems: "center" },
    modalCard: {
        backgroundColor: "#fff", borderRadius: 28, padding: 36,
        alignItems: "center", width: "80%",
        shadowColor: "#0A2463", shadowOffset: { width: 0, height: 24 },
        shadowOpacity: 0.22, shadowRadius: 40, elevation: 14,
    },
    modalIconWrap: {
        width: 76, height: 76, borderRadius: 38,
        backgroundColor: "#E8EEFF",
        alignItems: "center", justifyContent: "center", marginBottom: 18,
    },
    modalIconSuccess: { backgroundColor: "#DCFCE7" },
    modalTitle: { fontSize: 20, fontWeight: "800", color: "#111827", marginBottom: 6, letterSpacing: -0.4 },
    modalMsg: { fontSize: 13, color: "#6B7280", marginBottom: 22 },
    progressTrack: { width: "100%", height: 5, backgroundColor: "#E5E7EB", borderRadius: 3, overflow: "hidden" },
    progressBar: { height: "100%", backgroundColor: "#0A2463", borderRadius: 3 },
});