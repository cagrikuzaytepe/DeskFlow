import { useState, useEffect } from 'react';
import type { MeetingRoom, TimeSlot } from '../types';

const API_URL = 'http://localhost:5125/api';

interface MeetingRoomsPanelProps {
    mapId: string;
}

export function MeetingRoomsPanel({ mapId }: MeetingRoomsPanelProps) {
    const [rooms, setRooms] = useState<MeetingRoom[]>([]);
    const [selectedRoom, setSelectedRoom] = useState<MeetingRoom | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showBookingModal, setShowBookingModal] = useState(false);

    useEffect(() => {
        fetchRooms();
    }, [mapId]);

    const fetchRooms = async () => {
        try {
            const token = localStorage.getItem('deskflow_token');
            const response = await fetch(`${API_URL}/meetingrooms/map/${mapId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setRooms(data);
            }
        } catch (error) {
            console.error('Failed to fetch meeting rooms:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRoomClick = (room: MeetingRoom) => {
        setSelectedRoom(room);
    };

    const handleBookClick = () => {
        if (selectedRoom) {
            setShowBookingModal(true);
        }
    };

    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="animate-pulse">
                    <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
                    <div className="space-y-3">
                        <div className="h-20 bg-gray-100 rounded-xl"></div>
                        <div className="h-20 bg-gray-100 rounded-xl"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (rooms.length === 0) {
        return (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    Meeting Rooms
                </h3>
                <p className="text-gray-400 text-sm text-center py-4">No meeting rooms configured</p>
            </div>
        );
    }

    return (
        <>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    Meeting Rooms
                </h3>

                <div className="space-y-3">
                    {rooms.map((room) => {
                        const isSelected = selectedRoom?.id === room.id;
                        const isAvailable = room.status === 'Available';

                        return (
                            <button
                                key={room.id}
                                onClick={() => handleRoomClick(room)}
                                className={`
                                    w-full p-4 rounded-xl border-2 transition-all duration-200 text-left
                                    ${isSelected
                                        ? 'border-purple-500 bg-purple-50 shadow-md'
                                        : isAvailable
                                            ? 'border-gray-100 bg-white hover:border-purple-300 hover:shadow-sm'
                                            : 'border-amber-100 bg-amber-50/50'
                                    }
                                `}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className={`font-semibold ${isSelected ? 'text-purple-700' : 'text-gray-800'}`}>
                                        {room.name}
                                    </span>
                                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${isAvailable
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-amber-100 text-amber-700'
                                        }`}>
                                        {isAvailable ? 'Available' : 'In Use'}
                                    </span>
                                </div>

                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                    <span className="flex items-center gap-1">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                        {room.capacity} people
                                    </span>
                                    {room.hasProjector && (
                                        <span className="flex items-center gap-1" title="Projector">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                        </span>
                                    )}
                                    {room.hasWhiteboard && (
                                        <span className="flex items-center gap-1" title="Whiteboard">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                        </span>
                                    )}
                                    {room.hasVideoConference && (
                                        <span className="flex items-center gap-1" title="Video Conference">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                            </svg>
                                        </span>
                                    )}
                                </div>

                                {!isAvailable && room.currentBooker && (
                                    <div className="mt-2 pt-2 border-t border-gray-100">
                                        <p className="text-xs text-gray-600 truncate">
                                            <span className="font-medium">{room.currentBooker.meetingTitle}</span>
                                            <span className="text-gray-400"> • {room.currentBooker.fullName}</span>
                                        </p>
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>

                {selectedRoom && selectedRoom.status === 'Available' && (
                    <button
                        onClick={handleBookClick}
                        className="w-full mt-4 py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-medium hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-purple-500/25"
                    >
                        Book {selectedRoom.name}
                    </button>
                )}
            </div>

            {showBookingModal && selectedRoom && (
                <RoomBookingModal
                    room={selectedRoom}
                    onClose={() => setShowBookingModal(false)}
                    onSuccess={() => {
                        setShowBookingModal(false);
                        fetchRooms();
                    }}
                />
            )}
        </>
    );
}

// Booking Modal Component
interface RoomBookingModalProps {
    room: MeetingRoom;
    onClose: () => void;
    onSuccess: () => void;
}

function RoomBookingModal({ room, onClose, onSuccess }: RoomBookingModalProps) {
    const [title, setTitle] = useState('');
    const [attendeeCount, setAttendeeCount] = useState(2);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('10:00');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [schedule, setSchedule] = useState<TimeSlot[]>([]);

    useEffect(() => {
        fetchSchedule();
    }, [date]);

    const fetchSchedule = async () => {
        try {
            const token = localStorage.getItem('deskflow_token');
            const response = await fetch(`${API_URL}/meetingrooms/${room.id}/availability?date=${date}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setSchedule(data);
            }
        } catch (error) {
            console.error('Failed to fetch schedule:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            const token = localStorage.getItem('deskflow_token');
            const startDateTime = new Date(`${date}T${startTime}:00`);
            const endDateTime = new Date(`${date}T${endTime}:00`);

            const response = await fetch(`${API_URL}/meetingrooms/${room.id}/book`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    title,
                    attendeeCount,
                    startTime: startDateTime.toISOString(),
                    endTime: endDateTime.toISOString()
                })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to book room');
            }

            onSuccess();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to book room');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-800">Book {room.name}</h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">Capacity: {room.capacity} people</p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Team Standup"
                            required
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Number of Attendees</label>
                        <input
                            type="number"
                            value={attendeeCount}
                            onChange={(e) => setAttendeeCount(parseInt(e.target.value))}
                            min={1}
                            max={room.capacity}
                            required
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            required
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                            <input
                                type="time"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                required
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                            <input
                                type="time"
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                required
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    {schedule.length > 0 && (
                        <div className="bg-gray-50 rounded-xl p-4">
                            <h4 className="text-sm font-medium text-gray-700 mb-2">Today's Schedule</h4>
                            <div className="space-y-1">
                                {schedule.map((slot, idx) => (
                                    <div key={idx} className="text-xs text-gray-600 flex justify-between">
                                        <span>{new Date(slot.startTime).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} - {new Date(slot.endTime).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
                                        <span className="text-gray-400">{slot.title}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-medium hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Booking...' : 'Confirm Booking'}
                    </button>
                </form>
            </div>
        </div>
    );
}
