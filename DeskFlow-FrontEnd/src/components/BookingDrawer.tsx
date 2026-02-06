
import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { bookingsApi } from '../services/api';

export function BookingDrawer() {
    const { selectedDesk, setSelectedDesk, isLoading, setIsLoading } = useStore();
    const [userId, setUserId] = useState('');

    // Default to current time and +2 hours
    const now = new Date();
    const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);

    const [startTime, setStartTime] = useState(now.toISOString().slice(0, 16));
    const [endTime, setEndTime] = useState(twoHoursLater.toISOString().slice(0, 16));

    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    // Reset state when desk changes
    useEffect(() => {
        setError(null);
        setSuccess(false);
        setUserId('');
    }, [selectedDesk]);

    if (!selectedDesk) return null;

    const handleClose = () => setSelectedDesk(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (selectedDesk.status === 'Booked') {
            setError('Bu masa zaten dolu.');
            return;
        }

        setIsLoading(true);
        try {
            await bookingsApi.createBooking({
                deskId: selectedDesk.id,
                userId: userId,
                startTime: new Date(startTime).toISOString(),
                endTime: new Date(endTime).toISOString()
            });
            setSuccess(true);
            setTimeout(() => {
                handleClose();
            }, 1500);
        } catch (err) {
            setError('Rezervasyon oluşturulamadı. Lütfen tekrar deneyin.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity"
                onClick={handleClose}
            />

            {/* Drawer */}
            <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out animate-slide-in flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Masa Rezervasyonu</h2>
                        <p className="text-sm text-gray-500">Masa {selectedDesk.name}</p>
                    </div>
                    <button
                        onClick={handleClose}
                        className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {selectedDesk.status === 'Booked' ? (
                        <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex gap-4 items-start">
                            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="font-semibold text-red-900">Müsait Değil</h3>
                                <p className="text-sm text-red-700 mt-1">Bu masa şu anda rezerve edilmiş durumda. Lütfen başka bir masa seçin.</p>
                            </div>
                        </div>
                    ) : success ? (
                        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-8 flex flex-col items-center justify-center text-center h-full">
                            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                                <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-emerald-900">Harika!</h3>
                            <p className="text-emerald-700 mt-2">Rezervasyonunuz başarıyla oluşturuldu.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Desk Info Card */}
                            <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm text-gray-500">Seçilen Masa</span>
                                    <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded">Müsait</span>
                                </div>
                                <div className="text-2xl font-bold text-indigo-900">{selectedDesk.name}</div>
                                <div className="text-xs text-indigo-600/70 mt-1">Sessiz Çalışma Alanı • Pencere Kenarı</div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Ad Soyad / ID</label>
                                    <input
                                        type="text"
                                        required
                                        value={userId}
                                        onChange={(e) => setUserId(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                        placeholder="örn. John Doe"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Başlangıç</label>
                                        <input
                                            type="datetime-local"
                                            required
                                            value={startTime}
                                            onChange={(e) => setStartTime(e.target.value)}
                                            className="w-full px-3 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Bitiş</label>
                                        <input
                                            type="datetime-local"
                                            required
                                            value={endTime}
                                            onChange={(e) => setEndTime(e.target.value)}
                                            className="w-full px-3 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                                    {error}
                                </div>
                            )}
                        </form>
                    )}
                </div>

                {/* Footer */}
                {!success && selectedDesk.status === 'Available' && (
                    <div className="p-6 border-t border-gray-100 bg-gray-50/50">
                        <button
                            onClick={handleSubmit}
                            disabled={isLoading}
                            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                        >
                            {isLoading && (
                                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                            )}
                            {isLoading ? 'İşleniyor...' : 'Rezervasyonu Onayla'}
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}
