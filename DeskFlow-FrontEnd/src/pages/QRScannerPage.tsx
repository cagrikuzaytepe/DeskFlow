import { useEffect, useState, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { checkInApi, type CheckInResponse } from '../services/api';

export function QRScannerPage() {
    const [scanResult, setScanResult] = useState<CheckInResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isScanning, setIsScanning] = useState(true);
    const scannerRef = useRef<Html5QrcodeScanner | null>(null);

    useEffect(() => {
        // Initialize scanner only if we haven't already and are in scanning mode
        if (!scannerRef.current && isScanning) {
            const scanner = new Html5QrcodeScanner(
                "reader",
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    aspectRatio: 1.0
                },
                /* verbose= */ false
            );

            scanner.render(onScanSuccess, onScanFailure);
            scannerRef.current = scanner;
        }

        // Cleanup function
        return () => {
            if (scannerRef.current) {
                scannerRef.current.clear().catch(error => {
                    console.error("Failed to clear html5-qrcode scanner. ", error);
                });
                scannerRef.current = null;
            }
        };
    }, [isScanning]);

    const onScanSuccess = async (decodedText: string) => {
        if (!isScanning) return;

        // Pause scanning to prevent multiple API calls
        if (scannerRef.current) {
            scannerRef.current.pause();
        }

        try {
            const result = await checkInApi.verifyQrCode(decodedText);
            setScanResult(result);
            setIsScanning(false);
            setError(null);

            // Allow cleaning up the scanner UI
            if (scannerRef.current) {
                scannerRef.current.clear();
            }
        } catch (err: any) {
            console.error("Check-in failed:", err);

            const msg = err?.response?.data?.error || "Invalid QR Code or Check-in Failed";
            setError(msg);

            // Resume scanning after error (maybe wait a bit)
            setTimeout(() => {
                if (scannerRef.current) {
                    scannerRef.current.resume();
                }
            }, 2000);
        }
    };

    const onScanFailure = (_err: any) => {
        // Handle scan failure, usually better to ignore in UI logs to avoid spam
        // console.warn(`Code scan error = ${_err}`);
    };

    const handleReset = () => {
        setScanResult(null);
        setError(null);
        setIsScanning(true);
        // Effect will re-initialize scanner
    };

    return (
        <div className="p-8 h-full overflow-y-auto custom-scrollbar flex flex-col items-center justify-center">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
                <div className="bg-indigo-600 p-6 text-center">
                    <h2 className="text-2xl font-bold text-white mb-1">QR Check-in</h2>
                    <p className="text-indigo-100 text-sm">Scan your desk QR code to check in</p>
                </div>

                <div className="p-6">
                    {/* Success State */}
                    {scanResult ? (
                        <div className="text-center py-6">
                            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                                <svg className="w-10 h-10 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">Check-in Successful!</h3>
                            <p className="text-gray-600 mb-6">
                                You have successfully checked in to <br />
                                <span className="font-semibold text-indigo-600 text-lg">{scanResult.deskName}</span>
                            </p>
                            <div className="flex justify-center gap-3">
                                <button
                                    onClick={handleReset}
                                    className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
                                >
                                    Scan Another
                                </button>
                                <a
                                    href="/"
                                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors"
                                >
                                    Go to Map
                                </a>
                            </div>
                        </div>
                    ) : (
                        /* Scanner State */
                        <div className="space-y-4">
                            <div id="reader" className="overflow-hidden rounded-xl border-2 border-dashed border-gray-300 bg-gray-50"></div>

                            {error && (
                                <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 flex items-center gap-3 animate-pulse">
                                    <svg className="w-6 h-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="font-medium">{error}</span>
                                </div>
                            )}

                            <div className="text-center text-sm text-gray-500">
                                <p>Position the QR code within the frame.</p>
                                <p className="mt-1">Make sure you have granted camera permissions.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
