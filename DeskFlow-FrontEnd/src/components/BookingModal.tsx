import { useState, useRef } from 'react';
import { useStore } from '../store/useStore';
import { bookingsApi } from '../services/api';
import type { Desk } from '../types';
import { RecurrenceSelector } from './RecurrenceSelector';

interface BookingModalProps {
    onClose: () => void;
}

export function BookingModal({ onClose }: BookingModalProps) {
    const { selectedDesk, isLoading, setIsLoading, updateDeskStatus } = useStore();
    const [userId, setUserId] = useState('');

    // Store the initial desk state to prevent re-renders from changing the form
    const initialDeskRef = useRef<Desk | null>(selectedDesk);
    const initialDesk = initialDeskRef.current;

    // Default to current time and +2 hours
    const now = new Date();
    const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);

    // Format for datetime-local input (YYYY-MM-DDTHH:mm)
    const formatDateTime = (date: Date) => {
        const pad = (n: number) => n.toString().padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    };

    const [startTime, setStartTime] = useState(formatDateTime(now));
    const [endTime, setEndTime] = useState(formatDateTime(twoHoursLater));

    // Recurring booking state
    const [isRecurring, setIsRecurring] = useState(false);
    const [recurrenceRule, setRecurrenceRule] = useState<string | null>('');

    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    if (!initialDesk) return null;

    // Use the INITIAL status, not the current one (to avoid SignalR updates messing things up)
    const wasBookedInitially = String(initialDesk.status || '').toLowerCase() === 'booked';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (wasBookedInitially) {
            setError('This desk is already booked.');
            return;
        }

        if (!userId.trim()) {
            setError('Please enter your name or ID.');
            return;
        }

        setIsLoading(true);
        setIsLoading(true);
        try {
            if (isRecurring && recurrenceRule) {
                await bookingsApi.createRecurringBooking({
                    deskId: initialDesk.id,
                    userId: userId.trim(),
                    startTime: new Date(startTime).toISOString(),
                    endTime: new Date(endTime).toISOString(),
                    recurrenceRule: recurrenceRule
                });
            } else {
                await bookingsApi.createBooking({
                    deskId: initialDesk.id,
                    userId: userId.trim(),
                    startTime: new Date(startTime).toISOString(),
                    endTime: new Date(endTime).toISOString()
                });
            }

            // Update local state to reflect booking
            updateDeskStatus(initialDesk.id, 'Booked');

            // Show success - this will stay visible even if SignalR updates come in
            setSuccess(true);

            setTimeout(() => {
                onClose();
            }, 2000);
        } catch (err: any) {
            console.error('Booking error:', err);

            const status = err?.response?.status;
            const errorMsg = err?.response?.data?.error || '';

            if (status === 409) {
                if (errorMsg.toLowerCase().includes('not found')) {
                    setError('Desk not found in the system.');
                } else {
                    setError('This time slot is already booked. Please choose a different time.');
                }
            } else if (status === 400) {
                setError('Invalid booking data. Please check your inputs.');
            } else if (err.code === 'ERR_NETWORK') {
                setError('Cannot connect to server. Please check your connection.');
            } else {
                setError('Failed to create booking. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal Content */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden transform transition-all">
                {/* Header */}
                <div className={`px-6 py-4 flex items-center justify-between ${success ? 'bg-emerald-500' : wasBookedInitially ? 'bg-red-500' : 'bg-indigo-600'
                    }`}>
                    <h3 className="text-xl font-bold text-white">
                        {success ? '✓ Booking Confirmed' : wasBookedInitially ? `${initialDesk.name} - Booked` : `Book ${initialDesk.name}`}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-white/80 hover:text-white transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Body - Scrollable */}
                <div className="p-6 overflow-y-auto custom-scrollbar">
                    {wasBookedInitially ? (
                        <div className="text-center py-4">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h4 className="text-xl font-bold text-gray-900 mb-2">Desk Unavailable</h4>
                            <p className="text-gray-600">This desk is currently booked. Please select another desk or check back later.</p>
                            <button
                                onClick={onClose}
                                className="mt-6 px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-xl transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    ) : success ? (
                        <div className="text-center py-8">
                            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h4 className="text-xl font-bold text-gray-900 mb-2">Booking Confirmed!</h4>
                            <p className="text-gray-600">You have successfully booked <strong>{initialDesk.name}</strong>.</p>
                            <p className="text-sm text-gray-400 mt-2">This window will close automatically...</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Your Name / ID</label>
                                <input
                                    type="text"
                                    required
                                    value={userId}
                                    onChange={(e) => setUserId(e.target.value)}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                    placeholder="e.g. John Doe"
                                />
                            </div>

                            {/* Booking Type Toggle */}
                            <div className="flex p-1 bg-gray-100 rounded-lg">
                                <button
                                    type="button"
                                    onClick={() => setIsRecurring(false)}
                                    className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${!isRecurring ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    One-time
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsRecurring(true)}
                                    className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${isRecurring ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    Recurring
                                </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                                    <input
                                        type="datetime-local"
                                        required
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                                    <input
                                        type="datetime-local"
                                        required
                                        value={endTime}
                                        onChange={(e) => setEndTime(e.target.value)}
                                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                    />
                                </div>
                            </div>

                            {isRecurring && (
                                <div className="border-t border-gray-200 pt-4 mt-2">
                                    <RecurrenceSelector
                                        value={recurrenceRule}
                                        onChange={setRecurrenceRule}
                                    />
                                </div>
                            )}

                            {error && (
                                <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100 flex items-start gap-2">
                                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span>{error}</span>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        Processing...
                                    </>
                                ) : (
                                    isRecurring ? 'Create Recurring Series' : 'Confirm Booking'
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
