
import { useStore } from '../store/useStore';
import { UserSearch } from './UserSearch';

export function Header() {
    const { isConnected, setHighlightedDeskId, bookingMode, setBookingMode } = useStore();
    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const handleHighlightDesk = (deskId: string) => {
        // Set highlighted desk in global store - FloorPlanGrid will show pulse animation
        setHighlightedDeskId(deskId);
    };

    return (
        <header className="h-16 bg-white border-b border-gray-200 px-8 flex items-center justify-between shadow-sm">
            {/* Left: Page Title / Breadcrumb */}
            <div>
                <h1 className="text-xl font-bold text-gray-800">Main Office Floor</h1>
                <p className="text-xs text-gray-500">{today}</p>
            </div>

            {/* Right: Actions & Status */}
            <div className="flex items-center gap-6">
                {/* User Search */}
                <div className="hidden md:block">
                    <UserSearch onHighlightDesk={handleHighlightDesk} />
                </div>

                {/* Booking Mode Toggle */}
                <div className="flex bg-gray-100 rounded-lg p-1">
                    <button
                        onClick={() => setBookingMode('single')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${bookingMode === 'single'
                            ? 'bg-white text-indigo-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Single
                    </button>
                    <button
                        onClick={() => setBookingMode('team')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${bookingMode === 'team'
                            ? 'bg-white text-indigo-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Team
                    </button>
                </div>

                {/* Connection Status Badge */}
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${isConnected
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}>
                    <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                    {isConnected ? 'System Online' : 'Disconnected'}
                </div>

                {/* Notifications */}
                <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                </button>
            </div>
        </header>
    );
}

