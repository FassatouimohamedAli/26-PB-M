import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

function AnimatedIcon({ name, color, focused }: any) {
    const scale = useRef(new Animated.Value(1)).current;
    const translateY = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const waveAnim = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        if (focused) {
            // Animation en cascade
            Animated.sequence([
                Animated.parallel([
                    Animated.spring(scale, {
                        toValue: 1.3,
                        friction: 2,
                        tension: 150,
                        useNativeDriver: true,
                    }),
                    Animated.spring(translateY, {
                        toValue: -10,
                        friction: 2,
                        tension: 120,
                        useNativeDriver: true,
                    }),
                ]),
                Animated.parallel([
                    Animated.spring(scale, {
                        toValue: 1.1,
                        friction: 3,
                        tension: 100,
                        useNativeDriver: true,
                    }),
                    Animated.spring(translateY, {
                        toValue: -4,
                        friction: 3,
                        tension: 80,
                        useNativeDriver: true,
                    }),
                ]),
            ]).start();

            Animated.timing(opacity, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true,
            }).start();

            // Effet wave
            Animated.loop(
                Animated.sequence([
                    Animated.timing(waveAnim, {
                        toValue: 1,
                        duration: 1000,
                        useNativeDriver: false,
                    }),
                    Animated.timing(waveAnim, {
                        toValue: 0,
                        duration: 1000,
                        useNativeDriver: false,
                    }),
                ])
            ).start();
        } else {
            Animated.parallel([
                Animated.spring(scale, {
                    toValue: 1,
                    friction: 4,
                    tension: 40,
                    useNativeDriver: true,
                }),
                Animated.spring(translateY, {
                    toValue: 0,
                    friction: 4,
                    tension: 40,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: 150,
                    useNativeDriver: true,
                }),
            ]).start();

            waveAnim.stopAnimation();
        }
    }, [focused]);

    return (
        <View style={{ alignItems: "center", justifyContent: "center" }}>
            {/* 🔵 Ligne active (moderne minimal) */}
            <Animated.View
                style={[
                    styles.activeLine,
                    { opacity }
                ]}
            />

            {/* 🔥 Icon animée */}
            <Animated.View
                style={{
                    transform: [{ scale }, { translateY }],
                }}
            >
                <Ionicons name={name} size={22} color={color} />
            </Animated.View>
        </View>
    );
}

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: true,
                tabBarLabelStyle: {     // 👈 Style des labels
                    fontSize: 9,
                    fontWeight: '400',
                    marginBottom: 2,
                },
                tabBarStyle: styles.tabBar,
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: 'Accueil',
                    tabBarIcon: ({ focused }) => (
                        <AnimatedIcon
                            name={focused ? "home" : "home-outline"}
                            color={focused ? "#2563eb" : "#94a3b8"}
                            focused={focused}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="demande"
                options={{
                    title: 'Mes Demandes',
                    tabBarIcon: ({ focused }) => (
                        <AnimatedIcon
                            name={focused ? "list" : "list-outline"}
                            color={focused ? "#2563eb" : "#94a3b8"}
                            focused={focused}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Mon Profile',
                    tabBarIcon: ({ focused }) => (
                        <AnimatedIcon
                            name={focused ? "person" : "person-outline"}
                            color={focused ? "#2563eb" : "#94a3b8"}
                            focused={focused}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        height: 86,
        backgroundColor: "#fff",
        borderTopWidth: 1,
        borderTopColor: "#dde0e3",
        // ❌ PAS de radius
        borderRadius: 25,


    },

    activeLine: {
        position: "absolute",
        top: -8,
        width: 20,
        height: 3,
        borderRadius: 2,
        backgroundColor: "#2563eb",
    },
});