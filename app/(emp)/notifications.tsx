import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppHeader from "../../components/AppHeader";
import { NotifItem, useNotif } from "../../context/NotifContext";

const TYPE_CONFIG = {
    annonce: {
        icon: "megaphone-outline" as const,
        color: "#0A2463",
        bg: "#E8EEFF",
    },
    demande: {
        icon: "document-text-outline" as const,
        color: "#dc2626",
        bg: "#FEE2E2",
    },
};

function timeAgo(date: Date): string {
    const diff = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diff < 60) return "À l'instant";
    if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
    return `Il y a ${Math.floor(diff / 86400)} j`;
}

export default function NotificationsPage() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { notifications, markAllRead, markRead, clearAll } = useNotif();

    const handlePress = (item: NotifItem) => {
        markRead(item.id);
        router.push(item.route as any);
    };

    const renderItem = ({ item }: { item: NotifItem }) => {
        const cfg = TYPE_CONFIG[item.type];
        return (
            <TouchableOpacity
                style={[styles.notifItem, !item.read && styles.notifUnread]}
                onPress={() => handlePress(item)}
                activeOpacity={0.75}
            >
                <View style={[styles.notifIcon, { backgroundColor: cfg.bg }]}>
                    <Ionicons name={cfg.icon} size={20} color={cfg.color} />
                </View>

                <View style={styles.notifText}>
                    <Text style={styles.notifTitle}>{item.title}</Text>
                    <Text style={styles.notifBody} numberOfLines={2}>{item.body}</Text>
                    <Text style={styles.notifTime}>{timeAgo(item.date)}</Text>
                </View>

                {!item.read && <View style={styles.unreadDot} />}
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>

            <AppHeader
                title="Notifications"
                showBack
                onBack={() => router.back()}
                actions={
                    notifications.length > 0
                        ? [
                            { icon: "checkmark-done-outline", onPress: markAllRead },
                            { icon: "trash-outline", onPress: clearAll },
                        ]
                        : []
                }
            />

            {notifications.length === 0 ? (
                <View style={styles.empty}>
                    <View style={styles.emptyCircle}>
                        <Ionicons name="notifications-off-outline" size={36} color="#9CA3AF" />
                    </View>
                    <Text style={styles.emptyTitle}>Aucune notification</Text>
                    <Text style={styles.emptyDesc}>
                        Les nouvelles notifications apparaîtront ici.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={notifications}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={[
                        styles.list,
                        { paddingBottom: insets.bottom + 20 }
                    ]}
                    showsVerticalScrollIndicator={false}
                    ItemSeparatorComponent={() => <View style={styles.separator} />}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F0F4FF" },

    list: { paddingTop: 8 },
    separator: {
        height: 1,
        backgroundColor: "#E5E7EB",
        marginHorizontal: 16,
    },

    notifItem: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        padding: 16,
        backgroundColor: "#fff",
    },
    notifUnread: { backgroundColor: "#F0F4FF" },

    notifIcon: {
        width: 44, height: 44, borderRadius: 22,
        alignItems: "center", justifyContent: "center",
        flexShrink: 0,
    },
    notifText: { flex: 1, gap: 3 },
    notifTitle: { fontSize: 14, fontWeight: "700", color: "#111827" },
    notifBody: { fontSize: 13, color: "#6B7280", lineHeight: 18 },
    notifTime: { fontSize: 11, color: "#9CA3AF", marginTop: 2 },

    unreadDot: {
        width: 8, height: 8, borderRadius: 4,
        backgroundColor: "#0A2463",
        marginTop: 4, flexShrink: 0,
    },

    empty: {
        flex: 1, alignItems: "center",
        justifyContent: "center", gap: 12,
    },
    emptyCircle: {
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: "#E5E7EB",
        alignItems: "center", justifyContent: "center",
    },
    emptyTitle: { fontSize: 16, fontWeight: "700", color: "#374151" },
    emptyDesc: {
        fontSize: 13, color: "#9CA3AF",
        textAlign: "center", maxWidth: 220,
    },
});