import { api } from "./api";

export interface AIAnalysisSummary {
  simplifiedSummary: string;
  alerts: string[];
  doctor?: string;
  metrics?: { label: string; value: string; unit: string }[];
  date?: string; // Data extraída do exame
  title?: string;
  category?: string;
  tags?: string[];
  isHemogram?: boolean;
}

export interface Exam {
  id: string;
  userId: string;
  title: string;
  category: string;
  tags: string[];
  fileKey: string;
  aiSummary: string; // JSON String
  date: string;
}

export interface ExamWithSummary extends Omit<Exam, "aiSummary"> {
  aiSummary: AIAnalysisSummary | null;
}

function safeParseAiSummary(raw: unknown): AIAnalysisSummary | null {
  if (!raw) return null;
  if (typeof raw === 'object') return raw as AIAnalysisSummary;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch (e) {
      console.warn('[examsService] Failed to parse aiSummary JSON:', e);
      return null;
    }
  }
  return null;
}

export const examsService = {
  getExams: async (q?: string): Promise<ExamWithSummary[]> => {
    const url = q ? `/api/exams?q=${encodeURIComponent(q)}` : "/api/exams";
    const { data } = await api.get(url);

    if (!data?.exams || !Array.isArray(data.exams)) {
      console.error("[examsService.getExams] Unexpected response shape:", data);
      return [];
    }

    return data.exams.map((exam: Exam) => ({
      ...exam,
      aiSummary: safeParseAiSummary(exam.aiSummary),
    }));
  },

  getExam: async (id: string): Promise<ExamWithSummary> => {
    const { data } = await api.get(`/api/exams/${id}`);
    return {
      ...data.exam,
      aiSummary: safeParseAiSummary(data.exam?.aiSummary),
    };
  },

  /**
   * Obtém uma URL assinada (temporária) para visualização interna segura
   */
  getExamViewUrl: async (id: string): Promise<string> => {
    const { data } = await api.get(`/api/exams/view/${id}`);
    return data.url;
  },

  /**
   * Gera um link de compartilhamento externo válido por 7 dias
   */
  getExamShareUrl: async (id: string): Promise<string> => {
    const { data } = await api.post(`/api/exams/share/${id}`);
    return data.shareUrl;
  },

  // Novo passo de análise
  analyzeExam: async (files: { uri: string; name: string; type: string }[]): Promise<any> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("file", {
        uri: file.uri,
        name: file.name,
        type: file.type || "application/octet-stream",
      } as any);
    });

    const { data } = await api.post("/api/exams/analyze", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return data;
  },

  // Salvar o exame já confirmado/corrigido pelo usuário
  saveConfirmedExam: async (payload: {
    title: string;
    category: string;
    tags: string[];
    fileKey: string;
    aiSummary: AIAnalysisSummary;
    date: string;
  }): Promise<any> => {
    const { data } = await api.post("/api/exams", payload);
    return data;
  },

  deleteExam: async (id: string): Promise<void> => {
    await api.delete(`/api/exams/${id}`);
  },
};

