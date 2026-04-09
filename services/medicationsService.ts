import { api } from "./api";

export type MedicationCategory = "ORAL" | "SUPPORT" | "SOS";

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  instructions: string | null;
  isSos: boolean;
  category: MedicationCategory;
  createdAt: string;
  // Esses campos podem vir se incluirmos relacionamentos (ex: logs) no GET
  logs?: Array<{
    id: string;
    takenAt: string;
    status: "TAKEN" | "SKIPPED";
  }>;
}

export const medicationsService = {
  // Lista todos os medicamentos do paciente
  getMedications: async (): Promise<Medication[]> => {
    const { data } = await api.get("/api/medications");
    return data?.medications || data || [];
  },

  // Regista um medicamento como tomado hoje
  takeMedication: async (id: string, status: "TAKEN" | "SKIPPED" = "TAKEN") => {
    const { data } = await api.post(`/api/medications/${id}/take`, { status });
    return data;
  },

  // Adiciona um novo medicamento
  createMedication: async (payload: Partial<Medication>): Promise<Medication> => {
    const { data } = await api.post("/api/medications", payload);
    return data;
  },

  // Atualiza um medicamento
  updateMedication: async (id: string, payload: Partial<Medication>): Promise<Medication> => {
    const { data } = await api.put(`/api/medications/${id}`, payload);
    return data;
  },

  // Remove um medicamento
  deleteMedication: async (id: string): Promise<void> => {
    await api.delete(`/api/medications/${id}`);
  },
};
