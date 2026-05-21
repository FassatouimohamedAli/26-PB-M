import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { connectWS, disconnectWS } from "../services/wsService";
import { useAuth } from "./AuthContext";

export interface NotifItem {
    id: string;
    title: string;
    body: string;
    route: string;
    date: Date;
    read: boolean;
    type: "annonce" | "demande";
}

interface NotifContextType {
    notifCount: number;
    resetNotifCount: () => void;
    notifications: NotifItem[];
    markAllRead: () => void;
    markRead: (id: string) => void;
    clearAll: () => void;
    lastAnnonceEvent: { type: string; data: any } | null;
    lastDemandeEvent: { type: string; data: any } | null;
}

const NotifContext = createContext<NotifContextType | null>(null);

export const NotifProvider = ({ children }: { children: ReactNode }) => {
    const { user } = useAuth();
    const router = useRouter();

    const [notifCount, setNotifCount] = useState(0);
    const [notifications, setNotifications] = useState<NotifItem[]>([]);
    const [lastAnnonceEvent, setLastAnnonceEvent] = useState<{ type: string; data: any } | null>(null);
    const [lastDemandeEvent, setLastDemandeEvent] = useState<{ type: string; data: any } | null>(null);

    const addNotif = (title: string, body: string, route: string, type: "annonce" | "demande") => {
        const item: NotifItem = {
            id: Date.now().toString(),
            title, body, route, type,
            date: new Date(),
            read: false,
        };
        setNotifications(prev => [item, ...prev]);
        setNotifCount(c => c + 1);
        scheduleNotif(title, body, route);
    };

    // tap notification système → navigation
    useEffect(() => {
        const sub = Notifications.addNotificationResponseReceivedListener((response) => {
            const route = response.notification.request.content.data?.route as string | undefined;
            if (route) router.push(route as any);
        });
        return () => sub.remove();
    }, []);

    useEffect(() => {
        if (!user) return;

        connectWS(
            user.token,
            (event) => {
                console.log("📢 Event annonce dans contexte:", event);
                setLastAnnonceEvent(event);

                if (event.type === "CREATE") {
                    addNotif("📢 Nouvelle annonce", event.data.titre, "/(tabs)/home", "annonce");
                }
                if (event.type === "UPDATE") {
                    addNotif("📝 Annonce modifiée", event.data.titre, "/(tabs)/home", "annonce");
                }
            },
            (event) => {
                console.log("📋 Event demande dans contexte:", event);
                setLastDemandeEvent(event);

                // Gérer les différents types d'événements
                switch (event.type) {
                    case "REJETEE":
                        if (event.data && event.data.idDemande) {
                            addNotif(
                                "Demande rejetée",
                                "❌ Votre demande a été rejetée.",
                                "/(tabs)/demande",
                                "demande"
                            );
                        }
                        break;

                    case "VALIDEE":
                        if (event.data && event.data.idDemande) {
                            addNotif(
                                "Demande validée",
                                "✅ Votre demande a été validée !",
                                "/(tabs)/demande",
                                "demande"
                            );
                        }
                        break;
                    /*
                                        case "CREATE":
                                            addNotif(
                                                "Nouvelle demande",
                                                `Demande créée pour: ${event.data.annonce?.titre || 'une annonce'}`,
                                                "/(emp)/demande/mes-demandes",
                                                "demande"
                                            );
                                            break;
                    
                                        case "UPDATE":
                                            addNotif(
                                                "Demande mise à jour",
                                                `Statut: ${event.data.statut}`,
                                                "/(emp)/demande/mes-demandes",
                                                "demande"
                                            );
                                            break;
                                    */
                }

            }
        );

        return () => disconnectWS();
    }, [user]);

    const resetNotifCount = () => setNotifCount(0);
    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setNotifCount(0);
    };
    const markRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
        setNotifCount(c => Math.max(0, c - 1));
    };
    const clearAll = () => {
        setNotifications([]);
        setNotifCount(0);
    };

    return (
        <NotifContext.Provider value={{
            notifCount, resetNotifCount,
            notifications, markAllRead, markRead, clearAll,
            lastAnnonceEvent, lastDemandeEvent,
        }}>
            {children}
        </NotifContext.Provider>
    );
};

export const useNotif = () => {
    const ctx = useContext(NotifContext);
    if (!ctx) throw new Error("useNotif doit être dans NotifProvider");
    return ctx;
};

async function scheduleNotif(title: string, body: string, route: string) {
    await Notifications.scheduleNotificationAsync({
        content: { title, body, data: { route } },
        trigger: null,
    });
}