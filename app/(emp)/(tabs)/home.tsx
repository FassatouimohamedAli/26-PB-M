import { useNotif } from "@/context/NotifContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AnnonceCard from "../../../components/AnnonceCard";
import AppHeader from "../../../components/AppHeader";
import { useAuth } from "../../../context/AuthContext";
import { AnnonceResp, annonceService } from "../../../services/annonceService";

type Category = "TOUS" | "FORMATION" | "EVENEMENT" | "COMMUNICATION" | "SPORT" | "PARKING";

const FILTERS: {
    key: Category;
    label: string;
    icon: "grid-outline" | "school-outline" | "calendar-outline" | "megaphone-outline" | "football-outline" | "car-outline";
    accent: string;
    gradColors: [string, string];
}[] = [
        { key: "TOUS", label: "Tous", icon: "grid-outline", accent: "#0A2463", gradColors: ["#0D2856", "#0A2463"] },
        { key: "FORMATION", label: "Formation", icon: "school-outline", accent: "#16a34a", gradColors: ["#064E24", "#16a34a"] },
        { key: "EVENEMENT", label: "Événement", icon: "calendar-outline", accent: "#ea580c", gradColors: ["#7C2D12", "#ea580c"] },
        { key: "COMMUNICATION", label: "Communication", icon: "megaphone-outline", accent: "#7c3aed", gradColors: ["#4C1D95", "#7c3aed"] },
        { key: "SPORT", label: "Sport", icon: "football-outline", accent: "#0369a1", gradColors: ["#0B3D6E", "#0369a1"] },
        { key: "PARKING", label: "Parking", icon: "car-outline", accent: "#475569", gradColors: ["#1E293B", "#475569"] },
    ];

