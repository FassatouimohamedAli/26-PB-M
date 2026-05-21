import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Demanderesp } from "../services/demandeService";

const getStatutConfig = (statut: string) => {
    switch (statut) {
        case "EN_ATTENTE": return { label: "En attente", color: "#D97706", bg: "#FFFBEB", icon: "time-outline" as const, barColor: "#FCD34D" };
        case "ANNULEE": return { label: "Annulée", color: "#F97316", bg: "#FFF7ED", icon: "ban-outline" as const, barColor: "#FDBA74" };
        case "VALIDEE": return { label: "Validée", color: "#059669", bg: "#ECFDF5", icon: "checkmark-circle-outline" as const, barColor: "#34D399" };
        case "REJETEE": return { label: "Rejetée", color: "#DC2626", bg: "#FEF2F2", icon: "close-circle-outline" as const, barColor: "#F87171" };
        default: return { label: statut, color: "#6B7280", bg: "#F3F4F6", icon: "help-circle-outline" as const, barColor: "#D1D5DB" };
    }
};

export const fmt = (d: string | null | undefined) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
};

export default function DemandeCard({
    item,
    index,
    handleAnnuler,
}: {
    item: Demanderesp;
    index: number;
    handleAnnuler: (id: number) => void;
}) {
    const statut = getStatutConfig(item.statut);
    const slideAnim = useRef(new Animated.Value(36)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.spring(slideAnim, { toValue: 0, delay: index * 65, useNativeDriver: true, tension: 80, friction: 11 }),
            Animated.timing(fadeAnim, { toValue: 1, duration: 350, delay: index * 65, useNativeDriver: true }),
        ]).start();
    }, []);

    return (
        <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={[styles.accentBar, { backgroundColor: statut.barColor }]} />

            <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{item.annonce.titre}</Text>
                    <Text style={styles.cardCat}>{item.annonce.categorie}</Text>
                </View>
                <View style={[styles.statutChip, { backgroundColor: statut.bg }]}>
                    <Ionicons name={statut.icon} size={11} color={statut.color} />
                    <Text style={[styles.statutText, { color: statut.color }]}>{statut.label}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoGrid}>
                <View style={styles.infoCell}>
                    <Text style={styles.infoCellLabel}>Code client</Text>
                    <Text style={styles.infoCellValue}>{item.codeClient}</Text>
                </View>
                <View style={styles.infoCellDivider} />
                <View style={styles.infoCell}>
                    <Text style={styles.infoCellLabel}>Téléphone</Text>
                    <Text style={styles.infoCellValue}>{item.numeroTel}</Text>
                </View>
                <View style={styles.infoCellDivider} />
                <View style={styles.infoCell}>
                    <Text style={styles.infoCellLabel}>Date</Text>
                    <Text style={styles.infoCellValue}>{fmt(item.dateDemande)}</Text>
                </View>
            </View>

            {(item.frequence || item.duree || item.dateDebut || item.dateFin) && (
                <>
                    <View style={styles.divider} />
                    <View style={styles.tagsRow}>
                        {item.frequence && (
                            <View style={styles.tag}>
                                <Ionicons name="repeat-outline" size={11} color="#0A2463" />
                                <Text style={styles.tagText}>{item.frequence}</Text>
                            </View>
                        )}
                        {item.duree && (
                            <View style={styles.tag}>
                                <Ionicons name="hourglass-outline" size={11} color="#0A2463" />
                                <Text style={styles.tagText}>{item.duree} mois</Text>
                            </View>
                        )}
                        {item.dateDebut && item.dateFin && (
                            <View style={styles.tag}>
                                <Ionicons name="calendar-outline" size={11} color="#0A2463" />
                                <Text style={styles.tagText}>{fmt(item.dateDebut)} → {fmt(item.dateFin)}</Text>
                            </View>
                        )}
                        {item.jourPrelevement != null && item.jourPrelevement > 0 && (
                            <View style={styles.tag}>
                                <Ionicons name="card-outline" size={11} color="#0A2463" />
                                <Text style={styles.tagText}>Jour {item.jourPrelevement}</Text>
                            </View>
                        )}
                    </View>
                </>
            )}

            {item.commentaire && (
                <>
                    <View style={styles.divider} />
                    <View style={styles.commentRow}>
                        <Ionicons name="chatbubble-outline" size={12} color="#9CA3AF" />
                        <Text style={styles.commentText} numberOfLines={2}>{item.commentaire}</Text>
                    </View>
                </>
            )}

            {item.statut !== "EN_ATTENTE" && item.statut !== "ANNULEE" &&
                (item.remarqueRespAmicale || item.dateDecisionAmicale) && (
                    <>
                        <View style={styles.divider} />
                        <View style={[styles.decisionBox, { backgroundColor: statut.bg }]}>
                            <View style={styles.decisionTop}>
                                <Ionicons name={statut.icon} size={13} color={statut.color} />
                                <Text style={[styles.decisionTitle, { color: statut.color }]}>Décision amicale</Text>
                                {item.dateDecisionAmicale && (
                                    <Text style={styles.decisionDate}>{fmt(item.dateDecisionAmicale)}</Text>
                                )}
                            </View>
                            {item.remarqueRespAmicale && (
                                <Text style={styles.decisionRemarque}>{item.remarqueRespAmicale}</Text>
                            )}
                        </View>
                    </>
                )}

            {item.statut === "EN_ATTENTE" ? (
                <TouchableOpacity
                    style={styles.cta}
                    activeOpacity={0.85}
                    onPress={() => handleAnnuler(item.idDemande)}
                >
                    <LinearGradient
                        colors={["#f79a54", "#f07f2f"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.ctaGradient}
                    >
                        <Text style={styles.ctaText}>Annuler la demande</Text>
                        <View style={styles.ctaArrow}>
                            <Ionicons name="close" size={13} color="#fff" />
                        </View>
                    </LinearGradient>
                </TouchableOpacity>
            ) : (
                <TouchableOpacity
                    style={styles.cta}
                    activeOpacity={0.85}
                    onPress={() => router.push(`/(emp)/echeancier?id=${item.idDemande}` as any)}
                >
                    <LinearGradient
                        colors={["#4CAF50", "#2E7D32"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.ctaGradient}
                    >
                        <Text style={styles.ctaText}>Consulter la demande</Text>
                        <View style={styles.ctaArrow}>
                            <Ionicons name="eye" size={13} color="#fff" />
                        </View>
                    </LinearGradient>
                </TouchableOpacity>
            )}
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    card: { backgroundColor: "#fff", borderRadius: 20, overflow: "hidden", position: "relative", shadowColor: "#0A2463", shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 5, borderWidth: 1, borderColor: "rgba(10,36,99,0.06)" },
    accentBar: { position: "absolute", left: 0, top: 0, bottom: 0, width: 4, zIndex: 1 },
    cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", padding: 16, paddingLeft: 20 },
    cardTitle: { fontSize: 15, fontWeight: "700", color: "#111827", letterSpacing: -0.2 },
    cardCat: { fontSize: 11, color: "#9CA3AF", marginTop: 2, textTransform: "capitalize" },
    statutChip: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
    statutText: { fontSize: 11, fontWeight: "700" },
    divider: { height: 1, backgroundColor: "#F3F4F6" },
    infoGrid: { flexDirection: "row", paddingVertical: 13, paddingLeft: 20 },
    infoCell: { flex: 1, gap: 3 },
    infoCellDivider: { width: 1, backgroundColor: "#F3F4F6", marginVertical: 2 },
    infoCellLabel: { fontSize: 9, color: "#9CA3AF", fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
    infoCellValue: { fontSize: 13, color: "#111827", fontWeight: "600" },
    tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, padding: 12, paddingLeft: 20 },
    tag: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, backgroundColor: "#E8EEFF" },
    tagText: { fontSize: 11, color: "#0A2463", fontWeight: "600" },
    commentRow: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 12, paddingLeft: 20 },
    commentText: { fontSize: 12, color: "#6B7280", flex: 1, lineHeight: 18 },
    decisionBox: { padding: 12, paddingLeft: 20, gap: 5 },
    decisionTop: { flexDirection: "row", alignItems: "center", gap: 6 },
    decisionTitle: { fontSize: 12, fontWeight: "700", flex: 1 },
    decisionDate: { fontSize: 11, color: "#9CA3AF" },
    decisionRemarque: { fontSize: 12, color: "#6B7280", fontStyle: "italic", paddingLeft: 20 },
    cta: { margin: 12, marginTop: 8, borderRadius: 12, overflow: "hidden" },
    ctaGradient: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 11 },
    ctaText: { fontSize: 13, fontWeight: "700", color: "#fff" },
    ctaArrow: { width: 24, height: 24, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
});