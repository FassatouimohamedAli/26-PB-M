import * as Notifications from "expo-notifications";

export async function initNotifications() {
    // 🔔 handler global (SDK 54)
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
        }),
    });

    // 🔐 permission
    const { status } = await Notifications.requestPermissionsAsync();

    if (status !== "granted") {
        console.log("❌ Permission notifications refusée");
    }

    return status;
}


export async function sendNotification(title: string, body: string) {
    await Notifications.scheduleNotificationAsync({
        content: {
            title,
            body,
        },
        trigger: null, // immédiat
    });
}