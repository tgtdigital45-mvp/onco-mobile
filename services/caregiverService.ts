import { api } from './api';

export const caregiverService = {
  inviteCaregiver: async (caregiverEmail: string) => {
    try {
      const { data } = await api.post('/api/caregiver/invite', { caregiverEmail });
      return data;
    } catch (error: any) {
      console.error("❌ Invite error details:", error.response?.data);
      throw error;
    }
  },
  getPatientData: async (patientId?: string) => {
    try {
      const url = patientId ? `/api/caregiver/patient-data?patientId=${patientId}` : '/api/caregiver/patient-data';
      const { data } = await api.get(url);
      return data;
    } catch (error: any) {
      if (error.response?.status === 500) {
        console.error("🔥 BACKEND CRASH:", error.response?.data?.details || error.response?.data);
        console.error("📍 STACK:", error.response?.data?.stack);
      }
      throw error;
    }
  }
};
