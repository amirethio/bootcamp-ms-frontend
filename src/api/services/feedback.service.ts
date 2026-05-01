import apiClient from '../client';

export interface SessionFeedback {
  _id: string;
  session: string;
  student: string;
  rating: number;
  comment?: string;
  topics: string[];
  difficulty: 'Easy' | 'Medium' | 'Hard';
  createdAt: string;
}

export interface FeedbackSummary {
  session: {
    _id: string;
    title: string;
    date: string;
  };
  averageRating: number;
  totalResponses: number;
  difficultyBreakdown: {
    easy: number;
    medium: number;
    hard: number;
  };
  commonTopics: string[];
  feedbacks: SessionFeedback[];
}

export interface FeedbackStats {
  averageRating: number;
  totalFeedbacks: number;
}

export const feedbackService = {
  // Student submits feedback for a session
  submitFeedback: async (sessionId: string, data: {
    rating: number;
    comment?: string;
    topics?: string[];
    difficulty?: 'Easy' | 'Medium' | 'Hard';
  }) => {
    const response = await apiClient.post(`/student/sessions/${sessionId}/feedback`, data);
    return response.data;
  },

  // Get sessions awaiting feedback (student)
  getPendingFeedbackSessions: async () => {
    const response = await apiClient.get('/student/sessions/feedback-pending');
    return response.data.sessions || [];
  },

  // Get own feedback for a session (student)
  getOwnSessionFeedback: async (sessionId: string): Promise<SessionFeedback[]> => {
    const response = await apiClient.get(`/student/sessions/${sessionId}/feedback/my`);
    return response.data.feedbacks || [];
  },

  // Update feedback for a session (student)
  updateFeedback: async (sessionId: string, data: {
    rating?: number;
    comment?: string;
  }) => {
    const response = await apiClient.put(`/student/sessions/${sessionId}/feedback`, data);
    return response.data;
  },

  // Instructor views aggregated feedback for bootcamp
  getBootcampFeedback: async (bootcampId: string): Promise<SessionFeedback[]> => {
    const response = await apiClient.get(`/instructor/bootcamps/${bootcampId}/feedback`);
    return response.data.feedbacks || [];
  },

  // Get feedback for specific session
  getSessionFeedback: async (bootcampId: string, sessionId: string): Promise<SessionFeedback[]> => {
    const response = await apiClient.get(`/instructor/bootcamps/${bootcampId}/sessions/${sessionId}/feedback`);
    return response.data.feedbacks || [];
  },

  // Get feedback statistics for bootcamp
  getFeedbackStats: async (bootcampId: string): Promise<FeedbackStats> => {
    const response = await apiClient.get(`/instructor/bootcamps/${bootcampId}/feedback/stats`);
    return {
      averageRating: response.data.averageRating,
      totalFeedbacks: response.data.totalFeedbacks,
    };
  },

  // Get student's own feedback history
  getMyFeedback: async (bootcampId: string) => {
    const response = await apiClient.get(`/student/bootcamps/${bootcampId}/feedback`);
    return response.data.feedback || response.data;
  },

  requestFeedback: async (bootcampId: string, sessionId: string) => {
    const response = await apiClient.post(`/instructor/bootcamps/${bootcampId}/sessions/${sessionId}/request-feedback`);
    return response.data.count;
  },

};
