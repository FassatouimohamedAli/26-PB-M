// app/(emp)/(tabs)/profile.tsx
import {
    changeEmailEmp,
    changePasswordEmp,
    changeUsernameEmp,
    profile,
} from "@/services/authService";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Animated,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppHeader from "../../../components/AppHeader";
import { getUnixFromToken, useAuth } from "../../../context/AuthContext";
import { clearBiometricCredentials } from "@/services/biometricService";

// ── Avatars DiceBear — styles professionnels ─────────────
const AVATAR_STYLES: { key: string; label: string; emoji: string }[] = [
    { key: "initials", label: "Initiales", emoji: "🔤" },
    { key: "personas", label: "Persona", emoji: "👔" },
    { key: "micah", label: "Micah", emoji: "🧑" },
    { key: "lorelei", label: "Lorelei", emoji: "👩" },
    { key: "notionists", label: "Notion", emoji: "📋" },
    { key: "open-peeps", label: "Open Peeps", emoji: "🙋" },
    { key: "adventurer", label: "Aventurier", emoji: "🧭" },
    { key: "avataaars", label: "Avataaars", emoji: "😊" },
];

function avatarUrl(style: string, seed: string) {
    return `https://api.dicebear.com/7.x/${style}/png?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf&size=128`;
}

// ── Modal édition simple (nom / email) ───────────────────
function EditModal({
    visible, title, value, placeholder, keyboardType, onClose, onSave, loading,
}: {
    visible: boolean;
    title: string;
    value: string;
    placeholder?: string;
    keyboardType?: "default" | "email-address";
    onClose: () => void;
    onSave: (val: string) => void;
    loading?: boolean;
}) {
    const [text, setText] = useState(value);

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={modal.overlay}>
                <View style={modal.card}>
                    <Text style={modal.title}>{title}</Text>
                    <TextInput
                        style={modal.input}
                        value={text}
                        onChangeText={setText}
                        placeholder={placeholder}
                        placeholderTextColor="#C0CAD8"
                        keyboardType={keyboardType ?? "default"}
                        autoFocus
                        autoCapitalize="none"
                    />
                    <View style={modal.row}>
                        <TouchableOpacity style={modal.btnCancel} onPress={onClose} disabled={loading}>
                            <Text style={modal.btnCancelText}>Annuler</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={modal.btnSave}
                            onPress={() => onSave(text)}
                            disabled={loading}
                        >
                            {loading
                                ? <ActivityIndicator size="small" color="#fff" />
                                : <Text style={modal.btnSaveText}>Enregistrer</Text>
                            }
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

// ── Modal mot de passe (ancien + nouveau) ────────────────
function PasswordModal({
    visible, onClose, onSave, loading,
}: {
    visible: boolean;
    onClose: () => void;
    onSave: (oldPwd: string, newPwd: string) => void;
    loading?: boolean;
}) {
    const [oldPwd, setOldPwd] = useState("");
    const [newPwd, setNewPwd] = useState("");
    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);

    const reset = () => {
        setOldPwd(""); setNewPwd("");
        setShowOld(false); setShowNew(false);
    };

    const handleSave = () => {
        if (!oldPwd || !newPwd) {
            Alert.alert("Champs requis", "Veuillez remplir les deux champs.");
            return;
        }
        if (newPwd.length < 6) {
            Alert.alert("Trop court", "Le nouveau mot de passe doit contenir au moins 6 caractères.");
            return;
        }
        onSave(oldPwd, newPwd);
        reset();
    };

    const handleClose = () => { reset(); onClose(); };

    const strength = newPwd.length === 0 ? 0 : newPwd.length < 4 ? 1 : newPwd.length < 7 ? 2 : 3;
    const strengthColor = ["#E5E7EB", "#f87171", "#fb923c", "#4ade80"];
    const strengthLabel = ["", "Faible", "Moyen", "Fort"];

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
            <View style={modal.overlay}>
                <View style={modal.card}>
                    <View style={modal.pwdHeader}>
                        <View style={modal.pwdIconWrap}>
                            <Ionicons name="lock-closed" size={20} color="#7c3aed" />
                        </View>
                        <Text style={modal.title}>Modifier le mot de passe</Text>
                    </View>

                    <Text style={modal.inputLabel}>Ancien mot de passe</Text>
                    <View style={modal.inputWrap}>
                        <TextInput
                            style={modal.inputInner}
                            value={oldPwd}
                            onChangeText={setOldPwd}
                            placeholder="••••••••"
                            placeholderTextColor="#C0CAD8"
                            secureTextEntry={!showOld}
                            autoFocus
                        />
                        <TouchableOpacity onPress={() => setShowOld(!showOld)} style={modal.eyeBtn}>
                            <Ionicons name={showOld ? "eye-off-outline" : "eye-outline"} size={18} color="#94A3B8" />
                        </TouchableOpacity>
                    </View>

                    <Text style={modal.inputLabel}>Nouveau mot de passe</Text>
                    <View style={modal.inputWrap}>
                        <TextInput
                            style={modal.inputInner}
                            value={newPwd}
                            onChangeText={setNewPwd}
                            placeholder="••••••••"
                            placeholderTextColor="#C0CAD8"
                            secureTextEntry={!showNew}
                        />
                        <TouchableOpacity onPress={() => setShowNew(!showNew)} style={modal.eyeBtn}>
                            <Ionicons name={showNew ? "eye-off-outline" : "eye-outline"} size={18} color="#94A3B8" />
                        </TouchableOpacity>
                    </View>

                    {newPwd.length > 0 && (
                        <View style={modal.strengthWrap}>
                            {[1, 2, 3].map((i) => (
                                <View
                                    key={i}
                                    style={[modal.strengthBar, {
                                        backgroundColor: strength >= i ? strengthColor[strength] : "#E5E7EB"
                                    }]}
                                />
                            ))}
                            <Text style={modal.strengthLabel}>{strengthLabel[strength]}</Text>
                        </View>
                    )}

                    <View style={[modal.row, { marginTop: 8 }]}>
                        <TouchableOpacity style={modal.btnCancel} onPress={handleClose} disabled={loading}>
                            <Text style={modal.btnCancelText}>Annuler</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={modal.btnSave} onPress={handleSave} disabled={loading}>
                            {loading
                                ? <ActivityIndicator size="small" color="#fff" />
                                : <Text style={modal.btnSaveText}>Enregistrer</Text>
                            }
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

// ── Ligne de paramètre ───────────────────────────────────
function SettingRow({
    icon, label, value, color = "#0A2463", onPress,
}: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value?: string;
    color?: string;
    onPress: () => void;
}) {
    return (
        <TouchableOpacity style={row.wrap} onPress={onPress} activeOpacity={0.7}>
            <View style={[row.iconWrap, { backgroundColor: color + "15" }]}>
                <Ionicons name={icon} size={18} color={color} />
            </View>
            <View style={row.text}>
                <Text style={row.label}>{label}</Text>
                {value && <Text style={row.value} numberOfLines={1}>{value}</Text>}
            </View>
            <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
        </TouchableOpacity>
    );
}

