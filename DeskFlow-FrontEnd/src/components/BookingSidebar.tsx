import { useState } from 'react';
import { useStore } from '../store/useStore';
import { bookingsApi } from '../services/api';

interface BookingSidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

export function BookingSidebar({ isOpen = true, onClose }: BookingSidebarProps) {
    const { selectedDesk, setSelectedDesk, isLoading, setIsLoading } = useStore();
    const [userId, setUserId] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleBooking = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        if (!selectedDesk) return;

        if (selectedDesk.status === 'Booked') {
            setError('Bu masa zaten rezerve edilmiş.');
            return;
        }

        if (!userId.trim()) {
            setError('Lütfen kullanıcı ID\'nizi girin.');
            return;
        }

        if (!startTime || !endTime) {
            setError('Lütfen başlangıç ve bitiş zamanlarını seçin.');
            return;
        }

        setIsLoading(true);

        try {
            await bookingsApi.createBooking({
                deskId: selectedDesk.id,
                userId: userId.trim(),
                startTime: new Date(startTime).toISOString(),
                endTime: new Date(endTime).toISOString(),
            });

            setSuccess(true);
            setUserId('');
            setStartTime('');
            setEndTime('');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Rezervasyon oluşturulamadı.');
        } finally {
            setIsLoading(false);
        }
    };

    const closeSidebar = () => {
        setSelectedDesk(null);
        setError(null);
        setSuccess(false);
        onClose?.();
    };

    return (
        <aside className={`
            w-full lg:w-96 bg-slate-900/95 backdrop-blur-xl border-l border-slate-700/50
            flex flex-col h-full transition-all duration-300
            ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}>
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-700/50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white">Rezervasyon</h2>
                        <p className="text-xs text-slate-400">Masa seçin ve rezerve edin</p>
                    </div>
                </div>
                <button
                    onClick={closeSidebar}
                    className="p-2 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors lg:hidden"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
                {!selectedDesk ? (
                    <div className="flex flex-col items-center justify-center h-full text-center py-12">
                        <div className="w-20 h-20 rounded-2xl bg-slate-800 flex items-center justify-center mb-6 animate-float">
                            <svg className="w-10 h-10 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">Masa Seçin</h3>
                        <p className="text-slate-400 text-sm max-w-[200px]">
                            Rezervasyon yapmak için sol taraftaki haritadan bir masa seçin
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6 animate-fade-in">
                        {/* Selected Desk Card */}
                        <div className="card p-5">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${selectedDesk.status === 'Available' ? 'gradient-success' : 'gradient-danger'
                                        }`}>
                                        <span className="text-xl font-bold text-white">{selectedDesk.name}</span>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-white">Masa {selectedDesk.name}</h3>
                                        <div className={`badge ${selectedDesk.status === 'Available' ? 'badge-success' : 'badge-danger'} mt-1`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${selectedDesk.status === 'Available' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                                            {selectedDesk.status === 'Available' ? 'Müsait' : 'Dolu'}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedDesk(null)}
                                    className="p-1.5 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div className="bg-slate-800/50 rounded-lg p-3">
                                    <span className="text-slate-400 text-xs">Konum</span>
                                    <p className="text-white font-medium">X: {Math.round(selectedDesk.x)}, Y: {Math.round(selectedDesk.y)}</p>
                                </div>
                                <div className="bg-slate-800/50 rounded-lg p-3">
                                    <span className="text-slate-400 text-xs">Boyut</span>
                                    <p className="text-white font-medium">{Math.round(selectedDesk.width)} × {Math.round(selectedDesk.height)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Booking Form */}
                        {selectedDesk.status === 'Available' ? (
                            <form onSubmit={handleBooking} className="space-y-4">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                                        <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                        </svg>
                                    </div>
                                    <h4 className="font-semibold text-white">Yeni Rezervasyon</h4>
                                </div>

                                <div>
                                    <label className="block text-sm text-slate-300 mb-2 font-medium">Kullanıcı ID</label>
                                    <input
                                        type="text"
                                        value={userId}
                                        onChange={(e) => setUserId(e.target.value)}
                                        placeholder="örn: user123"
                                        className="input"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-slate-300 mb-2 font-medium">Başlangıç</label>
                                    <input
                                        type="datetime-local"
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                        className="input"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-slate-300 mb-2 font-medium">Bitiş</label>
                                    <input
                                        type="datetime-local"
                                        value={endTime}
                                        onChange={(e) => setEndTime(e.target.value)}
                                        className="input"
                                    />
                                </div>

                                {error && (
                                    <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3">
                                        <svg className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <p className="text-rose-300 text-sm">{error}</p>
                                    </div>
                                )}

                                {success && (
                                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3">
                                        <svg className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <p className="text-emerald-300 text-sm">Rezervasyon başarıyla oluşturuldu!</p>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="btn btn-primary w-full mt-2"
                                >
                                    {isLoading ? (
                                        <>
                                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            İşleniyor...
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            Rezerve Et
                                        </>
                                    )}
                                </button>
                            </form>
                        ) : (
                            <div className="card p-5 border-rose-500/30 bg-rose-500/5">
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center flex-shrink-0">
                                        <svg className="w-5 h-5 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-rose-300 mb-1">Masa Müsait Değil</h4>
                                        <p className="text-slate-400 text-sm">
                                            Bu masa şu anda rezerve edilmiş. Lütfen başka bir masa seçin.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Footer legend */}
            <div className="p-4 border-t border-slate-700/50">
                <div className="flex items-center justify-center gap-6 text-xs">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-emerald-500" />
                        <span className="text-slate-400">Müsait</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-rose-500" />
                        <span className="text-slate-400">Dolu</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-indigo-500" />
                        <span className="text-slate-400">Seçili</span>
                    </div>
                </div>
            </div>
        </aside>
    );
}