export default function Home() {
    const { logout, user } = useAuth();
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const [annonces, setAnnonces] = useState<AnnonceResp[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState<Category>("TOUS");
    const { notifCount, resetNotifCount, lastAnnonceEvent } = useNotif();

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const notifPulse = useRef(new Animated.Value(1)).current;
    const searchFocus = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (notifCount > 0) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(notifPulse, { toValue: 1.35, duration: 500, useNativeDriver: true }),
                    Animated.timing(notifPulse, { toValue: 1, duration: 500, useNativeDriver: true }),
                ])
            ).start();
        }
    }, [notifCount]);


    useEffect(() => {
        if (!lastAnnonceEvent) return;
        if (lastAnnonceEvent.type === "CREATE") {
            setAnnonces(prev => [lastAnnonceEvent.data, ...prev]);
        }
        if (lastAnnonceEvent.type === "UPDATE") {
            setAnnonces(prev => prev.map(a =>
                a.id === lastAnnonceEvent.data.id ? lastAnnonceEvent.data : a
            ));
        }
        if (lastAnnonceEvent.type === "DELETE") {
            setAnnonces(prev => prev.filter(a => a.id !== lastAnnonceEvent.data));
        }
    }, [lastAnnonceEvent]);

    useEffect(() => { fetchAnnonces(); }, []);

    const fetchAnnonces = async () => {
        try {
            setLoading(true);
            const data = await annonceService.getAll();
            setAnnonces(data);
            Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
        } catch {
            setError("Impossible de charger les annonces.");
        } finally {
            setLoading(false);
        }
    };

    const filtered = useMemo(
        () =>
            annonces.filter((a) => {
                const matchCat = activeFilter === "TOUS" || a.categorie === activeFilter;
                const matchSearch =
                    a.titre.toLowerCase().includes(search.toLowerCase()) ||
                    a.description.toLowerCase().includes(search.toLowerCase());
                return matchCat && matchSearch;
            }),
        [annonces, activeFilter, search]
    );

    const handleLogout = async () => {
        await logout();
        //await clearBiometricCredentials(); 
    };


    const onSearchFocus = () => Animated.timing(searchFocus, { toValue: 1, duration: 200, useNativeDriver: false }).start();
    const onSearchBlur = () => Animated.timing(searchFocus, { toValue: 0, duration: 200, useNativeDriver: false }).start();
    const borderColor = searchFocus.interpolate({ inputRange: [0, 1], outputRange: ["#E5E7EB", "#0A2463"] });

    if (loading)
        return (
            <View style={styles.centered}>
                <View style={styles.loaderWrap}>
                    <ActivityIndicator size="large" color="#0A2463" />
                </View>
                <Text style={styles.loadingText}>Chargement…</Text>
            </View>
        );

    if (error)
        return (
            <View style={styles.centered}>
                <View style={styles.errorWrap}>
                    <Ionicons name="cloud-offline-outline" size={36} color="#9CA3AF" />
                </View>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={fetchAnnonces}>
                    <Ionicons name="refresh-outline" size={14} color="#fff" />
                    <Text style={styles.retryText}>Réessayer</Text>
                </TouchableOpacity>
            </View>
        );

    return (
        <View style={styles.container}>

            {/* Header avec logo + "Amical Service" */}
            <AppHeader
                showLogo
                logoSubtitle="Amical Service"
                actions={[
                    {
                        icon: "notifications-outline",
                        badge: notifCount,
                        badgePulse: notifPulse,
                        onPress: () => {
                            resetNotifCount();
                            router.push("/notifications"); // ← ajouter
                        }   // ← reset via contexte
                    },
                    { icon: "log-out-outline", onPress: handleLogout },
                ]}
            />

            {/* Stats wave*/}
            <LinearGradient
                 colors={["#284982", "#3c68b6"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.statsWave}
            >
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={styles.statNum}>{annonces.length}</Text>
                        <Text style={styles.statLabel}>Annonces</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statNum}>{filtered.length}</Text>
                        <Text style={styles.statLabel}>Résultats</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statNum}>{FILTERS.length - 1}</Text>
                        <Text style={styles.statLabel}>Catégories</Text>
                    </View>
                </View>
            </LinearGradient>

            {/* Search + Filters */}
            <View style={styles.searchBlock}>
                <Animated.View style={[styles.searchWrap, { borderColor }]}>
                    <Ionicons name="search-outline" size={16} color="#94A3B8" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Rechercher une annonce…"
                        placeholderTextColor="#C0CAD8"
                        value={search}
                        onChangeText={setSearch}
                        onFocus={onSearchFocus}
                        onBlur={onSearchBlur}
                    />
                    {search.length > 0 && (
                        <TouchableOpacity onPress={() => setSearch("")}>
                            <View style={styles.clearBtn}>
                                <Ionicons name="close" size={12} color="#fff" />
                            </View>
                        </TouchableOpacity>
                    )}
                </Animated.View>

                {/* ── Filtres : toutes les 6 catégories ── */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersRow}>
                    {FILTERS.map((f) => {
                        const active = activeFilter === f.key;
                        return (
                            <TouchableOpacity
                                key={f.key}
                                onPress={() => setActiveFilter(f.key)}
                                activeOpacity={0.8}
                            >
                                {active ? (
                                    <LinearGradient
                                        colors={f.gradColors}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                        style={styles.filterChipActive}
                                    >
                                        <Ionicons name={f.icon} size={12} color="#fff" />
                                        <Text style={styles.filterLabelActive}>{f.label}</Text>
                                    </LinearGradient>
                                ) : (
                                    <View style={styles.filterChip}>
                                        <Ionicons name={f.icon} size={12} color={f.accent} />
                                        <Text style={[styles.filterLabel, { color: "#6B7280" }]}>{f.label}</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            {/* List */}
            <Animated.View style={[{ flex: 1 }, { opacity: fadeAnim }]}>
                <FlatList
                    data={filtered}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 36 }]}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item, index }) => <AnnonceCard annonce={item} index={index} />}
                    ListEmptyComponent={
                        <View style={styles.emptyWrap}>
                            <View style={styles.emptyCircle}>
                                <Ionicons name="search-outline" size={30} color="#9CA3AF" />
                            </View>
                            <Text style={styles.emptyTitle}>Aucun résultat</Text>
                            <Text style={styles.emptyDesc}>Modifie ta recherche ou change de catégorie.</Text>
                        </View>
                    }
                />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F0F4FF" },
    centered: { flex: 1, justifyContent: "center", alignItems: "center", gap: 14, backgroundColor: "#F0F4FF" },

    statsWave: {
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        paddingHorizontal: 28,
        paddingBottom: 20,
        paddingTop: 4,
    },
    statsRow: { flexDirection: "row", justifyContent: "space-around", alignItems: "center" },
    statItem: { alignItems: "center", gap: 2 },
    statNum: { fontSize: 22, fontWeight: "800", color: "#fff", letterSpacing: -0.5 },
    statLabel: { fontSize: 10, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: 0.6, fontWeight: "600" },
    statDivider: { width: 1, height: 30, backgroundColor: "rgba(255,255,255,0.15)" },

    searchBlock: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 6, gap: 10 },
    searchWrap: {
        flexDirection: "row", alignItems: "center", gap: 8,
        backgroundColor: "#fff", borderRadius: 14,
        paddingHorizontal: 14, height: 48,
        borderWidth: 1.5,
        shadowColor: "#0A2463", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
    },
    searchInput: { flex: 1, fontSize: 14, color: "#111827", fontWeight: "500" },
    clearBtn: {
        width: 20, height: 20, borderRadius: 10,
        backgroundColor: "#9CA3AF",
        alignItems: "center", justifyContent: "center",
    },

    filtersRow: { gap: 8, paddingRight: 4 },
    filterChip: {
        flexDirection: "row", alignItems: "center", gap: 6,
        paddingHorizontal: 13, paddingVertical: 8,
        borderRadius: 22,
        backgroundColor: "#fff",
        borderWidth: 1, borderColor: "#E5E7EB",
    },
    filterChipActive: {
        flexDirection: "row", alignItems: "center", gap: 6,
        paddingHorizontal: 13, paddingVertical: 8,
        borderRadius: 22,
        shadowColor: "#0A2463",
        shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
    },
    filterLabel: { fontSize: 12, fontWeight: "600" },
    filterLabelActive: { fontSize: 12, fontWeight: "700", color: "#fff" },

    list: { paddingHorizontal: 16, paddingTop: 12 },

    loaderWrap: { width: 68, height: 68, borderRadius: 34, backgroundColor: "#E8EEFF", alignItems: "center", justifyContent: "center" },
    loadingText: { fontSize: 13, color: "#9CA3AF" },
    errorWrap: { width: 72, height: 72, borderRadius: 36, backgroundColor: "#F3F4F6", justifyContent: "center", alignItems: "center" },
    errorText: { fontSize: 14, color: "#6B7280", textAlign: "center" },
    retryBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#0A2463", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
    retryText: { color: "#fff", fontWeight: "600", fontSize: 13 },

    emptyWrap: { alignItems: "center", paddingTop: 60, gap: 10 },
    emptyCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: "#E5E7EB", justifyContent: "center", alignItems: "center" },
    emptyTitle: { fontSize: 16, fontWeight: "700", color: "#374151" },
    emptyDesc: { fontSize: 13, color: "#9CA3AF", textAlign: "center", maxWidth: 220 },
});