// ── Page principale ──────────────────────────────────────
export default function Profile() {


    const { user, logout } = useAuth();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const username = getUnixFromToken(user?.token ?? "");

    const [name, setName] = useState(username);
    const [email, setEmail] = useState("");
    const [fullName, setFullName] = useState("")
    const [avatarStyle, setAvatarStyle] = useState("personas");
    const [showAvatarPicker, setShowAvatarPicker] = useState(false);

    const [editName, setEditName] = useState(false);
    const [editEmail, setEditEmail] = useState(false);
    const [editPassword, setEditPassword] = useState(false);

    const [loadingName, setLoadingName] = useState(false);
    const [loadingEmail, setLoadingEmail] = useState(false);
    const [loadingPwd, setLoadingPwd] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await profile();

                // ⚠️ adapte selon ton backend
                setFullName(data?.lib || data?.name || "");
                setEmail(data?.email || "");

            } catch (e) {
                console.log("Erreur profile", e);
            }
        };

        fetchProfile();
    }, []);
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const onAvatarPress = () => {
        Animated.sequence([
            Animated.spring(scaleAnim, { toValue: 0.92, useNativeDriver: true, tension: 300, friction: 10 }),
            Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 300, friction: 10 }),
        ]).start(() => setShowAvatarPicker(true));
    };

    // ── Handler : nom → { lib: "xx" }
    const handleChangeName = async (lib: string) => {
        if (!lib.trim()) {
            Alert.alert("Erreur", "Le nom ne peut pas être vide.");
            return;
        }
        setLoadingName(true);
        try {
            await changeUsernameEmp(lib.trim()); // envoie { lib: "xx" }
            setName(lib.trim());
            setEditName(false);
            Alert.alert("✅ Succès", "Nom d'utilisateur modifié avec succès.");
        } catch (e: any) {
            Alert.alert("❌ Erreur", e?.response?.data || "Une erreur est survenue.");
        } finally {
            setLoadingName(false);
        }
    };

    // ── Handler : email → { email: "xx" }
    const handleChangeEmail = async (newEmail: string) => {
        if (!newEmail.trim() || !newEmail.includes("@")) {
            Alert.alert("Erreur", "Veuillez saisir un email valide.");
            return;
        }
        setLoadingEmail(true);
        try {
            await changeEmailEmp(newEmail.trim()); // envoie { email: "xx" }
            setEmail(newEmail.trim());
            setEditEmail(false);
            Alert.alert("✅ Succès", "Email modifié avec succès.");
        } catch (e: any) {
            Alert.alert("❌ Erreur", e?.response?.data || "Une erreur est survenue.");
        } finally {
            setLoadingEmail(false);
        }
    };

    // ── Handler : mot de passe → { oldPwd, newPwd }
    const handleChangePassword = async (oldPwd: string, newPwd: string) => {
        setLoadingPwd(true);
        try {
            await changePasswordEmp(oldPwd, newPwd); // envoie { oldPwd, newPwd }
            setEditPassword(false);
            Alert.alert(
                "✅ Succès",
                "Mot de passe modifié avec succès.",
                [{
                    text: "OK",
                    onPress: async () => {
                        await logout();
                        await clearBiometricCredentials();

                        //router.replace('/auth/login');
                    }
                }]
            );
        } catch (e: any) {
            Alert.alert("❌ Erreur", e?.response?.data || "Une erreur est survenue.");
        } finally {
            setLoadingPwd(false);
        }
    };

    // ── Handler : déconnexion
    const handleLogout = () => {
        Alert.alert(
            "Déconnexion",
            "Voulez-vous vraiment vous déconnecter ?",
            [
                { text: "Annuler", style: "cancel" },
                {
                    text: "Déconnecter", style: "destructive",
                    onPress: async () => {
                        await logout(); //await clearBiometricCredentials(); } //router.replace("/auth/login"); 
                    },
                },
            ]
        );
    };

    return (
        <View style={styles.container}>
            <AppHeader title="Mon profil" showLogo={false} actions={[
                { icon: "arrow-back-outline", onPress: () => router.push("/(emp)/(tabs)/home") }]} />

            <ScrollView
                contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
                showsVerticalScrollIndicator={false}
            >
                {/* ── HERO ── */}
                <LinearGradient  colors={[ "#3c68b6","#284982",]} style={styles.hero}>
                    <TouchableOpacity onPress={onAvatarPress} activeOpacity={0.85}>
                        <Animated.View style={[styles.avatarWrap, { transform: [{ scale: scaleAnim }] }]}>
                            <Image source={{ uri: avatarUrl(avatarStyle, name) }} style={styles.avatarImg} />
                            <View style={styles.avatarEdit}>
                                <Ionicons name="camera-outline" size={13} color="#fff" />
                            </View>
                        </Animated.View>
                    </TouchableOpacity>
                    <Text style={styles.heroName}>
                        {fullName || name}
                    </Text>


                </LinearGradient>

                {/* ── Informations ── */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Informations</Text>
                    <View style={styles.card}>
                        <SettingRow
                            icon="person-outline"
                            label="Nom et prénom"
                            value={name}
                            onPress={() => setEditName(true)}
                        />
                        <View style={styles.divider} />
                        <SettingRow
                            icon="mail-outline"
                            label="Adresse e-mail"
                            value={email || "Non renseigné"}
                            onPress={() => setEditEmail(true)}
                        />
                    </View>
                </View>

                {/* ── Sécurité ── */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Sécurité</Text>
                    <View style={styles.card}>
                        <SettingRow
                            icon="lock-closed-outline"
                            label="Modifier le mot de passe"
                            color="#7c3aed"
                            onPress={() => setEditPassword(true)}
                        />
                    </View>
                </View>

                {/* ── Déconnexion ── */}
                <View style={styles.section}>
                    <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
                        <Ionicons name="log-out-outline" size={18} color="#dc2626" />
                        <Text style={styles.logoutText}>Se déconnecter</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* ── MODAL avatar picker ── */}
            <Modal
                visible={showAvatarPicker}
                transparent
                animationType="slide"
                onRequestClose={() => setShowAvatarPicker(false)}
            >
                <View style={picker.overlay}>
                    <View style={picker.sheet}>
                        <View style={picker.handle} />
                        <Text style={picker.title}>Choisir un avatar</Text>
                        <Text style={picker.subtitle}>Style professionnel pour votre profil</Text>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={picker.row}
                        >
                            {AVATAR_STYLES.map((s) => (
                                <TouchableOpacity
                                    key={s.key}
                                    onPress={() => { setAvatarStyle(s.key); setShowAvatarPicker(false); }}
                                    style={[picker.item, avatarStyle === s.key && picker.itemActive]}
                                    activeOpacity={0.8}
                                >
                                    {avatarStyle === s.key && (
                                        <View style={picker.checkBadge}>
                                            <Ionicons name="checkmark" size={10} color="#fff" />
                                        </View>
                                    )}
                                    <Image source={{ uri: avatarUrl(s.key, name) }} style={picker.img} />
                                    <Text style={[picker.label, avatarStyle === s.key && picker.labelActive]}>
                                        {s.emoji} {s.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                        <TouchableOpacity style={picker.closeBtn} onPress={() => setShowAvatarPicker(false)}>
                            <Text style={picker.closeBtnText}>Fermer</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* ── MODAL : nom ── */}
            <EditModal
                visible={editName}
                title="Modifier le nom"
                value={name}
                placeholder="Votre nom..."
                onClose={() => setEditName(false)}
                onSave={handleChangeName}
                loading={loadingName}
            />

            {/* ── MODAL : email ── */}
            <EditModal
                visible={editEmail}
                title="Modifier l'e-mail"
                value={email}
                placeholder="votre@email.com"
                keyboardType="email-address"
                onClose={() => setEditEmail(false)}
                onSave={handleChangeEmail}
                loading={loadingEmail}
            />

            {/* ── MODAL : mot de passe ── */}
            <PasswordModal
                visible={editPassword}
                onClose={() => setEditPassword(false)}
                onSave={handleChangePassword}
                loading={loadingPwd}
            />
        </View>
    );
}

// ── Styles ───────────────────────────────────────────────
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F0F4FF" },
    scroll: { gap: 0 },
    hero: { alignItems: "center", paddingVertical: 28, paddingHorizontal: 20, gap: 8 },
    avatarWrap: {
        width: 96, height: 96, borderRadius: 48,
        borderWidth: 3, borderColor: "rgba(255,255,255,0.3)",
        overflow: "hidden", position: "relative",
    },
    avatarImg: { width: "100%", height: "100%" },
    avatarEdit: {
        position: "absolute", bottom: 0, right: 0,
        width: 26, height: 26, borderRadius: 13,
        backgroundColor: "#0A2463",
        alignItems: "center", justifyContent: "center",
        borderWidth: 2, borderColor: "#fff",
    },
    heroName: { fontSize: 20, fontWeight: "800", color: "#fff", letterSpacing: -0.4 },
    roleBadge: {
        flexDirection: "row", alignItems: "center", gap: 5,
        backgroundColor: "rgba(255,255,255,0.1)",
        paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20,
    },
    roleText: { fontSize: 12, color: "#93C5FD", fontWeight: "600" },
    section: { paddingHorizontal: 16, paddingTop: 20 },
    sectionTitle: {
        fontSize: 10, fontWeight: "800", color: "#94A3B8",
        textTransform: "uppercase", letterSpacing: 1.2,
        marginBottom: 10, paddingHorizontal: 4,
    },
    card: {
        backgroundColor: "#fff", borderRadius: 16, overflow: "hidden",
        shadowColor: "#0A2463", shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06, shadowRadius: 12, elevation: 3,
        borderWidth: 1, borderColor: "rgba(10,36,99,0.06)",
    },
    divider: { height: 1, backgroundColor: "#F3F4F6", marginHorizontal: 16 },
    logoutBtn: {
        flexDirection: "row", alignItems: "center", justifyContent: "center",
        gap: 10, backgroundColor: "#fff", borderRadius: 16, paddingVertical: 16,
        borderWidth: 1.5, borderColor: "#FECACA",
        shadowColor: "#dc2626", shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08, shadowRadius: 8, elevation: 2,
    },
    logoutText: { fontSize: 15, fontWeight: "700", color: "#dc2626" },
});

const row = StyleSheet.create({
    wrap: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16 },
    iconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
    text: { flex: 1 },
    label: { fontSize: 14, fontWeight: "600", color: "#111827" },
    value: { fontSize: 12, color: "#94A3B8", marginTop: 2 },
});

