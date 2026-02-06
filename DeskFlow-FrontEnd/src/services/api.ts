import axios from 'axios';
import type { OfficeMap, CreateMapRequest, CreateDeskRequest, CreateBookingRequest } from '../types';

// Switching to HTTP port 5125 to avoid SSL/Certificate issues in local dev
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5126/api';



const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth header to all requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('deskflow_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Maps API
export const mapsApi = {
    getMapDetails: async (mapId: string): Promise<OfficeMap> => {
        const response = await api.get<OfficeMap>(`/maps/${mapId}`);
        return response.data;
    },

    createMap: async (data: CreateMapRequest): Promise<string> => {
        const response = await api.post<string>('/maps', data);
        return response.data;
    },

    createDesk: async (mapId: string, data: CreateDeskRequest): Promise<string> => {
        const response = await api.post<string>(`/maps/${mapId}/desks`, data);
        return response.data;
    },
};

// Bookings API
export interface BookingDto {
    id: string;
    deskId: string;
    deskName?: string;
    userId: string;
    userName?: string;
    startTime: string;
    endTime: string;
    // Recurring booking fields
    seriesId?: string;
    recurrenceRule?: string;
    // QR Check-in fields
    qrCode?: string;
    checkedIn?: boolean;
    checkInTime?: string;
}

export interface CreateRecurringBookingRequest {
    deskId: string;
    userId: string;
    startTime: string;
    endTime: string;
    recurrenceRule: string;
    maxOccurrences?: number;
}

export const bookingsApi = {
    createBooking: async (data: CreateBookingRequest): Promise<string> => {
        const response = await api.post<string>('/bookings', data);
        return response.data;
    },

    createRecurringBooking: async (data: CreateRecurringBookingRequest): Promise<{ bookings: BookingDto[], seriesId: string }> => {
        const response = await api.post<{ bookings: BookingDto[], seriesId: string }>('/bookings/recurring', data);
        return response.data;
    },

    cancelSeries: async (seriesId: string, futureOnly: boolean = false): Promise<{ cancelledCount: number }> => {
        const response = await api.delete<{ cancelledCount: number }>(`/bookings/series/${seriesId}?futureOnly=${futureOnly}`);
        return response.data;
    },

    getMyBookings: async (): Promise<BookingDto[]> => {
        const response = await api.get<BookingDto[]>('/bookings/my');
        return response.data;
    },

    getAllBookings: async (): Promise<BookingDto[]> => {
        const response = await api.get<BookingDto[]>('/bookings/all');
        return response.data;
    },

    deleteBooking: async (bookingId: string): Promise<void> => {
        await api.delete(`/bookings/${bookingId}`);
    },

    resetAll: async (): Promise<{ bookingsDeleted: number; desksReset: number }> => {
        const response = await api.delete<{ bookingsDeleted: number; desksReset: number }>('/bookings/reset');
        return response.data;
    },
};

// Team API
export interface TeamMember {
    id: string;
    fullName: string;
    email: string;
    role: string;
    currentDesk?: string;
    bookingsCount: number;
}

export interface CreateTeamBookingRequest {
    deskIds: string[];
    startTime: string;
    endTime: string;
    teamMemberIds?: string[];
}

export interface TeamBookingResponse {
    teamBookingId: string;
    deskCount: number;
    startTime: string;
    endTime: string;
    bookings: any[];
}

export const teamApi = {
    getTeamMembers: async (): Promise<TeamMember[]> => {
        const response = await api.get<TeamMember[]>('/team');
        return response.data;
    },

    createBooking: async (data: CreateTeamBookingRequest): Promise<TeamBookingResponse> => {
        const response = await api.post<TeamBookingResponse>('/teambooking', data);
        return response.data;
    },
};

// Check-in API
export interface CheckInResponse {
    bookingId: string;
    deskName: string;
    startTime: string;
    endTime: string;
    checkedIn: boolean;
    checkInTime: string;
}

export const checkInApi = {
    verifyQrCode: async (qrCode: string): Promise<CheckInResponse> => {
        const response = await api.post<CheckInResponse>(`/checkin/verify/${qrCode}`);
        return response.data;
    },
};

// Admin Analytics API
export interface AdminStats {
    totalUsers: number;
    totalBookings: number;
    totalDesks: number;
    activeBookings: number;
    occupancyRate: number;
}

export interface OccupancyTrend {
    date: string;
    bookings: number;
}

export interface PopularDesk {
    deskName: string;
    bookings: number;
}

export const adminApi = {
    getStats: async (): Promise<AdminStats> => {
        const response = await api.get<AdminStats>('/admin/analytics/stats');
        return response.data;
    },

    getOccupancyTrends: async (days: number = 7): Promise<OccupancyTrend[]> => {
        const response = await api.get<OccupancyTrend[]>(`/admin/analytics/occupancy?days=${days}`);
        return response.data;
    },

    getPopularDesks: async (count: number = 5): Promise<PopularDesk[]> => {
        const response = await api.get<PopularDesk[]>(`/admin/analytics/desks?count=${count}`);
        return response.data;
    },
};

export default api;
