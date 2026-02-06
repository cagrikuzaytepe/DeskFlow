import { create } from 'zustand';
import type { Desk, OfficeMap, Booking } from '../types';

interface DeskFlowState {
    // Map state
    currentMap: OfficeMap | null;
    setCurrentMap: (map: OfficeMap | null) => void;

    // Desks state
    desks: Desk[];
    setDesks: (desks: Desk[]) => void;
    updateDeskStatus: (deskId: string, status: 'Available' | 'Booked') => void;

    // Selected desk state
    selectedDesk: Desk | null; // For single booking
    selectedDesks: Desk[];     // For team booking
    setSelectedDesk: (desk: Desk | null) => void;
    toggleDeskSelection: (desk: Desk) => void;
    clearSelectedDesks: () => void;

    // Booking mode
    bookingMode: 'single' | 'team';
    setBookingMode: (mode: 'single' | 'team') => void;

    // Highlighted desk state (for Find My Friend)
    highlightedDeskId: string | null;
    setHighlightedDeskId: (deskId: string | null) => void;

    // Bookings state
    bookings: Booking[];
    addBooking: (booking: Booking) => void;

    // Loading states
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;

    // SignalR connection state
    isConnected: boolean;
    setIsConnected: (connected: boolean) => void;
}

export const useStore = create<DeskFlowState>((set) => ({
    // Map state
    currentMap: null,
    setCurrentMap: (map) => set({ currentMap: map, desks: map?.desks || [] }),

    // Desks state
    desks: [],
    setDesks: (desks) => set({ desks }),
    updateDeskStatus: (deskId, status) =>
        set((state) => ({
            desks: state.desks.map((desk) =>
                desk.id === deskId ? { ...desk, status } : desk
            ),
            selectedDesk:
                state.selectedDesk?.id === deskId
                    ? { ...state.selectedDesk, status }
                    : state.selectedDesk,
        })),

    // Selected desk state
    selectedDesk: null,
    selectedDesks: [],
    setSelectedDesk: (desk) => set({ selectedDesk: desk }),
    toggleDeskSelection: (desk) =>
        set((state) => {
            const exists = state.selectedDesks.some((d) => d.id === desk.id);
            return {
                selectedDesks: exists
                    ? state.selectedDesks.filter((d) => d.id !== desk.id)
                    : [...state.selectedDesks, desk],
            };
        }),
    clearSelectedDesks: () => set({ selectedDesks: [] }),

    // Booking mode
    bookingMode: 'single',
    setBookingMode: (mode) => set({ bookingMode: mode, selectedDesks: [], selectedDesk: null }),

    // Highlighted desk state (for Find My Friend)
    highlightedDeskId: null,
    setHighlightedDeskId: (deskId) => set({ highlightedDeskId: deskId }),

    // Bookings state
    bookings: [],
    addBooking: (booking) =>
        set((state) => ({ bookings: [...state.bookings, booking] })),

    // Loading states
    isLoading: false,
    setIsLoading: (loading) => set({ isLoading: loading }),

    // SignalR connection state
    isConnected: false,
    setIsConnected: (connected) => set({ isConnected: connected }),
}));
