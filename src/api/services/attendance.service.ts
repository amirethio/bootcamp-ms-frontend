import apiClient from "../client";

export interface AttendanceRecord {
  studentId: string;
  status: "Present" | "Absent" | "Excused";
  note?: string;
}

export interface AttendanceSheet {
  _id: string;
  session: string;
  student: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  status: "Present" | "Absent" | "Excused";
  note?: string;
  markedAt: string;
  markedBy: string;
}

export interface AttendanceReport {
  bootcamp: string;
  totalSessions: number;
  studentStats: Array<{
    student: {
      _id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
    present: number;
    absent: number;
    excused: number;
    attendanceRate: number;
  }>;
}

export interface SessionAttendanceResponse {
  attendance: AttendanceSheet[];
}

export const attendanceService = {
  // Bulk mark attendance for a session
  bulkMark: async (sessionId: string, records: AttendanceRecord[]) => {
    const response = await apiClient.post(
      `/sessions/${sessionId}/attendance/bulk`,
      {
        records,
        sessionId,
      },
    );
    return response.data;
  },

  // Mark individual student attendance
  markIndividual: async (
    sessionId: string,
    studentId: string,
    status: string,
    note?: string,
  ) => {
    const response = await apiClient.post(
      `/sessions/${sessionId}/attendance/${studentId}`,
      {
        status,
        note,
      },
    );
    return response.data;
  },

  // Get attendance sheet for a session
  getSessionAttendance: async (
    sessionId: string,
  ): Promise<SessionAttendanceResponse> => {
    const response = await apiClient.get(`/sessions/${sessionId}/attendance`);
    return { attendance: response.data.attendance || response.data };
  },

  // Mark absence as excused
  markExcused: async (sessionId: string, studentId: string) => {
    const response = await apiClient.post(
      `/sessions/${sessionId}/attendance/${studentId}/excused`,
    );
    return response.data;
  },

  // Get attendance report for bootcamp
  getBootcampReport: async (bootcampId: string): Promise<AttendanceReport> => {
    const response = await apiClient.get(
      `/bootcamps/${bootcampId}/attendance/report`,
    );
    return response.data.report || response.data;
  },

  // Export attendance report
  exportReport: async (bootcampId: string) => {
    const response = await apiClient.get(
      `/bootcamps/${bootcampId}/attendance/export`,
      {
        responseType: "blob",
      },
    );
    return response.data;
  },

  // Get personal attendance (for students)
  getPersonalAttendance: async (bootcampId: string) => {
    const response = await apiClient.get(
      `/student/bootcamps/${bootcampId}/attendance`,
    );
    return response.data.attendance || response.data;
  },

  // Get personal attendance percentage
  getPersonalStats: async (bootcampId: string) => {
    const response = await apiClient.get(
      `/student/bootcamps/${bootcampId}/attendance/stat`,
    );
    return response.data;
  },

  // Remove/unmark attendance
  removeAttendance: async (sessionId: string, studentId: string) => {
    const response = await apiClient.delete(
      `/sessions/${sessionId}/attendance/${studentId}`,
    );
    return response.data;
  },
};
