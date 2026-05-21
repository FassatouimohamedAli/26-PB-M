// ============================================================
// IMPORTATIONS DES BIBLIOTHÈQUES ET COMPOSANTS
// ============================================================

import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Animated, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppHeader from "../../components/AppHeader";
import { EcheancierResp, getEcheanciersByDemande } from "../../services/echenacierService";

// ============================================================
// TYPES ET CONFIGURATIONS
// ============================================================

type StatutEcheance = "A_VENIR" | "EN_RETARD" | "PAYE";
type StatutFilter = "TOUS" | "A_VENIR" | "EN_RETARD" | "PAYE";

// Configuration des filtres de statut (comme dans MesDemandes)
const STATUT_FILTERS: {
    key: StatutFilter;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    accent: string;
    gradColors: [string, string];
}[] = [
        { key: "TOUS", label: "Tous", icon: "grid-outline", accent: "#0A2463", gradColors: ["#0D2856", "#0A2463"] },
        { key: "A_VENIR", label: "À venir", icon: "calendar-outline", accent: "#D97706", gradColors: ["#B45309", "#D97706"] },
        { key: "EN_RETARD", label: "En retard", icon: "alert-circle-outline", accent: "#DC2626", gradColors: ["#991B1B", "#DC2626"] },
        { key: "PAYE", label: "Payé", icon: "checkmark-circle-outline", accent: "#059669", gradColors: ["#064E3B", "#059669"] },
    ];

// Configuration des statuts d'échéance pour l'affichage
const STATUT_CONFIG: Record<StatutEcheance, { label: string; icon: keyof typeof Ionicons.glyphMap; color: string; bgColor: string }> = {
    "A_VENIR": { label: "À venir", icon: "calendar-outline", color: "#D97706", bgColor: "#FEF3C7" },
    "EN_RETARD": { label: "En retard", icon: "alert-circle-outline", color: "#DC2626", bgColor: "#FEE2E2" },
    "PAYE": { label: "Payé", icon: "checkmark-circle-outline", color: "#059669", bgColor: "#D1FAE5" }
};

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================

