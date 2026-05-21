import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { useReservation } from "../context/ReservationContext";

export function useReservationForm() {
    const reservation = useReservation();

    // À chaque fois que ReservationScreen reprend le focus
    // (ex: retour depuis DocumentScanner → ScanScreen),
    // on ne fait rien de spécial — le Context a déjà été mis
    // à jour par ScanScreen via setScannedFile.
    // Le hook existe pour centraliser toute logique future.
    useFocusEffect(
        useCallback(() => {
            // Ici on pourrait logger, analytics, etc.
        }, [reservation.file])
    );

    return reservation;
}