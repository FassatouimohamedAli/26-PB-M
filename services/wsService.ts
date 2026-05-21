

import { Client } from "@stomp/stompjs";
import Constants from "expo-constants";
import SockJS from "sockjs-client";

let stompClient: Client | null = null;

const getUrlWS = () => {
    const host = Constants.expoConfig?.hostUri?.split(":")[0];
    return host ? `http://${host}:8081` : "http://localhost:8081";
};

const URL = getUrlWS();

export const connectWS = (
    token: string,
    onAnnonce: (data: any) => void,
    onDemande?: (data: any) => void
) => {
    stompClient = new Client({
        webSocketFactory: () => new SockJS(`${URL}/ws`),
        connectHeaders: {
            Authorization: "Bearer " + token,
        },
        onConnect: () => {
            console.log("✅ WS connecté");

            // ── Annonces ──────────────────────────
            stompClient?.subscribe("/topic/annonce", (message) => {
                const event = JSON.parse(message.body);
                console.log("📢 Event annonce reçu :", event);
                onAnnonce({ type: event.type, data: event.data });
            });

            // ── Demandes ───────────────────────────
            if (onDemande) {
                stompClient?.subscribe("/topic/demande", (message) => {
                    const event = JSON.parse(message.body);
                    console.log("📋 Event demande reçu :", event);
                    // Passer l'événement tel quel avec son type original
                    onDemande({ type: event.type, data: event.data });
                });
            }
        },
        onStompError: (frame) => {
            console.error("❌ STOMP error :", frame);
        },
    });

    stompClient.activate();
};

export const disconnectWS = () => {
    stompClient?.deactivate();
};