import { useStore } from '../store/useStore';
import type { Desk } from '../types';
import { useEffect } from 'react';

export function FloorPlanGrid() {
    const {
        desks = [],
        selectedDesk,
        setSelectedDesk,
        bookingMode,
        selectedDesks,
        toggleDeskSelection,
        highlightedDeskId,
        setHighlightedDeskId
    } = useStore();

    // Auto-clear highlight after 5 seconds
    useEffect(() => {
        if (highlightedDeskId) {
            const timer = setTimeout(() => {
                setHighlightedDeskId(null);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [highlightedDeskId, setHighlightedDeskId]);

    // Safety check - ensure desks is always an array
    const safeDesks = Array.isArray(desks) ? desks : [];

    // Helper to check if desk is available (case-insensitive)
    const isDeskAvailable = (desk: Desk): boolean => {
        const status = String(desk.status || '').toLowerCase();
        return status === 'available' || status === '0'; // Handle both string and enum int
    };

    // Group desks dynamically - don't hardcode zones
    const deskChunks: Desk[][] = [];
    for (let i = 0; i < safeDesks.length; i += 4) {
        deskChunks.push(safeDesks.slice(i, i + 4));
    }

    const zoneNames = ['Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E', 'Zone F'];

    const handleDeskClick = (desk: Desk) => {
        if (bookingMode === 'team') {
            toggleDeskSelection(desk);
        } else {
            setSelectedDesk(desk);
        }
    };

    // If no desks, show empty state
    if (safeDesks.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center">
                    <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    <p className="text-lg font-medium">No desks found</p>
                    <p className="text-sm mt-1">Add desks via the API to see them here.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 h-full overflow-y-auto custom-scrollbar">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                {deskChunks.map((chunkDesks, index) => (
                    <div key={`zone-${index}`} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        {/* Zone Header */}
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-semibold text-gray-800">{zoneNames[index] || `Zone ${index + 1}`}</h3>
                            <span className="text-xs font-medium text-gray-400 bg-gray-50 px-2 py-1 rounded-md border border-gray-100">
                                {chunkDesks.length} Desks
                            </span>
                        </div>

                        {/* Desk Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            {chunkDesks.map((desk) => {
                                if (!desk) return null;
                                // Check selection based on mode
                                const isSelected = bookingMode === 'team'
                                    ? selectedDesks.some(d => d.id === desk.id)
                                    : selectedDesk?.id === desk.id;

                                const isAvailable = isDeskAvailable(desk);
                                const isHighlighted = highlightedDeskId === desk.id;

                                return (
                                    <button
                                        key={desk.id}
                                        onClick={() => handleDeskClick(desk)}
                                        className={`
                                            relative h-24 rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center group
                                            ${isHighlighted
                                                ? 'border-yellow-400 bg-yellow-50 shadow-lg ring-4 ring-yellow-300 ring-opacity-50 animate-pulse'
                                                : isSelected
                                                    ? 'border-indigo-500 bg-indigo-50 shadow-md transform -translate-y-1 ring-2 ring-indigo-200'
                                                    : isAvailable
                                                        ? 'border-gray-100 bg-white hover:border-emerald-400 hover:shadow-sm'
                                                        : 'border-red-100 bg-red-50/50'
                                            }
                                        `}
                                    >
                                        {/* Status Dot */}
                                        <div className={`absolute top-3 right-3 w-2 h-2 rounded-full ${isAvailable ? 'bg-emerald-400' : 'bg-red-400'}`} />

                                        {/* Avatar for booked desks */}
                                        {!isAvailable && desk.currentBooker && (
                                            <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full border-2 border-white shadow-md overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600">
                                                {desk.currentBooker.avatarUrl ? (
                                                    <img
                                                        src={`http://localhost:5125${desk.currentBooker.avatarUrl}`}
                                                        alt={desk.currentBooker.fullName}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-white text-sm font-bold">
                                                        {desk.currentBooker.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Desk Name */}
                                        <span className={`text-lg font-bold ${isSelected ? 'text-indigo-700' : 'text-gray-700'}`}>
                                            {desk.name}
                                        </span>

                                        {/* Status Text */}
                                        <span className={`text-xs mt-1 font-medium ${isSelected ? 'text-indigo-500' : 'text-gray-400 group-hover:text-gray-600'}`}>
                                            {isAvailable ? 'Available' : desk.currentBooker?.fullName || 'Booked'}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
