import apiClient from "../client";
import { Session } from "@/types";

export interface SessionFeedback {
  _id: string;
  session: string;
  student: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  rating: number;
  comment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FeedbackStats {
  total: number;
  averageRating: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export interface SessionFeedbackResponse {
  success: boolean;
  data: {
    feedbacks: SessionFeedback[];
    stats: FeedbackStats;
  };
}

export const sessionService = {
  getAll: async (bootcampId: string) => {
    const response = await apiClient.get<{ sessions: Session[] }>(
      `/bootcamps/${bootcampId}/sessions`,
    );
    return response.data.sessions;
  },

  getById: async (bootcampId: string, sessionId: string) => {
    const response = await apiClient.get<{ session: Session }>(
      `/bootcamps/${bootcampId}/sessions/${sessionId}`,
    );
    return response.data.session;
  },

  create: async (bootcampId: string, data: Partial<Session>) => {

    const response = await apiClient.post<{ session: Session }>(
      `/bootcamps/${bootcampId}/sessions`,
      data,
    );
    console.log(response);

    return response.data.session;
  },

  update: async (
    bootcampId: string,
    sessionId: string,
    data: Partial<Session>,
  ) => {
    const response = await apiClient.patch<{ session: Session }>(
      `/bootcamps/${bootcampId}/sessions/${sessionId}`,
      data,
    );
    return response.data.session;
  },

  delete: async (bootcampId: string, sessionId: string) => {
    await apiClient.delete(`/bootcamps/${bootcampId}/sessions/${sessionId}`);
  },

  cancelSession: async (bootcampId: string, sessionId: string) => {
    const response = await apiClient.patch<{
      message: string;
      session: Session;
    }>(`/bootcamps/${bootcampId}/sessions/${sessionId}/cancel`);
    return response.data.session;
  },

  // Start a session
  startSession: async (bootcampId: string, sessionId: string) => {
    const response = await apiClient.patch<{
      success: boolean;
      message: string;
      data: Session;
    }>(`/bootcamps/${bootcampId}/sessions/${sessionId}/start`);
    return response.data;
  },

  // End a session
  endSession: async (bootcampId: string, sessionId: string) => {
    const response = await apiClient.patch<{
      success: boolean;
      message: string;
      data: {
        session: Session;
        summary: {
          totalStudents: number;
          markedBefore: number;
          markedNow: number;
          absent: number;
          excused: number;
        };
      };
    }>(`/bootcamps/${bootcampId}/sessions/${sessionId}/end`);
    return response.data;
  },

  // Get session feedback (instructor only)
  getSessionFeedback: async (
    bootcampId: string,
    sessionId: string,
  ): Promise<SessionFeedbackResponse> => {
    const response = await apiClient.get<SessionFeedbackResponse>(
      `/instructor/bootcamps/${bootcampId}/sessions/${sessionId}/feedback`,
    );
    return response.data;
  },
};
