import { useState } from 'react';
import { useStore } from '../store/useStore';
import { teamApi } from '../services/api';

interface TeamBookingModalProps {
    onClose: () => void;
}

export function TeamBookingModal({ onClose }: TeamBookingModalProps) {
    const { selectedDesks, clearSelectedDesks, setIsLoading, isLoading, setBookingMode } = useStore();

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
    const [error, setError] = useState<string | null>(null);
    const [conflicts, setConflicts] = useState<string[]>([]);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setConflicts([]);
        setIsLoading(true);

        try {
            await teamApi.createBooking({
                deskIds: selectedDesks.map(d => d.id),
                startTime: new Date(startTime).toISOString(),
                endTime: new Date(endTime).toISOString()
            });

            setSuccess(true);
            setTimeout(() => {
                clearSelectedDesks();
                setBookingMode('single'); // Switch back to single mode after success
                onClose();
            }, 2000);
        } catch (err: any) {
            console.error('Team booking error:', err);

            const status = err?.response?.status;
            const data = err?.response?.data;

            if (status === 409 && data?.conflictingDesks) {
                setError('Some desks are not available for this time slot.');
                setConflicts(data.conflictingDesks);
            } else if (data?.error) {
                setError(data.error);
            } else {
                setError('Failed to create team booking. Please try again.');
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
                <div className={`px-6 py-4 flex items-center justify-between ${success ? 'bg-emerald-500' : 'bg-indigo-600'}`}>
                    <h3 className="text-xl font-bold text-white">
                        {success ? '✓ Team Booking Confirmed' : `Book ${selectedDesks.length} Desks`}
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
                    {success ? (
                        <div className="text-center py-8">
                            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h4 className="text-xl font-bold text-gray-900 mb-2">Booking Successful!</h4>
                            <p className="text-gray-600">{selectedDesks.length} desks have been reserved for your team.</p>
                            <p className="text-sm text-gray-400 mt-2">Closing dialog...</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Selected Desks List */}
                            <div className="bg-gray-50 rounded-lg p-3 max-h-32 overflow-y-auto">
                                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Selected Desks</p>
                                <div className="flex flex-wrap gap-2">
                                    {selectedDesks.map(desk => (
                                        <span key={desk.id} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                            {desk.name}
                                        </span>
                                    ))}
                                </div>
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

                            {error && (
                                <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100 flex flex-col gap-1">
                                    <div className="flex items-center gap-2 font-medium">
                                        <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4mm0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span>{error}</span>
                                    </div>
                                    {conflicts.length > 0 && (
                                        <div className="ml-7 text-xs">
                                            Conflicts: {conflicts.join(', ')}
                                        </div>
                                    )}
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
                                    'Confirm Team Booking'
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
