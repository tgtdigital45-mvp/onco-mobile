import { api } from "./api";

export interface SymptomLog {
  id: string;
  symptomName: string;
  intensity: number; // 0-10
  isRedFlag: boolean;
  notes: string | null;
  loggedAt: string;
}

export interface SymptomsTrend {
  [symptomName: string]: {
    dates: string[];
    intensities: number[];
  };
}

export const symptomsService = {
  // Busca os sintomas registados e a tendência
  getSymptoms: async (days: number = 30): Promise<{ logs: SymptomLog[]; trend: SymptomsTrend }> => {
    const { data } = await api.get(`/api/symptoms?days=${days}`);
    return data;
  },

  // Regista um novo sintoma
  logSymptom: async (payload: {
    symptomName: string;
    intensity: number;
    notes?: string;
  }): Promise<{ log: SymptomLog; isRedFlag: boolean; message: string }> => {
    const { data } = await api.post("/api/symptoms", payload);
    return data;
  },

  // Remove um registo de sintoma
  deleteSymptom: async (id: string): Promise<void> => {
    await api.delete(`/api/symptoms/${id}`);
  },
};
