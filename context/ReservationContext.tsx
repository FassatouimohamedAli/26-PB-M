import { createContext, useCallback, useContext, useState } from "react";
import { File } from "expo-file-system";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
interface ScannedFile {
    uri: string;
    name: string;
    mimeType: "application/pdf";
    fileInstance: File;
}

interface ReservationState {
    // Champs du formulaire
    codeClient:  string;
    numerotel:   string;
    commentaire: string;
    // Fichier (uploadé OU scanné)
    file: ScannedFile | null;
}

interface ReservationContextValue extends ReservationState {
    setCodeClient:  (v: string) => void;
    setNumerotel:   (v: string) => void;
    setCommentaire: (v: string) => void;
    setFile:        (f: ScannedFile | null) => void;
    // Appelé depuis ScanScreen quand le PDF est prêt
    setScannedFile: (uri: string, name: string) => void;
    // Reset complet après soumission
    reset:          () => void;
}

// ─────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────
const ReservationContext = createContext<ReservationContextValue | null>(null);

// ─────────────────────────────────────────────
// Provider — à placer dans _layout.tsx de (emp)
// ─────────────────────────────────────────────
export function ReservationProvider({ children }: { children: React.ReactNode }) {
    const [codeClient,  setCodeClient]  = useState("");
    const [numerotel,   setNumerotel]   = useState("");
    const [commentaire, setCommentaire] = useState("");
    const [file,        setFile]        = useState<ScannedFile | null>(null);

    // Construit le ScannedFile depuis l'URI du PDF généré
    const setScannedFile = useCallback((uri: string, name: string) => {
        setFile({
            uri,
            name,
            mimeType: "application/pdf",
            fileInstance: new File(uri),
        });
    }, []);

    // Remet tout à zéro
    const reset = useCallback(() => {
        setCodeClient("");
        setNumerotel("");
        setCommentaire("");
        setFile(null);
    }, []);

    return (
        <ReservationContext.Provider value={{
            codeClient, setCodeClient,
            numerotel,  setNumerotel,
            commentaire, setCommentaire,
            file,       setFile,
            setScannedFile,
            reset,
        }}>
            {children}
        </ReservationContext.Provider>
    );
}

// ─────────────────────────────────────────────
// Hook utilitaire
// ─────────────────────────────────────────────
export function useReservation() {
    const ctx = useContext(ReservationContext);
    if (!ctx) throw new Error("useReservation must be used inside ReservationProvider");
    return ctx;
}