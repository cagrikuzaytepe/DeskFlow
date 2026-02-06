const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5125';

interface CalendarButtonProps {
    bookingId: string;
    variant?: 'primary' | 'secondary' | 'icon';
    label?: string;
}

export function CalendarButton({
    bookingId,
    variant = 'secondary',
    label = 'Add to Calendar'
}: CalendarButtonProps) {
    const handleDownload = async () => {
        try {
            const token = localStorage.getItem('deskflow_token');
            const response = await fetch(
                `${API_BASE_URL}/api/calendar/booking/${bookingId}/ics`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                }
            );

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `booking-${bookingId}.ics`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            }
        } catch (error) {
            console.error('Failed to download calendar file:', error);
        }
    };

    if (variant === 'icon') {
        return (
            <button
                onClick={handleDownload}
                className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                title="Add to Calendar"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            </button>
        );
    }

    const baseClasses = "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors";
    const variantClasses = variant === 'primary'
        ? "bg-indigo-600 text-white hover:bg-indigo-700"
        : "bg-gray-100 text-gray-700 hover:bg-gray-200";

    return (
        <button
            onClick={handleDownload}
            className={`${baseClasses} ${variantClasses}`}
        >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {label}
        </button>
    );
}

interface DownloadAllBookingsButtonProps {
    variant?: 'primary' | 'secondary';
}

export function DownloadAllBookingsButton({ variant = 'secondary' }: DownloadAllBookingsButtonProps) {
    const handleDownload = async () => {
        try {
            const token = localStorage.getItem('deskflow_token');
            const response = await fetch(
                `${API_BASE_URL}/api/calendar/my-bookings/ics`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                }
            );

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'my-bookings.ics';
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            }
        } catch (error) {
            console.error('Failed to download calendar file:', error);
        }
    };

    const baseClasses = "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors";
    const variantClasses = variant === 'primary'
        ? "bg-indigo-600 text-white hover:bg-indigo-700"
        : "bg-gray-100 text-gray-700 hover:bg-gray-200";

    return (
        <button
            onClick={handleDownload}
            className={`${baseClasses} ${variantClasses}`}
        >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export All Bookings
        </button>
    );
}
