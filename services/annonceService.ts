import axiosInstance from "./axiosInstance";

export type AnnonceResp = {
    id: number;
    createdBy: string;
    titre: string;
    description: string;
    categorie: "FORMATION" | "EVENEMENT" | "COMMUNICATION" | "SPORT" | "PARKING";
    conventionRequise: boolean;
    conventionFilePath: string | null;
    conventionType: string | null;
    imagePath: string | null;
    prix: number;
    maxReservations: number;
    dateDebut: string;
    dateFin: string;
    dateCreation: string;
};

export const annonceService = {
    getAll: async (): Promise<AnnonceResp[]> => {
        const response = await axiosInstance.get<AnnonceResp[]>("/emp/annonces");
        return response.data;
    },

    downloadConvention: (id: number): string => {
        return `${axiosInstance.defaults.baseURL}/emp/annonce/convention/download/${id}`;
    },
};