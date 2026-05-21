import axiosInstance from "@/services/axiosInstance";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { AnnonceResp } from "../services/annonceService";

const CAT_CONFIG: Record<string, {
    gradient: [string, string];
    accent: string;
    light: string;
    iconName: keyof typeof Ionicons.glyphMap;
    label: string;
}> = {
    FORMATION: {
        gradient: ["#0A5C2E", "#16a34a"],
        accent: "#16a34a",
        light: "#DCFCE7",
        iconName: "school-outline",
        label: "Formation",
    },
    EVENEMENT: {
        gradient: ["#7C2D12", "#ea580c"],
        accent: "#ea580c",
        light: "#FFF7ED",
        iconName: "calendar-outline",
        label: "Événement",
    },
    COMMUNICATION: {
        gradient: ["#1E3A8A", "#3b82f6"],
        accent: "#3b82f6",
        light: "#EFF6FF",
        iconName: "megaphone-outline",
        label: "Communication",
    },
    SPORT: {
        gradient: ["#0B1D6E", "#085dcb"],
        accent: "#085dcb",
        light: "#EFF6FF",
        iconName: "football-outline",
        label: "Sport",
    },
    PARKING: {
        gradient: ["#1F2937", "#4B5563"],
        accent: "#6b7280",
        light: "#F3F4F6",
        iconName: "car-outline",
        label: "Parking",
    },
};
const DEFAULT_CAT = {
    gradient: ["#0F172A", "#334155"] as [string, string],
    accent: "#64748b",
    light: "#f8fafc",
    iconName: "document-outline" as keyof typeof Ionicons.glyphMap,
    label: "Autre",
};

const BASE_URL_IMG = axiosInstance.defaults.baseURL?.replace("/api", "") ?? "";
type Props = { annonce: AnnonceResp; index?: number };

