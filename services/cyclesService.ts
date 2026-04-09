import { api } from "./api";

export type TreatmentType =
  | "CHEMOTHERAPY"
  | "RADIOTHERAPY"
  | "IMMUNOTHERAPY"
  | "HORMONOTHERAPY"
  | "SURGERY"
  | "TARGETED_THERAPY";

export interface TreatmentCycle {
  id: string;
  userId: string;
  name: string | null;
  type: TreatmentType;
  cycleDuration: number;
  startDate: string;
  endDate: string | null;
  totalSessions: number | null;
  currentSession: number | null;
  nextInfusionDate: string | null;
  nadirDay: number | null;
  notes: string | null;
  createdAt: string;
  // Campos calculados pelo backend
  daysElapsed: number;
  daysRemaining: number | null;
  currentCycleDay: number;
  isNadirPeriod: boolean;
  isActive: boolean;
}

export interface CreateCycleDto {
  name?: string;
  type: TreatmentType;
  cycleDuration: number;
  startDate: string; // ISO string
  endDate?: string;
  totalSessions?: number;
  currentSession?: number;
  nextInfusionDate?: string;
  nadirDay?: number;
  notes?: string;
}

export const TREATMENT_LABELS: Record<TreatmentType, string> = {
  CHEMOTHERAPY: "Quimioterapia",
  RADIOTHERAPY: "Radioterapia",
  IMMUNOTHERAPY: "Imunoterapia",
  HORMONOTHERAPY: "Hormonioterapia",
  SURGERY: "Cirurgia",
  TARGETED_THERAPY: "Terapia-Alvo",
};

export const cyclesService = {
  getCycles: async (): Promise<TreatmentCycle[]> => {
    const { data } = await api.get<{ cycles: TreatmentCycle[] }>("/api/cycles");
    return data.cycles;
  },

  createCycle: async (dto: CreateCycleDto): Promise<TreatmentCycle> => {
    const { data } = await api.post<{ cycle: TreatmentCycle }>("/api/cycles", dto);
    return data.cycle;
  },

  updateCycle: async (id: string, dto: Partial<CreateCycleDto>): Promise<TreatmentCycle> => {
    const { data } = await api.put<{ cycle: TreatmentCycle }>(`/api/cycles/${id}`, dto);
    return data.cycle;
  },

  deleteCycle: async (id: string): Promise<void> => {
    await api.delete(`/api/cycles/${id}`);
  },
};