export default function Echeancier() {
    // ============================================================
    // HOOKS ET ÉTATS
    // ============================================================

    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();
    const insets = useSafeAreaInsets();

    const [echeances, setEcheances] = useState<EcheancierResp[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeFilter, setActiveFilter] = useState<StatutFilter>("TOUS");

    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;

    // ============================================================
    // EFFETS
    // ============================================================

    useEffect(() => {
        if (id) {
            fetchEcheances();
        }
    }, [id]);

    // ============================================================
    // FONCTIONS MÉTIER
    // ============================================================

    const fetchEcheances = async () => {
        try {
            setLoading(true);
            const data = await getEcheanciersByDemande(parseInt(id));
            setEcheances(data);
            Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
            setError(null);
        } catch (err) {
            setError("Impossible de charger les échéances.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // ============================================================
    // FILTRAGE DES DONNÉES
    // ============================================================

    const filteredEcheances = useMemo(() => {
        if (activeFilter === "TOUS") return echeances;
        return echeances.filter(e => e.statut === activeFilter);
    }, [echeances, activeFilter]);

    // Statistiques
    const stats = useMemo(() => ({
        total: echeances.length,
        aVenir: echeances.filter(e => e.statut === "A_VENIR").length,
        enRetard: echeances.filter(e => e.statut === "EN_RETARD").length,
        paye: echeances.filter(e => e.statut === "PAYE").length
    }), [echeances]);

    // ============================================================
    // RENDU D'UNE ÉCHÉANCE
    // ============================================================

    const renderEcheance = ({ item, index }: { item: EcheancierResp; index: number }) => {
        const config = STATUT_CONFIG[item.statut];
        const dateEcheance = new Date(item.dateEcheance).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
        const datePaiement = item.datePaiement
            ? new Date(item.datePaiement).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "long",
                year: "numeric"
            })
            : null;

        return (
            <Animated.View
                style={[
                    styles.echeanceCard,
                    {
                        opacity: fadeAnim,
                        transform: [{
                            translateY: fadeAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [20, 0]
                            })
                        }]
                    }
                ]}
            >
                {/* En-tête de la carte */}
                <View style={styles.cardHeader}>
                    <View style={styles.headerLeft}>
                        <View style={[styles.statutBadge, { backgroundColor: config.bgColor }]}>
                            <Ionicons name={config.icon} size={14} color={config.color} />
                            <Text style={[styles.statutText, { color: config.color }]}>
                                {config.label}
                            </Text>
                        </View>
                        <Text style={styles.echeanceNum}>Échéance </Text>
                    </View>
                    {item.paye && (
                        <View style={styles.payeBadge}>
                            <Ionicons name="checkmark-circle" size={16} color="#fff" />
                            <Text style={styles.payeText}>Payé</Text>
                        </View>
                    )}
                </View>

                {/* Contenu */}
                <View style={styles.cardContent}>
                    <View style={styles.infoRow}>
                        <Ionicons name="calendar-outline" size={18} color="#6B7280" />
                        <Text style={styles.infoLabel}>Date d'échéance :</Text>
                        <Text style={styles.infoValue}>{dateEcheance}</Text>
                    </View>



                    {datePaiement && (
                        <View style={styles.infoRow}>
                            <Ionicons name="checkmark-done-outline" size={18} color="#6B7280" />
                            <Text style={styles.infoLabel}>Date de paiement :</Text>
                            <Text style={styles.infoValue}>{datePaiement}</Text>
                        </View>
                    )}
                </View>

                {/* Informations de la demande associée */}
                <View style={styles.demandeInfo}>
                    <Text style={styles.demandeTitle}>Demande associée</Text>
                    <Text style={styles.demandeDetail}>
                        {item.demande.annonce.titre}
                    </Text>
                    <Text style={styles.demandeCode}>
                        Code client: {item.demande.codeClient}
                    </Text>
                </View>
            </Animated.View>
        );
    };

    // ============================================================
    // AFFICHAGE DES ÉTATS
    // ============================================================

    if (loading) {
        return (
            <View style={styles.centered}>
                <View style={styles.loaderWrap}>
                    <ActivityIndicator size="large" color="#0A2463" />
                </View>
                <Text style={styles.loadingText}>Chargement des échéances...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centered}>
                <View style={styles.errorWrap}>
                    <Ionicons name="cloud-offline-outline" size={36} color="#9CA3AF" />
                </View>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={fetchEcheances}>
                    <Ionicons name="refresh-outline" size={14} color="#fff" />
                    <Text style={styles.retryText}>Réessayer</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // ============================================================
    // AFFICHAGE PRINCIPAL
    // ============================================================

    return (
        <View style={styles.container}>
            {/* EN-TÊTE */}
            <AppHeader
                showLogo
                logoSubtitle="Échéancier"
                actions={[
                    { icon: "arrow-back-outline", onPress: () => router.back() }
                ]}
            />

            {/* SECTION STATISTIQUES AVEC DÉGRADÉ */}
            <LinearGradient
                colors={["#284982", "#3c68b6"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.statsWave}
            >
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={styles.statNum}>{stats.total}</Text>
                        <Text style={styles.statLabel}>Total</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={[styles.statNum, { color: "#FCD34D" }]}>{stats.aVenir}</Text>
                        <Text style={styles.statLabel}>À venir</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={[styles.statNum, { color: "#FCA5A5" }]}>{stats.enRetard}</Text>
                        <Text style={styles.statLabel}>En retard</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={[styles.statNum, { color: "#6EE7B7" }]}>{stats.paye}</Text>
                        <Text style={styles.statLabel}>Payé</Text>
                    </View>
                </View>
            </LinearGradient>

            {/* FILTRES AVEC DESIGN STYLISÉ COMME DANS MesDemandes */}
            <View style={styles.searchBlock}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filtersRow}
                >
                    {STATUT_FILTERS.map(f => {
                        const active = activeFilter === f.key;
                        return (
                            <TouchableOpacity
                                key={f.key}
                                onPress={() => setActiveFilter(f.key)}
                                activeOpacity={0.8}
                            >
                                {active ? (
                                    // Filtre actif avec dégradé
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
                                    // Filtre inactif
                                    <View style={styles.filterChip}>
                                        <Ionicons name={f.icon} size={12} color={f.accent} />
                                        <Text style={[styles.filterLabel, { color: "#6B7280" }]}>
                                            {f.label}
                                        </Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            {/* LISTE DES ÉCHÉANCES AVEC ANIMATION */}
            <Animated.View style={[{ flex: 1 }, { opacity: fadeAnim }]}>
                <FlatList
                    data={filteredEcheances}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 36 }]}
                    showsVerticalScrollIndicator={false}
                    renderItem={renderEcheance}
                    ListEmptyComponent={
                        <View style={styles.emptyWrap}>
                            <View style={styles.emptyCircle}>
                                <Ionicons name="calendar-outline" size={30} color="#9CA3AF" />
                            </View>
                            <Text style={styles.emptyTitle}>Aucune échéance trouvée</Text>
                            <Text style={styles.emptyDesc}>
                                {activeFilter !== "TOUS"
                                    ? "Aucune échéance avec ce statut."
                                    : "Cette demande n'a pas d'échéances."}
                            </Text>
                        </View>
                    }
                />
            </Animated.View>
        </View>
    );
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F0F4FF"
    },

    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 14,
        backgroundColor: "#F0F4FF"
    },

    statsWave: {
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        paddingHorizontal: 28,
        paddingBottom: 20,
        paddingTop: 4
    },

    statsRow: {
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center"
    },

    statItem: {
        alignItems: "center",
        gap: 2
    },

    statNum: {
        fontSize: 22,
        fontWeight: "800",
        color: "#ffffff",
        letterSpacing: -0.5
    },

    statLabel: {
        fontSize: 10,
        color: "rgba(255,255,255,0.5)",
        textTransform: "uppercase",
        letterSpacing: 0.6,
        fontWeight: "600"
    },

    statDivider: {
        width: 1,
        height: 30,
        backgroundColor: "rgba(255,255,255,0.15)"
    },

    searchBlock: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 6,
        gap: 10
    },

    filtersRow: {
        gap: 8,
        paddingRight: 4
    },

    filterChip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 13,
        paddingVertical: 8,
        borderRadius: 22,
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#E5E7EB"
    },

    filterChipActive: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 13,
        paddingVertical: 8,
        borderRadius: 22,
        shadowColor: "#0A2463",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5
    },

    filterLabel: {
        fontSize: 12,
        fontWeight: "600"
    },

    filterLabelActive: {
        fontSize: 12,
        fontWeight: "700",
        color: "#fff"
    },

    list: {
        paddingHorizontal: 16,
        paddingTop: 12,
        gap: 14
    },

    echeanceCard: {
        backgroundColor: "#fff",
        borderRadius: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3
    },

    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#F3F4F6"
    },

    headerLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        flex: 1,
        flexWrap: "wrap"
    },

    statutBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20
    },

    statutText: {
        fontSize: 11,
        fontWeight: "700"
    },

    echeanceNum: {
        fontSize: 13,
        fontWeight: "600",
        color: "#6B7280"
    },

    payeBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "#059669",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20
    },

    payeText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#fff"
    },

    cardContent: {
        padding: 16,
        gap: 12
    },

    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flexWrap: "wrap"
    },

    infoLabel: {
        fontSize: 13,
        color: "#6B7280",
        fontWeight: "500"
    },

    infoValue: {
        fontSize: 13,
        color: "#111827",
        fontWeight: "600",
        flex: 1
    },

    demandeInfo: {
        padding: 16,
        backgroundColor: "#F9FAFB",
        borderBottomLeftRadius: 16,
        borderBottomRightRadius: 16,
        gap: 4
    },

    demandeTitle: {
        fontSize: 11,
        fontWeight: "600",
        color: "#9CA3AF",
        textTransform: "uppercase",
        letterSpacing: 0.5
    },

    demandeDetail: {
        fontSize: 13,
        color: "#374151",
        fontWeight: "500"
    },

    demandeCode: {
        fontSize: 11,
        color: "#6B7280",
        fontWeight: "400"
    },

    loaderWrap: {
        width: 68,
        height: 68,
        borderRadius: 34,
        backgroundColor: "#E8EEFF",
        alignItems: "center",
        justifyContent: "center"
    },

    loadingText: {
        fontSize: 13,
        color: "#9CA3AF"
    },

    errorWrap: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: "#F3F4F6",
        justifyContent: "center",
        alignItems: "center"
    },

    errorText: {
        fontSize: 14,
        color: "#6B7280",
        textAlign: "center"
    },

    retryBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#0A2463",
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 10
    },

    retryText: {
        color: "#fff",
        fontWeight: "600",
        fontSize: 13
    },

    emptyWrap: {
        alignItems: "center",
        paddingTop: 60,
        gap: 10
    },

    emptyCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: "#E5E7EB",
        justifyContent: "center",
        alignItems: "center"
    },

    emptyTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#374151"
    },

    emptyDesc: {
        fontSize: 13,
        color: "#9CA3AF",
        textAlign: "center",
        maxWidth: 220,
        lineHeight: 20
    }
});