export default function AnnonceCard({ annonce, index = 0 }: Props) {
    const router = useRouter();
    const cat = CAT_CONFIG[annonce.categorie] ?? DEFAULT_CAT;

    const imageUri = annonce.imagePath
        ? `${BASE_URL_IMG}/uploads/images/${annonce.imagePath.replace(/^\/+/, "")}`
        : null;

    const slideAnim = useRef(new Animated.Value(48)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.spring(slideAnim, { toValue: 0, delay: index * 70, useNativeDriver: true, tension: 80, friction: 10 }),
            Animated.timing(fadeAnim, { toValue: 1, duration: 380, delay: index * 70, useNativeDriver: true }),
        ]).start();
    }, []);

    const onPressIn = () => Animated.spring(scaleAnim, { toValue: 0.975, useNativeDriver: true, tension: 300, friction: 20 }).start();
    const onPressOut = () => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 300, friction: 20 }).start();

    return (
        <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }, { scale: scaleAnim }] }]}>
            <TouchableOpacity
                activeOpacity={1}
                onPressIn={onPressIn}
                onPressOut={onPressOut}
                onPress={() => router.push(`/(emp)/reservation?id=${annonce.id}&conv=${annonce.conventionRequise}`)}
            >
                {/* Image / Header */}
                <View style={styles.imageWrap}>
                    {imageUri ? (
                        <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
                    ) : (
                        <LinearGradient
                            colors={cat.gradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.imagePlaceholder}
                        >
                            <View style={styles.placeholderPattern} />
                            <View style={styles.placeholderInner}>
                                <Ionicons name={cat.iconName} size={34} color="rgba(255,255,255,0.95)" />
                            </View>
                        </LinearGradient>
                    )}

                    {/* Dark gradient overlay */}
                    <LinearGradient
                        colors={["rgba(0,0,0,0)", "rgba(10,20,50,0.72)"]}
                        style={StyleSheet.absoluteFillObject}
                    />

                    {/* Top badges */}
                    <View style={styles.topRow}>
                        <View style={[styles.catChip, { backgroundColor: cat.accent }]}>
                            <Ionicons name={cat.iconName} size={10} color="#fff" />
                            <Text style={styles.catChipText}>{cat.label}</Text>
                        </View>
                        <View style={styles.priceChip}>
                            <Text style={styles.priceText}>
                                {annonce.prix}{" "}
                                <Text style={styles.priceDt}>DT</Text>
                            </Text>
                        </View>
                    </View>

                    {/* Title on image */}
                    <View style={styles.imageFooter}>
                        <Text style={styles.imageTitre} numberOfLines={1}>{annonce.titre}</Text>
                    </View>
                </View>

                {/* Body */}
                <View style={styles.body}>
                    <Text style={styles.desc} numberOfLines={2}>{annonce.description}</Text>

                    <View style={styles.pillsRow}>
                        <View style={[styles.pill, { backgroundColor: cat.light }]}>
                            <Ionicons name="people-outline" size={11} color={cat.accent} />
                            <Text style={[styles.pillText, { color: cat.accent }]}>{annonce.maxReservations} places</Text>
                        </View>
                        {annonce.conventionRequise && (
                            <View style={styles.pillConv}>
                                <Ionicons name="shield-checkmark-outline" size={11} color="#92400E" />
                                <Text style={styles.pillConvText}>Convention requise</Text>
                            </View>
                        )}
                    </View>

                    <TouchableOpacity
                        style={styles.cta}
                        activeOpacity={0.85}
                        onPress={() => router.push(`/(emp)/reservation?id=${annonce.id}&conv=${annonce.conventionRequise}`)}
                    >
                        <LinearGradient
                            colors={cat.gradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.ctaGradient}
                        >
                            <Text style={styles.ctaText}>Faire une demande</Text>
                            <View style={styles.ctaArrow}>
                                <Ionicons name="arrow-forward" size={13} color="#fff" />
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        borderRadius: 22,
        marginBottom: 18,
        overflow: "hidden",
        shadowColor: "#0A2463",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 24,
        elevation: 7,
        borderWidth: 1,
        borderColor: "rgba(10,36,99,0.06)",
    },
    imageWrap: { height: 172, position: "relative" },
    image: { width: "100%", height: "100%" },
    imagePlaceholder: { width: "100%", height: "100%", justifyContent: "center", alignItems: "center" },
    placeholderPattern: {
        ...StyleSheet.absoluteFillObject,
        opacity: 0.08,
    },
    placeholderInner: {
        width: 76,
        height: 76,
        borderRadius: 38,
        backgroundColor: "rgba(255,255,255,0.15)",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.2)",
    },
    topRow: {
        position: "absolute",
        top: 14,
        left: 14,
        right: 14,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    catChip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 11,
        paddingVertical: 5,
        borderRadius: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    catChipText: { color: "#fff", fontSize: 10, fontWeight: "700", letterSpacing: 0.3 },
    priceChip: {
        backgroundColor: "rgba(255,255,255,0.95)",
        paddingHorizontal: 11,
        paddingVertical: 5,
        borderRadius: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3,
    },
    priceText: { fontSize: 12, fontWeight: "800", color: "#0f172a" },
    priceDt: { fontSize: 10, fontWeight: "500", color: "#64748b" },
    imageFooter: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: 14,
        paddingBottom: 16,
    },
    imageTitre: { fontSize: 17, fontWeight: "800", color: "#fff", letterSpacing: -0.4 },
    body: { padding: 16, gap: 11 },
    desc: { fontSize: 13, color: "#64748b", lineHeight: 20 },
    pillsRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
    pill: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
    },
    pillText: { fontSize: 11, fontWeight: "600" },
    pillConv: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
        backgroundColor: "#FEF3C7",
    },
    pillConvText: { fontSize: 11, color: "#92400E", fontWeight: "600" },
    cta: {
        borderRadius: 14,
        overflow: "hidden",
        marginTop: 2,
    },
    ctaGradient: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        paddingVertical: 14,
    },
    ctaText: { color: "#fff", fontWeight: "700", fontSize: 14, letterSpacing: -0.2 },
    ctaArrow: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: "rgba(255,255,255,0.22)",
        justifyContent: "center",
        alignItems: "center",
    },
});