import axiosInstance from "./axiosInstance";
import { Demanderesp } from "./demandeService";

export interface EcheancierResp {
    id: number;
    dateEcheance: string;
    statut: "A_VENIR" | "EN_RETARD" | "PAYE";
    paye: boolean;
    datePaiement: string | null;
    demande: Demanderesp;
}


export const getEcheanciersByDemande = async (id: number) => {
    const res = await axiosInstance.get<EcheancierResp[]>(
        `/emp/demandemp/${id}`
    );
    return res.data;
};