// Types for DeskFlow application

export interface OfficeMap {
    id: string;
    name: string;
    imageUrl: string;
    createdAt: string;
    desks: Desk[];
}

export interface Desk {
    id: string;
    mapId: string;
    name: string;
    x: number;
    y: number;
    width: number;
    height: number;
    status: DeskStatus;
    currentBooker?: {
        fullName: string;
        avatarUrl?: string;
    };
}

export type DeskStatus = 'Available' | 'Booked';

export interface Booking {
    id: string;
    deskId: string;
    userId: string;
    startTime: string;
    endTime: string;
}

export interface CreateBookingRequest {
    deskId: string;
    userId: string;
    startTime: string;
    endTime: string;
}

export interface CreateMapRequest {
    name: string;
    imageUrl: string;
}

export interface CreateDeskRequest {
    name: string;
    x: number;
    y: number;
    width: number;
    height: number;
}

// SignalR event payloads
export interface DeskUpdateEvent {
    deskId: string;
    status: DeskStatus;
}

export interface BookingCreatedEvent {
    bookingId: string;
    deskId: string;
    userId: string;
}

// Meeting Rooms
export interface MeetingRoom {
    id: string;
    name: string;
    capacity: number;
    hasProjector: boolean;
    hasWhiteboard: boolean;
    hasVideoConference: boolean;
    x: number;
    y: number;
    width: number;
    height: number;
    status: 'Available' | 'Occupied';
    currentBooker?: {
        fullName: string;
        meetingTitle: string;
    };
}

export interface RoomBooking {
    id: string;
    roomId: string;
    userId: string;
    title: string;
    attendeeCount: number;
    startTime: string;
    endTime: string;
}

export interface TimeSlot {
    startTime: string;
    endTime: string;
    title: string;
    bookedBy: string;
}
