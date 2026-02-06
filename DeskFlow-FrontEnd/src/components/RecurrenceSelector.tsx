import { useState } from 'react';

interface RecurrenceSelectorProps {
    value: string | null;
    onChange: (recurrenceRule: string | null) => void;
}

type RecurrenceType = 'none' | 'daily' | 'weekly' | 'weekdays' | 'custom';

export function RecurrenceSelector({ value, onChange }: RecurrenceSelectorProps) {
    const [recurrenceType, setRecurrenceType] = useState<RecurrenceType>(() => {
        if (!value) return 'none';
        if (value.includes('FREQ=DAILY')) return 'daily';
        if (value.includes('BYDAY=MO,TU,WE,TH,FR')) return 'weekdays';
        if (value.includes('FREQ=WEEKLY')) return 'weekly';
        return 'custom';
    });
    const [occurrences, setOccurrences] = useState(4);
    const [selectedDays, setSelectedDays] = useState<string[]>(['MO']);

    const days = [
        { label: 'M', value: 'MO' },
        { label: 'T', value: 'TU' },
        { label: 'W', value: 'WE' },
        { label: 'T', value: 'TH' },
        { label: 'F', value: 'FR' },
        { label: 'S', value: 'SA' },
        { label: 'S', value: 'SU' },
    ];

    const handleTypeChange = (type: RecurrenceType) => {
        setRecurrenceType(type);

        switch (type) {
            case 'none':
                onChange(null);
                break;
            case 'daily':
                onChange(`FREQ=DAILY;COUNT=${occurrences}`);
                break;
            case 'weekly':
                onChange(`FREQ=WEEKLY;BYDAY=${selectedDays.join(',')};COUNT=${occurrences}`);
                break;
            case 'weekdays':
                onChange(`FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;COUNT=${occurrences}`);
                break;
            case 'custom':
                onChange(`FREQ=WEEKLY;BYDAY=${selectedDays.join(',')};COUNT=${occurrences}`);
                break;
        }
    };

    const handleOccurrencesChange = (count: number) => {
        setOccurrences(count);
        if (recurrenceType !== 'none') {
            handleTypeChange(recurrenceType);
        }
    };

    const toggleDay = (day: string) => {
        const newDays = selectedDays.includes(day)
            ? selectedDays.filter(d => d !== day)
            : [...selectedDays, day];

        if (newDays.length === 0) return; // Must have at least one day

        setSelectedDays(newDays);
        if (recurrenceType === 'weekly' || recurrenceType === 'custom') {
            onChange(`FREQ=WEEKLY;BYDAY=${newDays.join(',')};COUNT=${occurrences}`);
        }
    };

    return (
        <div className="space-y-4">
            {/* Recurrence Type Selection */}
            <div className="flex flex-wrap gap-2">
                {[
                    { type: 'none' as RecurrenceType, label: 'One-time', icon: '📅' },
                    { type: 'daily' as RecurrenceType, label: 'Daily', icon: '🔄' },
                    { type: 'weekdays' as RecurrenceType, label: 'Weekdays', icon: '💼' },
                    { type: 'weekly' as RecurrenceType, label: 'Weekly', icon: '📆' },
                ].map(({ type, label, icon }) => (
                    <button
                        key={type}
                        type="button"
                        onClick={() => handleTypeChange(type)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${recurrenceType === type
                                ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        <span>{icon}</span>
                        {label}
                    </button>
                ))}
            </div>

            {/* Day Selection (for weekly) */}
            {(recurrenceType === 'weekly' || recurrenceType === 'custom') && (
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Repeat on</label>
                    <div className="flex gap-1">
                        {days.map((day, index) => (
                            <button
                                key={day.value}
                                type="button"
                                onClick={() => toggleDay(day.value)}
                                className={`w-9 h-9 rounded-full text-sm font-medium transition-all ${selectedDays.includes(day.value)
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    } ${index >= 5 ? 'opacity-50' : ''}`}
                            >
                                {day.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Occurrences */}
            {recurrenceType !== 'none' && (
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Number of occurrences</label>
                    <div className="flex items-center gap-3">
                        <input
                            type="range"
                            min="2"
                            max="12"
                            value={occurrences}
                            onChange={(e) => handleOccurrencesChange(parseInt(e.target.value))}
                            className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />
                        <span className="w-12 text-center text-sm font-medium text-gray-900 bg-gray-100 px-2 py-1 rounded">
                            {occurrences}x
                        </span>
                    </div>
                    <p className="text-xs text-gray-500">
                        This will create {occurrences} bookings
                    </p>
                </div>
            )}

            {/* Preview */}
            {recurrenceType !== 'none' && (
                <div className="bg-indigo-50 rounded-lg p-3 border border-indigo-100">
                    <div className="flex items-start gap-2">
                        <svg className="w-4 h-4 text-indigo-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                            <p className="text-sm font-medium text-indigo-900">Recurring Booking</p>
                            <p className="text-xs text-indigo-700 mt-1">
                                {recurrenceType === 'daily' && `Every day for ${occurrences} days`}
                                {recurrenceType === 'weekdays' && `Every weekday for ${occurrences} occurrences`}
                                {(recurrenceType === 'weekly' || recurrenceType === 'custom') &&
                                    `Every ${selectedDays.length === 1
                                        ? days.find(d => d.value === selectedDays[0])?.label
                                        : selectedDays.map(d => days.find(day => day.value === d)?.label).join(', ')
                                    } for ${occurrences} weeks`
                                }
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
