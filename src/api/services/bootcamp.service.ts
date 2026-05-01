import apiClient from "../client";
import { Bootcamp } from "@/types";

export const bootcampService = {
  // Admin endpoints
  getAll: async (): Promise<Bootcamp[]> => {
    const response = await apiClient.get("/admin/bootcamps");
    return response.data.data;
  },

  getById: async (id: string): Promise<Bootcamp> => {
    const response = await apiClient.get(`/admin/bootcamps/${id}`);
    return response.data.data;
  },

  // Non-admin endpoint (for instructors, helpers, students)
  getByIdForUser: async (id: string): Promise<Bootcamp> => {
    const response = await apiClient.get(`/bootcamps/${id}`);
    return response.data.data;
  },

  create: async (data: Partial<Bootcamp>): Promise<Bootcamp> => {
    const response = await apiClient.post("/admin/bootcamps", data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<Bootcamp>): Promise<Bootcamp> => {
    const response = await apiClient.put(`/admin/bootcamps/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/bootcamps/${id}`);
  },

  assignLead: async (id: string, instructorId: string): Promise<Bootcamp> => {
    const response = await apiClient.patch(
      `/admin/bootcamps/${id}/assign-lead`,
      { instructorId },
    );
    return response.data.data;
  },

  deactivate: async (id: string): Promise<Bootcamp> => {
    const response = await apiClient.patch(`/admin/bootcamps/${id}/deactivate`);
    return response.data.data;
  },
  reactivate: async (id: string): Promise<Bootcamp> => {
    const response = await apiClient.patch(`/admin/bootcamps/${id}/reactivate`);
    return response.data.data;
  },
};
