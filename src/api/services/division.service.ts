import apiClient from '../client';

export interface Division {
  _id: string;
  name: string;
  description?: string;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: string;
  updatedAt: string;
  bootcampCount?: number;
  studentCount?: number;
}

export interface DivisionStatistics {
  bootcampCount: number;
  leadInstructorCount: number;
  studentCount: number;
}

export interface CreateDivisionDto {
  name: string;
  description?: string;
}

export interface UpdateDivisionDto {
  name?: string;
  description?: string;
}

const divisionService = {
  // Create a new division (admin only)
  create: async (data: CreateDivisionDto): Promise<Division> => {
    const response = await apiClient.post<{ success: boolean; data: Division; message: string }>(
      '/admin/divisions',
      data
    );
    return response.data.data;
  },

  // Get all divisions (admin only)
  getAll: async (): Promise<Division[]> => {
    const response = await apiClient.get<{ success: boolean; data: Division[]; message: string }>(
      '/admin/divisions'
    );
    return response.data.data;
  },

  // Get all divisions (public - accessible by all authenticated users)
  getAllPublic: async (): Promise<Division[]> => {
    const response = await apiClient.get<{ success: boolean; data: Division[]; message: string }>(
      '/divisions'
    );
    return response.data.data;
  },

  // Get single division by ID
  getById: async (id: string): Promise<Division> => {
    const response = await apiClient.get<{ success: boolean; data: Division; message: string }>(
      `/admin/divisions/${id}`
    );
    return response.data.data;
  },

  // Update division
  update: async (id: string, data: UpdateDivisionDto): Promise<Division> => {
    const response = await apiClient.put<{ success: boolean; data: Division; message: string }>(
      `/admin/divisions/${id}`,
      data
    );
    return response.data.data;
  },

  // Get division statistics
  getStatistics: async (id: string): Promise<DivisionStatistics> => {
    const response = await apiClient.get<{ success: boolean; data: DivisionStatistics; message: string }>(
      `/admin/divisions/${id}/statistics`
    );
    return response.data.data;
  },

  // Delete division
  delete: async (id: string): Promise<Division> => {
    const response = await apiClient.delete<{ success: boolean; data: Division; message: string }>(
      `/admin/divisions/${id}`
    );
    return response.data.data;
  },

  // Reactivate division
  reactivate: async (id: string): Promise<Division> => {
    const response = await apiClient.patch<{ success: boolean; data: Division; message: string }>(
      `/admin/divisions/${id}/reactivate`
    );
    return response.data.data;
  },
};

export default divisionService;
