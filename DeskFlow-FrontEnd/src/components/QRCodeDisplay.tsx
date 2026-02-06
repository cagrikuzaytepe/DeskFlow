import { useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5125';

interface QRCodeDisplayProps {
    bookingId: string;
    deskName: string;
    startTime: string;
    endTime: string;
    qrCode?: string;
    isCheckedIn?: boolean;
    checkInTime?: string;
}

export function QRCodeDisplay({
    bookingId,
    deskName,
    startTime,
    endTime,
    qrCode: initialQrCode,
    isCheckedIn,
    checkInTime
}: QRCodeDisplayProps) {
    const [qrCode, setQrCode] = useState<string | null>(initialQrCode || null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchQrCode = async () => {
        if (qrCode) return;

        setIsLoading(true);
        setError(null);

        try {
            const token = localStorage.getItem('deskflow_token');
            const response = await fetch(
                `${API_BASE_URL}/api/checkin/qr/${bookingId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                }
            );

            if (response.ok) {
                const data = await response.json();
                setQrCode(data.qrCode);
            } else {
                setError('Failed to generate QR code');
            }
        } catch {
            setError('Failed to fetch QR code');
        } finally {
            setIsLoading(false);
        }
    };

    const formatTime = (dateStr: string) => {
        return new Date(dateStr).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-700">Check-in QR Code</h3>
                {isCheckedIn ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        Checked In
                    </span>
                ) : (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                        Pending
                    </span>
                )}
            </div>

            {/* QR Code Area */}
            {qrCode ? (
                <div className="flex flex-col items-center">
                    <div className="w-40 h-40 bg-white rounded-xl shadow-inner flex items-center justify-center border-2 border-dashed border-gray-300 mb-4">
                        <div className="text-center">
                            <p className="text-2xl font-mono font-bold text-gray-800">{qrCode}</p>
                            <p className="text-xs text-gray-500 mt-1">Scan at kiosk</p>
                        </div>
                    </div>

                    <div className="text-center">
                        <p className="text-sm font-medium text-gray-900">{deskName}</p>
                        <p className="text-xs text-gray-500">
                            {formatTime(startTime)} - {formatTime(endTime)}
                        </p>
                    </div>

                    {isCheckedIn && checkInTime && (
                        <p className="text-xs text-emerald-600 mt-2">
                            Checked in at {formatTime(checkInTime)}
                        </p>
                    )}
                </div>
            ) : (
                <div className="flex flex-col items-center py-4">
                    {isLoading ? (
                        <div className="w-40 h-40 flex items-center justify-center">
                            <svg className="w-10 h-10 text-indigo-500 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                        </div>
                    ) : error ? (
                        <div className="text-center">
                            <p className="text-sm text-red-600 mb-2">{error}</p>
                            <button
                                onClick={fetchQrCode}
                                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={fetchQrCode}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                        >
                            Generate QR Code
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
