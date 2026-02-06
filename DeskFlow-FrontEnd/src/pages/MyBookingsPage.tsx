import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { bookingsApi, type BookingDto } from '../services/api';
import { CalendarButton, DownloadAllBookingsButton } from '../components/CalendarButton';
import { QRCodeDisplay } from '../components/QRCodeDisplay';

export function MyBookingsPage() {
    const { token } = useAuth();
    const [bookings, setBookings] = useState<BookingDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState<string | null>(null);
    const [expandedBookingId, setExpandedBookingId] = useState<string | null>(null);

    const loadBookings = async () => {
        try {
            const data = await bookingsApi.getMyBookings();
            setBookings(data);
        } catch (err) {
            console.error('Failed to load bookings:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) loadBookings();
    }, [token]);

    const [cancelConfirmation, setCancelConfirmation] = useState<{ id: string, isSeries: boolean } | null>(null);

    const handleCancelClick = (bookingId: string, seriesId?: string) => {
        setCancelConfirmation({ id: bookingId, isSeries: !!seriesId });
    };

    const confirmCancel = async (cancelSeries: boolean) => {
        if (!cancelConfirmation) return;

        const { id, isSeries } = cancelConfirmation;
        setCancellingId(id);
        setCancelConfirmation(null);

        try {
            if (cancelSeries && isSeries) {
                // Find the booking to get the seriesId
                const booking = bookings.find(b => b.id === id);
                if (booking?.seriesId) {
                    await bookingsApi.cancelSeries(booking.seriesId, true); // true = future only (standard behavior usually)
                }
            } else {
                await bookingsApi.deleteBooking(id);
            }
            loadBookings();
        } catch (err) {
            console.error('Failed to cancel booking:', err);
        } finally {
            setCancellingId(null);
        }
    };

    const getStatusBadge = (startTime: string, endTime: string, checkedIn?: boolean) => {
        const now = new Date();
        const start = new Date(startTime);
        const end = new Date(endTime);

        if (end < now) return { label: 'Completed', class: 'bg-gray-100 text-gray-600' };
        if (checkedIn) return { label: 'Checked In', class: 'bg-emerald-100 text-emerald-700' };
        if (start <= now && end > now) return { label: 'Active', class: 'bg-amber-100 text-amber-700' };
        return { label: 'Upcoming', class: 'bg-blue-100 text-blue-700' };
    };

    return (
        <div className="p-8 h-full overflow-y-auto custom-scrollbar relative">
            {/* Cancel Confirmation Modal */}
            {cancelConfirmation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setCancelConfirmation(null)} />
                    <div className="relative bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Cancel Booking?</h3>
                        <p className="text-gray-600 mb-6">Are you sure you want to cancel this reservation?</p>

                        <div className="space-y-3">
                            <button
                                onClick={() => confirmCancel(false)}
                                className="w-full py-2.5 bg-red-50 text-red-700 font-medium rounded-lg hover:bg-red-100 transition-colors"
                            >
                                Cancel This Booking
                            </button>

                            {cancelConfirmation.isSeries && (
                                <button
                                    onClick={() => confirmCancel(true)}
                                    className="w-full py-2.5 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
                                >
                                    Cancel All Future Occurrences
                                </button>
                            )}

                            <button
                                onClick={() => setCancelConfirmation(null)}
                                className="w-full py-2.5 text-gray-500 font-medium hover:text-gray-700"
                            >
                                Keep Booking
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">My Bookings</h2>
                        <p className="text-gray-500">View and manage your desk reservations</p>
                    </div>
                    <DownloadAllBookingsButton />
                </div>

                {/* Stats Overview */}
                <div className="grid grid-cols-4 gap-4 mb-8">
                    {[
                        { label: 'Total', value: bookings.length, color: 'bg-gray-100 text-gray-700' },
                        { label: 'Checked In', value: bookings.filter(b => b.checkedIn).length, color: 'bg-emerald-100 text-emerald-700' },
                        { label: 'Active', value: bookings.filter(b => new Date(b.startTime) <= new Date() && new Date(b.endTime) > new Date() && !b.checkedIn).length, color: 'bg-amber-100 text-amber-700' },
                        { label: 'Upcoming', value: bookings.filter(b => new Date(b.startTime) > new Date()).length, color: 'bg-blue-100 text-blue-700' },
                    ].map(stat => (
                        <div key={stat.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                            <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${stat.color}`}>{stat.label}</span>
                        </div>
                    ))}
                </div>

                {/* Bookings List */}
                {loading ? (
                    <div className="text-center py-12">
                        <svg className="animate-spin h-8 w-8 text-indigo-600 mx-auto mb-4" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        <p className="text-gray-500">Loading bookings...</p>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100">
                        <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="text-gray-500 mb-4">You haven't made any bookings yet</p>
                        <a href="/" className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                            Book a Desk
                        </a>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {bookings.map(booking => {
                            const status = getStatusBadge(booking.startTime, booking.endTime, booking.checkedIn);
                            const canCancel = new Date(booking.endTime) > new Date();
                            const isExpanded = expandedBookingId === booking.id;
                            const isActive = new Date(booking.startTime) <= new Date() && new Date(booking.endTime) > new Date();

                            return (
                                <div key={booking.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                                    {/* Main Booking Row */}
                                    <div
                                        className="p-5 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
                                        onClick={() => setExpandedBookingId(isExpanded ? null : booking.id)}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold">
                                                {booking.deskName?.slice(0, 2) || 'D'}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="font-semibold text-gray-800">{booking.deskName || 'Desk'}</p>
                                                    {booking.seriesId && (
                                                        <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 text-xs rounded font-medium">
                                                            Recurring
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-500">
                                                    {new Date(booking.startTime).toLocaleDateString()} • {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${status.class}`}>{status.label}</span>
                                            <CalendarButton bookingId={booking.id} variant="icon" />
                                            {canCancel && (
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleCancelClick(booking.id, booking.seriesId); }}
                                                    disabled={cancellingId === booking.id}
                                                    className="text-red-600 hover:text-red-700 text-sm font-medium disabled:opacity-50"
                                                >
                                                    {cancellingId === booking.id ? 'Cancelling...' : 'Cancel'}
                                                </button>
                                            )}
                                            <svg
                                                className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </div>
                                    </div>

                                    {/* Expanded Content - QR Code */}
                                    {isExpanded && isActive && (
                                        <div className="px-5 pb-5 pt-2 border-t border-gray-100">
                                            <QRCodeDisplay
                                                bookingId={booking.id}
                                                deskName={booking.deskName || 'Desk'}
                                                startTime={booking.startTime}
                                                endTime={booking.endTime}
                                                qrCode={booking.qrCode}
                                                isCheckedIn={booking.checkedIn}
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

