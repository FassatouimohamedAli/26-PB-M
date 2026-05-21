import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Action = {
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    badge?: number;
    badgePulse?: Animated.Value;
};

type Props = {
    title?: string;
    subtitle?: string;
    showLogo?: boolean;
    showBack?: boolean;
    onBack?: () => void;
    actions?: Action[];
    logoSubtitle?: string;
};

export default function AppHeader({
    title,
    subtitle,
    showLogo = false,
    showBack = false,
    onBack,
    actions = [],
    logoSubtitle,
}: Props) {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const slideAnim = useRef(new Animated.Value(-16)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
            Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
        ]).start();
    }, []);

    return (
        <LinearGradient
            colors={["#35558e", "#2b4e8a", "#3c68b6"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.wrapper, { paddingTop: insets.top + 12 }]}
        >
            <View style={styles.decorCircle1} />
            <View style={styles.decorCircle2} />

            <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>

                {/* LEFT */}
                <View style={styles.left}>

                    {/* Bouton back */}
                    {showBack && (
                        <TouchableOpacity
                            onPress={onBack ?? (() => router.back())}
                            style={styles.backBtn}
                            activeOpacity={0.7}
                        >
                            <View style={styles.backBtnInner}>
                                <Ionicons name="arrow-back" size={18} color="#E8F0FF" />
                            </View>
                        </TouchableOpacity>
                    )}

                    {/* Logo */}
                    {showLogo && (
                        <View style={styles.logoBlock}>
                            <View style={styles.logoContainer}>
                                <Image
                                    source={require("../assets/images/BTK.png")}
                                    style={styles.logo}
                                    resizeMode="contain"
                                />
                            </View>
                            <View style={styles.logoTextBlock}>
                                <Text style={styles.logoTitle}>BTK</Text>
                                <Text style={styles.logoSubtitle}>
                                    {logoSubtitle ?? "Espace Employé"}
                                </Text>
                            </View>
                        </View>
                    )}

                    {/* Titre (avec ou sans back) */}
                    {!showLogo && (title || subtitle) && (
                        <View style={showBack ? { marginLeft: 10 } : {}}>
                            {title && <Text style={styles.title}>{title}</Text>}
                            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
                        </View>
                    )}
                </View>

                {/* RIGHT — actions */}
                <View style={styles.actions}>
                    {actions.map((action, i) => (
                        <TouchableOpacity
                            key={i}
                            style={styles.iconBtn}
                            onPress={() => action.onPress?.()}
                            activeOpacity={0.7}
                        >
                            <Ionicons name={action.icon} size={19} color="#E8F0FF" />
                            {action.badge != null && action.badge > 0 && (
                                <Animated.View style={[
                                    styles.badge,
                                    action.badgePulse
                                        ? { transform: [{ scale: action.badgePulse }] }
                                        : {},
                                ]}>
                                    <Text style={styles.badgeText}>
                                        {action.badge > 9 ? "9+" : action.badge}
                                    </Text>
                                </Animated.View>
                            )}
                        </TouchableOpacity>
                    ))}
                </View>

            </Animated.View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        paddingHorizontal: 20,
        paddingBottom: 18,
        overflow: "hidden",
    },
    decorCircle1: {
        position: "absolute",
        width: 140, height: 140, borderRadius: 70,
        backgroundColor: "rgba(255,255,255,0.03)",
        top: -40, right: -20,
    },
    decorCircle2: {
        position: "absolute",
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: "rgba(255,255,255,0.04)",
        bottom: -20, left: 60,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    left: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    backBtn: {
        marginRight: 2,
    },
    backBtnInner: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: "rgba(255,255,255,0.08)",
        alignItems: "center", justifyContent: "center",
        borderWidth: 1, borderColor: "rgba(255,255,255,0.1)",
    },
    logoBlock: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    logoContainer: {
        backgroundColor: "rgba(255,255,255,0.1)",
        borderRadius: 10,
        padding: 5,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.14)",
    },
    logo: { height: 26, width: 78, borderRadius: 4 },
    logoTextBlock: { gap: 1 },
    logoTitle: {
        fontSize: 14, fontWeight: "800",
        color: "#FFFFFF", letterSpacing: 0.2,
    },
    logoSubtitle: {
        fontSize: 10,
        color: "rgba(255,255,255,0.48)",
        letterSpacing: 0.3, fontWeight: "500",
    },
    title: {
        fontSize: 17, fontWeight: "800",
        color: "#FFFFFF", letterSpacing: -0.4,
    },
    subtitle: {
        fontSize: 11,
        color: "rgba(255,255,255,0.45)",
        marginTop: 1,
    },
    actions: { flexDirection: "row", gap: 8 },
    iconBtn: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: "rgba(255,255,255,0.08)",
        justifyContent: "center", alignItems: "center",
        position: "relative",
        borderWidth: 1, borderColor: "rgba(255,255,255,0.1)",
    },
    badge: {
        position: "absolute",
        top: 6, right: 6,
        minWidth: 14, height: 14, borderRadius: 7,
        backgroundColor: "#FF3B5C",
        justifyContent: "center", alignItems: "center",
        paddingHorizontal: 3,
        borderWidth: 1.5, borderColor: "#0A2463",
    },
    badgeText: { color: "#fff", fontSize: 8, fontWeight: "800" },
});