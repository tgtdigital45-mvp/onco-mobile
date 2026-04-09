import { api } from "./api";

export interface HemogramLog {
  id: string;
  leukocytes: number | null;
  platelets: number | null;
  hemoglobin: number | null;
  neutrophils: number | null;
  isAlert: boolean;
  loggedAt: string;
}

export const hemogramService = {
  getLogs: async (): Promise<HemogramLog[]> => {
    const { data } = await api.get("/api/hemogram");
    return data.logs;
  },
};
