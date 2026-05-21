// ============================================================
// IMPORTATIONS DES BIBLIOTHÈQUES ET COMPOSANTS
// ============================================================

import { useNotif } from "@/context/NotifContext";
import { Ionicons } from "@expo/vector-icons"; // Icônes pour l'interface utilisateur
import { LinearGradient } from "expo-linear-gradient"; // Dégradés de couleurs
import { useRouter } from "expo-router"; // Navigation entre les pages
import { useEffect, useMemo, useRef, useState } from "react"; // Hooks React
import { ActivityIndicator, Animated, FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context"; // Gère les zones sécurisées (notch, etc.)
import AppHeader from "../../../components/AppHeader"; // En-tête personnalisé
import DemandeCard from "../../../components/DemandeCard"; // Carte d'affichage d'une demande
import { useAuth } from "../../../context/AuthContext"; // Contexte d'authentification
import { Demanderesp, demandeService } from "../../../services/demandeService"; // Service des demandes

// ============================================================
// TYPES ET CONFIGURATIONS
// ============================================================

// Types de statuts possibles pour une demande
type StatutFilter = "TOUS" | "EN_ATTENTE" | "VALIDEE" | "REJETEE" | "ANNULEE";

// Configuration des filtres de statut
const STATUT_FILTERS: {
    key: StatutFilter;                           // Identifiant du filtre
    label: string;                               // Texte affiché
    icon: keyof typeof Ionicons.glyphMap;       // Icône associée
    accent: string;                              // Couleur d'accentuation
    gradColors: [string, string];                // Dégradé de couleurs
}[] = [
        { key: "TOUS", label: "Tous", icon: "grid-outline", accent: "#0A2463", gradColors: ["#0D2856", "#0A2463"] },
        { key: "EN_ATTENTE", label: "En attente", icon: "time-outline", accent: "#D97706", gradColors: ["#B45309", "#D97706"] },
        { key: "ANNULEE", label: "Annulée", icon: "ban-outline", accent: "#f08b42", gradColors: ["#f79a54", "#fdb564"] },
        { key: "VALIDEE", label: "Validée", icon: "checkmark-circle-outline", accent: "#059669", gradColors: ["#064E3B", "#059669"] },
        { key: "REJETEE", label: "Rejetée", icon: "close-circle-outline", accent: "#DC2626", gradColors: ["#991B1B", "#DC2626"] },
    ];

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================

export default function MesDemandes() {
    // ============================================================
    // HOOKS ET ÉTATS
    // ============================================================

    const router = useRouter();                    // Pour naviguer entre les pages
    const { logout, user } = useAuth();            // Récupère les infos utilisateur et la fonction de déconnexion
    const insets = useSafeAreaInsets();            // Récupère les marges de sécurité de l'écran

    // États pour gérer les données et l'interface
    const [demandes, setDemandes] = useState<Demanderesp[]>([]); // Liste des demandes
    const [loading, setLoading] = useState(true);                 // État de chargement
    const [error, setError] = useState<string | null>(null);     // Message d'erreur
    const [search, setSearch] = useState("");                    // Texte de recherche
    const [activeFilter, setActiveFilter] = useState<StatutFilter>("TOUS"); // Filtre actif
    const { lastDemandeEvent } = useNotif();
    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;    // Animation d'apparition (fade in)
    const searchFocus = useRef(new Animated.Value(0)).current; // Animation de focus sur la recherche

    // ============================================================
    // EFFETS (SIDE EFFECTS)
    // ============================================================


    useEffect(() => {
        fetchDemandes();
    }, []);

    // Écouter les événements du contexte (au lieu d'avoir un WebSocket séparé)
    useEffect(() => {
        if (!lastDemandeEvent) return;

        console.log("📨 Événement demande reçu du contexte:", lastDemandeEvent);

        switch (lastDemandeEvent.type) {
            case "REJETEE":
                setDemandes(prev => prev.map(d =>
                    d.idDemande === lastDemandeEvent.data.idDemande
                        ? { ...d, statut: "REJETEE" as const }
                        : d
                ));
                break;
            case "VALIDEE":
                setDemandes(prev => prev.map(d =>
                    d.idDemande === lastDemandeEvent.data.idDemande
                        ? { ...d, statut: "VALIDEE" as const }
                        : d
                ));
                break;
            case "DELETE":
                setDemandes(prev => prev.filter(d => d.idDemande !== lastDemandeEvent.data));
                break;
            // CREATE et UPDATE sont commentés car pas nécessaires
        }
    }, [lastDemandeEvent]); // 👈 Déclenché quand un événement arrive

    // ============================================================
    // FONCTIONS MÉTIER
    // ============================================================

    /**
     * Récupère la liste des demandes de l'utilisateur depuis l'API
     */
    const fetchDemandes = async () => {
        try {
            setLoading(true);
            const data = await demandeService.getMesDemandes();
            setDemandes(data);
            // Déclenche l'animation d'apparition
            Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
            setError(null);
        } catch {
            setError("Impossible de charger vos demandes.");
        } finally {
            setLoading(false);
        }
    };

    /**
     * Annule une demande spécifique
     * @param idDemande - Identifiant de la demande à annuler
     */
    const handleAnnuler = async (idDemande: number) => {
        console.log("Tentative d'annulation de la demande:", idDemande);
        try {
            const result = await demandeService.annullerDemande(idDemande);
            console.log("Résultat de l'annulation:", result);

            // Met à jour localement le statut de la demande
            setDemandes(prev =>
                prev.map(d => d.idDemande === idDemande ? { ...d, statut: "ANNULEE" as const } : d)
            );
        } catch (error: any) {
            // Affichez l'erreur complète pour comprendre le problème
            console.error("Erreur d'annulation:", error);
            console.error("Détails:", error.response?.data, error.response?.status);
            setError("Impossible d'annuler la demande.");
        }
    };

    /**
     * Déconnexion de l'utilisateur
     */
    const handleLogout = async () => {
        await logout();
        //router.replace("/auth/login"); // Redirection vers l'écran de connexion
    };

    /**
     * Gère l'animation au focus du champ de recherche
     */
    const onSearchFocus = () =>
        Animated.timing(searchFocus, { toValue: 1, duration: 200, useNativeDriver: false }).start();

    const onSearchBlur = () =>
        Animated.timing(searchFocus, { toValue: 0, duration: 200, useNativeDriver: false }).start();

    /**
     * Calcule la couleur de bordure en fonction de l'animation de focus
     */
    const borderColor = searchFocus.interpolate({
        inputRange: [0, 1],
        outputRange: ["#E5E7EB", "#0A2463"]
    });

    // ============================================================
    // FILTRAGE DES DONNÉES (optimisé avec useMemo)
    // ============================================================

    /**
     * Filtre les demandes selon le statut sélectionné et le texte de recherche
     * Le useMemo évite de recalculer à chaque rendu si les dépendances n'ont pas changé
     */
    const filtered = useMemo(() =>
        demandes.filter(d => {
            // Filtre par statut
            const matchStatut = activeFilter === "TOUS" || d.statut === activeFilter;

            // Filtre par recherche (titre, code client, téléphone, commentaire)
            const matchSearch =
                d.annonce.titre.toLowerCase().includes(search.toLowerCase()) ||
                d.codeClient.toLowerCase().includes(search.toLowerCase()) ||
                d.numeroTel.toLowerCase().includes(search.toLowerCase()) ||
                (d.commentaire && d.commentaire.toLowerCase().includes(search.toLowerCase()));

            return matchStatut && matchSearch;
        }),
        [demandes, activeFilter, search] // Dépendances : recalcule quand elles changent
    );

    // ============================================================
    // AFFICHAGE DES ÉTATS DE CHARGEMENT / ERREUR
    // ============================================================

    // Écran de chargement
    if (loading)
        return (
            <View style={styles.centered}>
                <View style={styles.loaderWrap}>
                    <ActivityIndicator size="large" color="#0A2463" />
                </View>
                <Text style={styles.loadingText}>Chargement…</Text>
            </View>
        );

    // Écran d'erreur
    if (error)
        return (
            <View style={styles.centered}>
                <View style={styles.errorWrap}>
                    <Ionicons name="cloud-offline-outline" size={36} color="#9CA3AF" />
                </View>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={fetchDemandes}>
                    <Ionicons name="refresh-outline" size={14} color="#fff" />
                    <Text style={styles.retryText}>Réessayer</Text>
                </TouchableOpacity>
            </View>
        );

    // ============================================================
    // AFFICHAGE PRINCIPAL DE L'APPLICATION
    // ============================================================

    return (
        <View style={styles.container}>
            {/* EN-TÊTE AVEC BOUTONS DE NAVIGATION */}
            <AppHeader
                showLogo
                logoSubtitle="Mes Demandes"
                actions={[
                    { icon: "arrow-back-outline", onPress: () => router.back() }, // Retour arrière
                    { icon: "log-out-outline", onPress: handleLogout },            // Déconnexion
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
                        <Text style={styles.statNum}>{demandes.length}</Text>
                        <Text style={styles.statLabel}>Total</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statNum}>{filtered.length}</Text>
                        <Text style={styles.statLabel}>Résultats</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statNum}>
                            {demandes.filter(d => d.statut === "EN_ATTENTE").length}
                        </Text>
                        <Text style={styles.statLabel}>En attente</Text>
                    </View>
                </View>
            </LinearGradient>

            {/* BARRE DE RECHERCHE ET FILTRES */}
            <View style={styles.searchBlock}>
                {/* Champ de recherche animé */}
                <Animated.View style={[styles.searchWrap, { borderColor }]}>
                    <Ionicons name="search-outline" size={16} color="#94A3B8" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Rechercher une demande…"
                        placeholderTextColor="#C0CAD8"
                        value={search}
                        onChangeText={setSearch}
                        onFocus={onSearchFocus}
                        onBlur={onSearchBlur}
                    />
                    {/* Bouton pour effacer la recherche */}
                    {search.length > 0 && (
                        <TouchableOpacity onPress={() => setSearch("")}>
                            <View style={styles.clearBtn}>
                                <Ionicons name="close" size={12} color="#fff" />
                            </View>
                        </TouchableOpacity>
                    )}
                </Animated.View>

                {/* Liste horizontale des filtres */}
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

            {/* LISTE DES DEMANDES AVEC ANIMATION D'APPARITION */}
            <Animated.View style={[{ flex: 1 }, { opacity: fadeAnim }]}>
                <FlatList
                    data={filtered}
                    keyExtractor={item => item.idDemande.toString()}
                    contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 36 }]}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item, index }) => (
                        <DemandeCard
                            item={item}
                            index={index}
                            handleAnnuler={handleAnnuler}
                        />
                    )}
                    // Message affiché quand la liste est vide
                    ListEmptyComponent={
                        <View style={styles.emptyWrap}>
                            <View style={styles.emptyCircle}>
                                <Ionicons name="search-outline" size={30} color="#9CA3AF" />
                            </View>
                            <Text style={styles.emptyTitle}>Aucune demande trouvée</Text>
                            <Text style={styles.emptyDesc}>
                                {search.length > 0 || activeFilter !== "TOUS"
                                    ? "Modifie ta recherche ou change de filtre."
                                    : "Vous n'avez pas encore fait de demande."}
                            </Text>
                            {/* Bouton pour voir les annonces si aucune demande */}
                            {search.length === 0 && activeFilter === "TOUS" && (
                                <TouchableOpacity
                                    style={styles.emptyBtn}
                                    onPress={() => router.push("/(emp)/(tabs)/home")}
                                >
                                    <Text style={styles.emptyBtnText}>Voir les annonces</Text>
                                </TouchableOpacity>
                            )}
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
    // Conteneur principal
    container: {
        flex: 1,
        backgroundColor: "#F0F4FF"
    },

    // Styles pour les écrans centrés (chargement, erreur)
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 14,
        backgroundColor: "#F0F4FF"
    },

    // Section des statistiques avec dégradé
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

    // Section recherche et filtres
    searchBlock: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 6,
        gap: 10
    },
    searchWrap: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#fff",
        borderRadius: 14,
        paddingHorizontal: 14,
        height: 48,
        borderWidth: 1.5,
        shadowColor: "#0A2463",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 2
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: "#111827",
        fontWeight: "500"
    },
    clearBtn: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: "#9CA3AF",
        alignItems: "center",
        justifyContent: "center"
    },
    filtersRow: {
        gap: 8,
        paddingRight: 4
    },

    // Styles des filtres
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

    // Liste
    list: {
        paddingHorizontal: 16,
        paddingTop: 12,
        gap: 14
    },

    // Écran de chargement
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

    // Écran d'erreur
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

    // Écran vide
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
    },
    emptyBtn: {
        marginTop: 8,
        backgroundColor: "#0A2463",
        paddingHorizontal: 22,
        paddingVertical: 11,
        borderRadius: 12
    },
    emptyBtnText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 13
    },
});