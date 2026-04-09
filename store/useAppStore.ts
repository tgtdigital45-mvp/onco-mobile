import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { examsService, ExamWithSummary } from '@/services/examsService';
import { caregiverService } from '@/services/caregiverService';
import { symptomsService, SymptomLog } from '@/services/symptomsService';

/**
 * Global App Store - Auditoria Senior
 * 
 * Implementamos o padrão de Cache-First:
 * 1. O app mostra os dados do cache local IMEDIATAMENTE (sem loader).
 * 2. Faz o fetch em background para atualizar se houver internet.
 * 3. Suporta acesso offline persistindo no AsyncStorage.
 */

interface AppState {
  exams: ExamWithSummary[];
  symptoms: SymptomLog[];
  patientData: any | null;
  lastUpdated: number | null;
  
  // Actions
  setExams: (exams: ExamWithSummary[]) => void;
  setPatientData: (data: any) => void;
  
  // Async Hydration/Fetch
  syncDashData: () => Promise<void>;
  syncExams: (query?: string) => Promise<void>;
  syncSymptoms: () => Promise<void>;
  
  // Reset
  clearCache: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      exams: [],
      symptoms: [],
      patientData: null,
      lastUpdated: null,

      setExams: (exams) => set({ exams, lastUpdated: Date.now() }),
      setPatientData: (patientData) => set({ patientData, lastUpdated: Date.now() }),

      syncDashData: async () => {
        try {
          const data = await caregiverService.getPatientData();
          set({ patientData: data, lastUpdated: Date.now() });
        } catch (error) {
          console.debug("Offline or sync error (Dash)");
        }
      },

      syncExams: async (query = "") => {
        try {
          const data = await examsService.getExams(query);
          set({ exams: data, lastUpdated: Date.now() });
        } catch (error) {
          console.debug("Offline or sync error (Exams)");
        }
      },

      syncSymptoms: async () => {
        try {
          const data = await symptomsService.getSymptoms();
          set({ symptoms: data.logs, lastUpdated: Date.now() });
        } catch (error) {
          console.debug("Offline or sync error (Symptoms)");
        }
      },

      clearCache: () => set({ exams: [], symptoms: [], patientData: null, lastUpdated: null }),
    }),
    {
      name: 'onco-app-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
