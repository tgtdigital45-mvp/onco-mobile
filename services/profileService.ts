import { api } from "./api";

export interface ClinicalProfile {
  id: string;
  userId: string;
  cancerType: string;
  bloodType: string | null;
  tumorDetails: string | null;
  allergies: string | null;
  activityGoal: string | null;
  lymphedemaTracking: boolean;
  hormoneTherapyDrug: string | null;
  psaTrackingEnabled: boolean;
  smokingCessationModule: boolean;
  stomaManagement: boolean;
  uvAlertEnabled: boolean;
  bodyMappingEnabled: boolean;
  updatedAt: string;
}

export interface UpdateProfileDto {
  bloodType?: string;
  tumorDetails?: string;
  allergies?: string;
  activityGoal?: string;
  lymphedemaTracking?: boolean;
  hormoneTherapyDrug?: string;
  psaTrackingEnabled?: boolean;
  smokingCessationModule?: boolean;
  stomaManagement?: boolean;
  uvAlertEnabled?: boolean;
  bodyMappingEnabled?: boolean;
}

export const profileService = {
  getProfile: async (): Promise<ClinicalProfile> => {
    const { data } = await api.get<{ profile: ClinicalProfile }>("/api/profile");
    return data.profile;
  },

  updateProfile: async (dto: UpdateProfileDto): Promise<ClinicalProfile> => {
    const { data } = await api.put<{ profile: ClinicalProfile }>("/api/profile", dto);
    return data.profile;
  },
};
