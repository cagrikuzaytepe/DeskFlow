import { useState, useEffect, useRef } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5125';

interface UserSearchResult {
    userId: string;
    fullName: string;
    email: string;
    department: string | null;
    avatarUrl: string | null;
    isCurrentlyBooked: boolean;
    deskId: string | null;
    deskName: string | null;
    deskX: number | null;
    deskY: number | null;
    mapId: string | null;
    mapName: string | null;
    bookingStart: string | null;
    bookingEnd: string | null;
    checkedIn: boolean;
}

interface UserSearchProps {
    onUserSelect?: (user: UserSearchResult) => void;
    onHighlightDesk?: (deskId: string, deskX: number, deskY: number) => void;
}

export function UserSearch({ onUserSelect, onHighlightDesk }: UserSearchProps) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<UserSearchResult[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const inputRef = useRef<HTMLInputElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Debounced search
    useEffect(() => {
        if (query.length < 2) {
            setResults([]);
            setIsOpen(false);
            return;
        }

        const timer = setTimeout(async () => {
            setIsLoading(true);
            try {
                const token = localStorage.getItem('deskflow_token');
                const response = await fetch(
                    `${API_BASE_URL}/api/search/user?query=${encodeURIComponent(query)}`,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                        },
                    }
                );
                if (response.ok) {
                    const data = await response.json();
                    setResults(data);
                    setIsOpen(true);
                    setSelectedIndex(-1);
                }
            } catch (error) {
                console.error('Search failed:', error);
            } finally {
                setIsLoading(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [query]);

    // Close dropdown on outside click
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!isOpen || results.length === 0) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
                break;
            case 'ArrowUp':
                e.preventDefault();
                setSelectedIndex(prev => Math.max(prev - 1, 0));
                break;
            case 'Enter':
                e.preventDefault();
                if (selectedIndex >= 0) {
                    handleSelectUser(results[selectedIndex]);
                }
                break;
            case 'Escape':
                setIsOpen(false);
                break;
        }
    };

    const handleSelectUser = (user: UserSearchResult) => {
        setQuery('');
        setIsOpen(false);
        onUserSelect?.(user);

        // If user has a desk, highlight it
        if (user.deskId && user.deskX !== null && user.deskY !== null) {
            onHighlightDesk?.(user.deskId, user.deskX, user.deskY);
        }
    };

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Search Input */}
            <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2 w-72 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:bg-white transition-all">
                {isLoading ? (
                    <svg className="w-5 h-5 text-gray-400 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                ) : (
                    <svg className="w-5 h-5 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                )}
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => query.length >= 2 && results.length > 0 && setIsOpen(true)}
                    placeholder="Find colleague..."
                    className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder-gray-400"
                />
                {query && (
                    <button
                        onClick={() => { setQuery(''); setResults([]); setIsOpen(false); }}
                        className="text-gray-400 hover:text-gray-600 ml-1"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </div>

            {/* Results Dropdown */}
            {isOpen && results.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-50 max-h-96 overflow-y-auto">
                    {results.map((user, index) => (
                        <div
                            key={user.userId}
                            onClick={() => handleSelectUser(user)}
                            className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${index === selectedIndex
                                ? 'bg-indigo-50'
                                : 'hover:bg-gray-50'
                                } ${index !== results.length - 1 ? 'border-b border-gray-100' : ''}`}
                        >
                            {/* Avatar */}
                            {user.avatarUrl ? (
                                <img
                                    src={user.avatarUrl}
                                    alt={user.fullName}
                                    className="w-10 h-10 rounded-full object-cover"
                                />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold">
                                    {getInitials(user.fullName)}
                                </div>
                            )}

                            {/* User Info */}
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                    {user.fullName}
                                </p>
                                <p className="text-xs text-gray-500 truncate">
                                    {user.department || user.email}
                                </p>
                            </div>

                            {/* Location Status */}
                            {user.isCurrentlyBooked ? (
                                <div className="flex items-center gap-2">
                                    <div className="text-right">
                                        <p className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                                            {user.checkedIn && (
                                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            )}
                                            {user.deskName}
                                        </p>
                                        <p className="text-xs text-gray-400">{user.mapName}</p>
                                    </div>
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                </div>
                            ) : (
                                <span className="text-xs text-gray-400">Not at desk</span>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* No Results */}
            {isOpen && query.length >= 2 && results.length === 0 && !isLoading && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 p-4 z-50">
                    <p className="text-sm text-gray-500 text-center">No colleagues found</p>
                </div>
            )}
        </div>
    );
}
