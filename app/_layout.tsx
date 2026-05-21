import { NotifProvider } from "@/context/NotifContext";
import { initNotifications } from "@/services/notificationService";
import { useFonts } from "expo-font";
import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { Text, TextInput } from "react-native";
import { AuthProvider } from "../context/AuthContext";

const originalTextRender = (Text as any).render;
(Text as any).render = function (...args: any[]) {
  const origin = originalTextRender.call(this, ...args);
  return {
    ...origin,
    props: {
      ...origin.props,
      style: [{ fontFamily: "DMSans-Regular" }, origin.props.style],
    },
  };
};

const originalTextInputRender = (TextInput as any).render;
(TextInput as any).render = function (...args: any[]) {
  const origin = originalTextInputRender.call(this, ...args);
  return {
    ...origin,
    props: {
      ...origin.props,
      style: [{ fontFamily: "DMSans-Regular" }, origin.props.style],
    },
  };
};

export default function RootLayout() {
  const [loaded] = useFonts({
    "DMSans-Regular": require("../assets/fonts/DMSans-Regular.ttf"),
    "DMSans-Bold": require("../assets/fonts/DMSans-Bold.ttf"),
  });

  useEffect(() => {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    Notifications.requestPermissionsAsync().then(({ status }) => {
      console.log(status === "granted" ? "✅ Notifs OK" : "❌ Notifs refusées");
    });
  }, []);

  useEffect(() => {
    try {
      initNotifications();
    } catch (e) {
      console.error("initNotifications failed:", e);
    }
  }, []);

  // ✅ AuthProvider mounts IMMEDIATELY, Stack waits for fonts
  return (
    
    <AuthProvider>
      <NotifProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </NotifProvider>
    </AuthProvider>
  );
}