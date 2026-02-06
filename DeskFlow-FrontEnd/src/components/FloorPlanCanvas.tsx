import { useStore } from '../store/useStore';
import type { Desk } from '../types';

// Colors
const COLORS = {
    available: '#10b981',
    booked: '#f43f5e',
    selected: '#6366f1',
};

interface FloorPlanCanvasProps {
    onDeskSelect?: () => void;
}

export function FloorPlanCanvas({ onDeskSelect }: FloorPlanCanvasProps) {
    const { desks, selectedDesk, setSelectedDesk } = useStore();

    const handleDeskClick = (desk: Desk) => {
        setSelectedDesk(desk);
        onDeskSelect?.();
    };

    const getDeskColor = (desk: Desk) => {
        if (selectedDesk?.id === desk.id) return COLORS.selected;
        return desk.status === 'Available' ? COLORS.available : COLORS.booked;
    };

    // 4 columns x 3 rows grid
    const cols = 4;
    const rows = 3;

    return (
        <div className="w-full">
            {/* Grid Container - centered, responsive */}
            <div
                className="grid gap-4 sm:gap-6 mx-auto"
                style={{
                    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                    maxWidth: '800px'
                }}
            >
                {desks.map((desk) => {
                    const isSelected = selectedDesk?.id === desk.id;
                    const isAvailable = desk.status === 'Available';

                    return (
                        <button
                            key={desk.id}
                            onClick={() => handleDeskClick(desk)}
                            className={`
                                relative aspect-square rounded-2xl transition-all duration-200
                                flex flex-col items-center justify-center p-4
                                ${isSelected
                                    ? 'ring-4 ring-indigo-500 ring-offset-2 scale-105 shadow-lg'
                                    : 'hover:scale-102 hover:shadow-md'
                                }
                            `}
                            style={{
                                backgroundColor: getDeskColor(desk),
                            }}
                        >
                            {/* Desk Name */}
                            <span className="text-white text-2xl sm:text-3xl font-bold">
                                {desk.name}
                            </span>

                            {/* Status Badge */}
                            <span className="mt-2 px-3 py-1 bg-white/20 rounded-full text-white text-xs sm:text-sm font-medium">
                                {isAvailable ? 'Müsait' : 'Dolu'}
                            </span>

                            {/* Click indicator for available desks */}
                            {isAvailable && !isSelected && (
                                <div className="absolute inset-0 rounded-2xl border-2 border-white/0 hover:border-white/30 transition-colors" />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Selected Desk Info */}
            {selectedDesk && (
                <div className="mt-6 text-center animate-fade-in">
                    <p className="text-gray-600">
                        <span className="font-semibold text-gray-900">{selectedDesk.name}</span> masasını seçtiniz
                        {selectedDesk.status === 'Available'
                            ? ' - Rezervasyon yapmak için tıklayın'
                            : ' - Bu masa şu anda dolu'
                        }
                    </p>
                </div>
            )}
        </div>
    );
}