const modal = StyleSheet.create({
    overlay: {
        flex: 1, backgroundColor: "rgba(7,15,40,0.6)",
        justifyContent: "center", alignItems: "center",
    },
    card: {
        backgroundColor: "#fff", borderRadius: 24, padding: 24, width: "88%",
        shadowColor: "#0A2463", shadowOffset: { width: 0, height: 16 },
        shadowOpacity: 0.15, shadowRadius: 32, elevation: 10,
    },
    pwdHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 20 },
    pwdIconWrap: {
        width: 40, height: 40, borderRadius: 12,
        backgroundColor: "#7c3aed15", alignItems: "center", justifyContent: "center",
    },
    title: { fontSize: 16, fontWeight: "800", color: "#111827" },
    inputLabel: { fontSize: 12, fontWeight: "600", color: "#6B7280", marginBottom: 6, paddingHorizontal: 2 },
    input: {
        borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 12,
        paddingHorizontal: 14, paddingVertical: 12,
        fontSize: 15, color: "#111827", marginBottom: 20,
    },
    inputWrap: {
        flexDirection: "row", alignItems: "center",
        borderWidth: 1.5, borderColor: "#E5E7EB",
        borderRadius: 12, paddingHorizontal: 14, marginBottom: 16,
    },
    inputInner: { flex: 1, paddingVertical: 12, fontSize: 15, color: "#111827" },
    eyeBtn: { padding: 4 },
    strengthWrap: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 16 },
    strengthBar: { flex: 1, height: 4, borderRadius: 2 },
    strengthLabel: { fontSize: 11, fontWeight: "600", color: "#6B7280", width: 44, textAlign: "right" },
    row: { flexDirection: "row", gap: 10 },
    btnCancel: {
        flex: 1, paddingVertical: 12, borderRadius: 12,
        backgroundColor: "#F3F4F6", alignItems: "center",
    },
    btnCancelText: { fontSize: 14, fontWeight: "600", color: "#6B7280" },
    btnSave: {
        flex: 1, paddingVertical: 12, borderRadius: 12,
        backgroundColor: "#0A2463", alignItems: "center",
    },
    btnSaveText: { fontSize: 14, fontWeight: "700", color: "#fff" },
});

