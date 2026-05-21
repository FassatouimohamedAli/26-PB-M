import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
    Animated,
    Dimensions,
    Easing,
    Image,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useAuth } from "../context/AuthContext";

const { width, height } = Dimensions.get("window");

// ── BTK brand blues ──────────────────────────────────────────────
const BTK_DEEP = "#23436b";   // quasi-black navy
const BTK_DARK = "#173f74";
const BTK_MID = "#0A2463";   // primary brand blue
const BTK_BRIGHT = "#1044A0";   // lighter accent
const BTK_ICE = "#4A7FD4";   // highlight / shimmer
const BTK_PALE = "rgba(74,127,212,0.18)"; // glow tint

export default function Index() {
    const router = useRouter();
    const { user, loading } = useAuth();
    const redirected = useRef(false);

    const screenFadeOut = useRef(new Animated.Value(1)).current;
    const circle1Scale = useRef(new Animated.Value(0)).current;
    const circle2Scale = useRef(new Animated.Value(0)).current;
    const circle3Scale = useRef(new Animated.Value(0)).current;
    const circleOpacity = useRef(new Animated.Value(0)).current;
    const logoScale = useRef(new Animated.Value(0.3)).current;
    const logoOpacity = useRef(new Animated.Value(0)).current;
    const logoTranslateY = useRef(new Animated.Value(30)).current;
    const glowScale = useRef(new Animated.Value(0.6)).current;
    const glowOpacity = useRef(new Animated.Value(0)).current;
    const underlineWidth = useRef(new Animated.Value(0)).current;
    const textOpacity = useRef(new Animated.Value(0)).current;
    const textTranslateY = useRef(new Animated.Value(16)).current;
    const subtitleOpacity = useRef(new Animated.Value(0)).current;
    const progressAnim = useRef(new Animated.Value(0)).current;
    const shimmerX = useRef(new Animated.Value(-width)).current;

    useEffect(() => {
        // 1. Background circles
        Animated.sequence([
            Animated.delay(100),
            Animated.parallel([
                Animated.timing(circleOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
                Animated.spring(circle1Scale, { toValue: 1, friction: 5, tension: 40, useNativeDriver: true }),
            ]),
        ]).start();
        Animated.sequence([
            Animated.delay(240),
            Animated.spring(circle2Scale, { toValue: 1, friction: 6, tension: 35, useNativeDriver: true }),
        ]).start();
        Animated.sequence([
            Animated.delay(360),
            Animated.spring(circle3Scale, { toValue: 1, friction: 7, tension: 30, useNativeDriver: true }),
        ]).start();

        // 2. Glow ring
        Animated.sequence([
            Animated.delay(280),
            Animated.parallel([
                Animated.spring(glowScale, { toValue: 1, friction: 5, tension: 50, useNativeDriver: true }),
                Animated.timing(glowOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
            ]),
        ]).start();
        Animated.sequence([
            Animated.delay(800),
            Animated.loop(
                Animated.sequence([
                    Animated.timing(glowScale, { toValue: 1.07, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                    Animated.timing(glowScale, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                ])
            ),
        ]).start();

        // 3. Logo
        Animated.sequence([
            Animated.delay(380),
            Animated.parallel([
                Animated.spring(logoScale, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }),
                Animated.timing(logoOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
                Animated.spring(logoTranslateY, { toValue: 0, friction: 6, tension: 60, useNativeDriver: true }),
            ]),
        ]).start();

        // 4. Shimmer
        Animated.sequence([
            Animated.delay(880),
            Animated.loop(
                Animated.sequence([
                    Animated.timing(shimmerX, { toValue: width * 0.7, duration: 800, easing: Easing.ease, useNativeDriver: true }),
                    Animated.timing(shimmerX, { toValue: -width, duration: 0, useNativeDriver: true }),
                    Animated.delay(3000),
                ])
            ),
        ]).start();

        // 5. Underline
        Animated.sequence([
            Animated.delay(720),
            Animated.timing(underlineWidth, {
                toValue: 1, duration: 600,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: false,
            }),
        ]).start();

        // 6. Title
        Animated.sequence([
            Animated.delay(820),
            Animated.parallel([
                Animated.timing(textOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
                Animated.spring(textTranslateY, { toValue: 0, friction: 7, tension: 60, useNativeDriver: true }),
            ]),
        ]).start();

        // 7. Subtitle + dots
        Animated.sequence([
            Animated.delay(1020),
            Animated.timing(subtitleOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        ]).start();

        /* // 8. Progress bar
         Animated.sequence([
             Animated.delay(580),
             Animated.timing(progressAnim, {
                 toValue: loading ? 0.75 : 1, duration: 1600,
                 easing: Easing.out(Easing.cubic), useNativeDriver: false,
             }),
         ]).start();
 */
        // Fallback redirect
        const timeout = setTimeout(() => {
            if (!redirected.current) { redirected.current = true; router.replace("/auth/login"); }
        }, 3600);
        return () => clearTimeout(timeout);
    }, []);

    useEffect(() => {
        if (loading) return;
        Animated.timing(progressAnim, {
            toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: false,
        }).start();
        const timer = setTimeout(() => {
            if (redirected.current) return;
            redirected.current = true;
            Animated.timing(screenFadeOut, { toValue: 0, duration: 480, useNativeDriver: true }).start(() => {
                if (!user) router.replace("/auth/login");
                else if (user.Role === "EMP") router.replace(user.passwordMustChange ? "/(emp)/changePassword" : "/(emp)/(tabs)/home");
                else router.replace("/forbidden");
            });
        }, 2000);
        return () => clearTimeout(timer);
    }, [loading]);

    //const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
    const underlineW = underlineWidth.interpolate({ inputRange: [0, 1], outputRange: [0, 90] });

    return (
        <Animated.View style={[styles.root, { opacity: screenFadeOut }]}>
            {/* Background gradient — pure BTK blues */}
            <LinearGradient
                colors={[BTK_DEEP, BTK_DARK, BTK_MID]}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 0.9, y: 1 }}
                style={StyleSheet.absoluteFill}
            />

            {/* Decorative circles */}
            <Animated.View style={[styles.circle, styles.c1, { opacity: circleOpacity, transform: [{ scale: circle1Scale }] }]} />
            <Animated.View style={[styles.circle, styles.c2, { opacity: circleOpacity, transform: [{ scale: circle2Scale }] }]} />
            <Animated.View style={[styles.circle, styles.c3, { opacity: circleOpacity, transform: [{ scale: circle3Scale }] }]} />

            {/* Subtle grid */}
            <View style={styles.grid} pointerEvents="none">
                {[...Array(8)].map((_, i) => (
                    <View key={i} style={[styles.gridLine, { top: (height / 8) * i }]} />
                ))}
                {/* Vertical lines */}
                {[...Array(5)].map((_, i) => (
                    <View key={`v${i}`} style={[styles.gridLineV, { left: (width / 5) * i }]} />
                ))}
            </View>

            {/* Center content */}
            <View style={styles.center}>

                {/* Glow ring */}
                <Animated.View style={[styles.glowRing, { opacity: glowOpacity, transform: [{ scale: glowScale }] }]} />
                {/* Inner glow */}
                <Animated.View style={[styles.glowRingInner, { opacity: glowOpacity, transform: [{ scale: glowScale }] }]} />

                {/* Logo */}
                <Animated.View style={[styles.logoWrap, { opacity: logoOpacity, transform: [{ scale: logoScale }, { translateY: logoTranslateY }] }]}>
                    {/* Corner accents */}
                    <View style={[styles.corner, styles.cornerTL]} />
                    <View style={[styles.corner, styles.cornerTR]} />
                    <View style={[styles.corner, styles.cornerBL]} />
                    <View style={[styles.corner, styles.cornerBR]} />

                    <Image
                        source={require("../assets/images/BTK.png")}
                        style={styles.logo}
                        resizeMode="contain"
                    />

                    {/* Shimmer */}
                    <Animated.View
                        style={[styles.shimmer, { transform: [{ translateX: shimmerX }] }]}
                        pointerEvents="none"
                    />
                </Animated.View>

                {/* Underline — bright blue */}
                <Animated.View style={[styles.underline, { width: underlineW }]} />

                {/* Title */}
                <Animated.Text style={[styles.title, { opacity: textOpacity, transform: [{ translateY: textTranslateY }] }]}>
                    Banque Tuniso-Koweïtienne
                </Animated.Text>

                {/* Subtitle */}
                <Animated.Text style={[styles.subtitle, { opacity: subtitleOpacity }]}>
                    Espace Employé — Accès Sécurisé
                </Animated.Text>

                {/* Pulsing dots — bright blue */}
                <Animated.View style={[styles.dotsRow, { opacity: subtitleOpacity }]}>
                    {[0, 1, 2].map((i) => (
                        <DotPulse key={i} delay={i * 220} />
                    ))}
                </Animated.View>
            </View>

            {/* Progress bar — blue gradient 
            <View style={styles.progressSection}>
                <View style={styles.progressTrack}>
                    <Animated.View style={[styles.progressFill, { width: progressWidth }]}>
                        <LinearGradient
                            colors={[BTK_MID, BTK_BRIGHT, BTK_ICE]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={StyleSheet.absoluteFill}
                        />
                    </Animated.View>
                </View>
                <Text style={styles.versionText}>BTK © 2026</Text>
            </View>
            */}
        </Animated.View>
    );
}

function DotPulse({ delay }: { delay: number }) {
    const scale = useRef(new Animated.Value(0.5)).current;
    const opacity = useRef(new Animated.Value(0.25)).current;

    useEffect(() => {
        Animated.sequence([
            Animated.delay(delay + 1200),
            Animated.loop(
                Animated.sequence([
                    Animated.parallel([
                        Animated.timing(scale, { toValue: 1, duration: 550, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                        Animated.timing(opacity, { toValue: 1, duration: 550, useNativeDriver: true }),
                    ]),
                    Animated.parallel([
                        Animated.timing(scale, { toValue: 0.5, duration: 550, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                        Animated.timing(opacity, { toValue: 0.25, duration: 550, useNativeDriver: true }),
                    ]),
                ])
            ),
        ]).start();
    }, []);

    return <Animated.View style={[styles.dot, { opacity, transform: [{ scale }] }]} />;
}

const CORNER_SIZE = 14;
const CORNER_THICK = 2;

const styles = StyleSheet.create({
    root: { flex: 1, justifyContent: "center", alignItems: "center" },

    circle: { position: "absolute", borderRadius: 9999, borderWidth: 1 },
    c1: {
        width: 440, height: 440,
        backgroundColor: "rgba(16,68,160,0.07)",
        borderColor: "rgba(74,127,212,0.08)",
        top: -110, right: -150,
    },
    c2: {
        width: 320, height: 320,
        backgroundColor: "rgba(10,36,99,0.12)",
        borderColor: "rgba(74,127,212,0.06)",
        bottom: 50, left: -130,
    },
    c3: {
        width: 200, height: 200,
        backgroundColor: "rgba(16,68,160,0.06)",
        borderColor: "rgba(74,127,212,0.07)",
        top: "32%", right: -60,
    },

    grid: { ...StyleSheet.absoluteFillObject, overflow: "hidden" },
    gridLine: {
        position: "absolute", left: 0, right: 0, height: 1,
        backgroundColor: "rgba(74,127,212,0.05)",
    },
    gridLineV: {
        position: "absolute", top: 0, bottom: 0, width: 1,
        backgroundColor: "rgba(74,127,212,0.04)",
    },

    center: { alignItems: "center" },

    glowRing: {
        position: "absolute",
        width: 230, height: 230, borderRadius: 115,
        backgroundColor: BTK_PALE,
        borderWidth: 1.5, borderColor: "rgba(74,127,212,0.25)",
        shadowColor: BTK_ICE,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 44,
    },
    glowRingInner: {
        position: "absolute",
        width: 185, height: 185, borderRadius: 93,
        backgroundColor: "transparent",
        borderWidth: 1, borderColor: "rgba(74,127,212,0.15)",
    },

    logoWrap: {
        width: 164, height: 164, borderRadius: 38,
        backgroundColor: "rgba(255,255,255,0.07)",
        borderWidth: 1.5, borderColor: "rgba(74,127,212,0.2)",
        justifyContent: "center", alignItems: "center",
        overflow: "hidden",
        marginBottom: 26,
        shadowColor: BTK_MID,
        shadowOffset: { width: 0, height: 16 },
        shadowOpacity: 0.5, shadowRadius: 30, elevation: 14,
    },
    logo: { width: 132, height: 132 },
    shimmer: {
        position: "absolute", top: 0, bottom: 0, width: 56,
        backgroundColor: "rgba(74,127,212,0.22)",
        transform: [{ skewX: "-20deg" }],
    },

    // Corner accent brackets
    corner: { position: "absolute", width: CORNER_SIZE, height: CORNER_SIZE },
    cornerTL: { top: 10, left: 10, borderTopWidth: CORNER_THICK, borderLeftWidth: CORNER_THICK, borderColor: "rgba(74,127,212,0.5)", borderTopLeftRadius: 4 },
    cornerTR: { top: 10, right: 10, borderTopWidth: CORNER_THICK, borderRightWidth: CORNER_THICK, borderColor: "rgba(74,127,212,0.5)", borderTopRightRadius: 4 },
    cornerBL: { bottom: 10, left: 10, borderBottomWidth: CORNER_THICK, borderLeftWidth: CORNER_THICK, borderColor: "rgba(74,127,212,0.5)", borderBottomLeftRadius: 4 },
    cornerBR: { bottom: 10, right: 10, borderBottomWidth: CORNER_THICK, borderRightWidth: CORNER_THICK, borderColor: "rgba(74,127,212,0.5)", borderBottomRightRadius: 4 },

    underline: {
        height: 2.5, backgroundColor: BTK_ICE, borderRadius: 2,
        marginBottom: 18,
        shadowColor: BTK_ICE, shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.9, shadowRadius: 8,
    },

    title: {
        fontSize: 18, fontWeight: "800", color: "#FFFFFF",
        letterSpacing: -0.4, textAlign: "center", marginBottom: 8,
    },
    subtitle: {
        fontSize: 11, color: "rgba(255,255,255,0.38)",
        letterSpacing: 1.3, textTransform: "uppercase",
        textAlign: "center", marginBottom: 28,
    },

    dotsRow: { flexDirection: "row", gap: 8, alignItems: "center" },
    dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: BTK_ICE },

    progressSection: {
        position: "absolute", bottom: 52,
        width: width * 0.62,
        alignItems: "center", gap: 12,
    },
    progressTrack: {
        width: "100%", height: 3,
        backgroundColor: "rgba(74,127,212,0.15)",
        borderRadius: 2, overflow: "hidden",
    },
    progressFill: { height: "100%", borderRadius: 2, overflow: "hidden" },
    versionText: { fontSize: 11, color: "rgba(255,255,255,0.22)", letterSpacing: 0.5 },
});