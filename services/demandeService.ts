import { AnnonceResp } from "./annonceService";
import axiosInstance from "./axiosInstance";

export type Frequence =
    | "MENSUEL"
    | "TRIMESTRIEL"
    | "ANNUEL"
    | "SEMESTRIEL";

export type Demanderesp = {
    id: string;
    idDemande: number;
    dateDemande: string;
    userLib: string;
    annonce: AnnonceResp;

    conventionSignePath: string | null;

    codeClient: string;
    numeroTel: string;
    frequence: Frequence | null;
    duree: number | null;
    jourPrelevement: number | null;
    commentaire: string | null;

    dateDebut: string | null;
    dateFin: string | null;
    franchise: number;
    statut: string;

    dateDecisionAmicale: string | null;
    remarqueRespAmicale: string | null;
};

export type Demandereq = {
    annonceId: number;
    codeClient: string;
    numerotel: string;
    commentaire?: string;
    file?: File | null;
};

export const demandeService = {

    creerDemande: async (data: Demandereq) => {
        const formData = new FormData();

        formData.append("annonce", String(data.annonceId));
        formData.append("codeClient", data.codeClient);
        formData.append("numerotel", data.numerotel);

        if (data.commentaire) {
            formData.append("commentaire", data.commentaire);
        }

        if (data.file) {
            formData.append("file", data.file);
        }

        const res = await axiosInstance.post("/emp/demande", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });

        return res.data;
    },

    getMesDemandes: async (): Promise<Demanderesp[]> => {
        const res = await axiosInstance.get("/emp/demandes");
        return res.data;
    },
    /*    getDemandesAttente: async (): Promise<Demanderesp[]> => {
         const res = await axiosInstance.get("/emp/demandes");
         return res.data;
     },
     */


    annullerDemande: async (idDemande: number) => {

        const res = await axiosInstance.put(`/emp/annulerdemandes/${idDemande}`);
        return res.data;
    },

};