const picker = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: "rgba(7,15,40,0.5)", justifyContent: "flex-end" },
    sheet: {
        backgroundColor: "#fff", borderTopLeftRadius: 28, borderTopRightRadius: 28,
        paddingTop: 12, paddingBottom: 32, paddingHorizontal: 20,
    },
    handle: {
        width: 40, height: 4, borderRadius: 2,
        backgroundColor: "#E5E7EB", alignSelf: "center", marginBottom: 16,
    },
    title: { fontSize: 16, fontWeight: "800", color: "#111827", marginBottom: 4 },
    subtitle: { fontSize: 12, color: "#94A3B8", marginBottom: 16 },
    row: { gap: 12, paddingVertical: 4 },
    item: {
        alignItems: "center", gap: 8, padding: 10, borderRadius: 16,
        borderWidth: 2, borderColor: "transparent",
        backgroundColor: "#F8FAFC", position: "relative",
    },
    itemActive: { borderColor: "#0A2463", backgroundColor: "#E8EEFF" },
    checkBadge: {
        position: "absolute", top: 6, right: 6,
        width: 18, height: 18, borderRadius: 9,
        backgroundColor: "#0A2463", alignItems: "center", justifyContent: "center", zIndex: 1,
    },
    img: { width: 72, height: 72, borderRadius: 36 },
    label: { fontSize: 10, fontWeight: "600", color: "#6B7280" },
    labelActive: { color: "#0A2463" },
    closeBtn: {
        marginTop: 20, paddingVertical: 14,
        backgroundColor: "#F3F4F6", borderRadius: 14, alignItems: "center",
    },
    closeBtnText: { fontSize: 14, fontWeight: "700", color: "#374151" },
});


