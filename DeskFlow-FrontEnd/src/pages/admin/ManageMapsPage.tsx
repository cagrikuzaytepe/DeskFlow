import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface Map {
    id: string;
    name: string;
    imageUrl: string;
    desksCount: number;
}

export function ManageMapsPage() {
    const { token } = useAuth();
    const [maps, setMaps] = useState<Map[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newMap, setNewMap] = useState({ name: '', imageUrl: '' });
    const [error, setError] = useState('');

    // For simplicity, we'll store the map ID in localStorage for quick access
    const currentMapId = localStorage.getItem('deskflow_map_id');

    const loadMaps = async () => {
        // Since we don't have a list maps endpoint, we'll show the current configured map
        if (currentMapId) {
            try {
                const response = await fetch(`http://localhost:5125/api/maps/${currentMapId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.ok) {
                    const map = await response.json();
                    setMaps([{
                        id: map.id,
                        name: map.name,
                        imageUrl: map.imageUrl || '',
                        desksCount: map.desks?.length || 0
                    }]);
                }
            } catch (err) {
                console.error('Failed to load map:', err);
            }
        }
        setLoading(false);
    };

    useEffect(() => {
        loadMaps();
    }, [token]);

    const handleAddMap = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const response = await fetch('http://localhost:5125/api/maps', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newMap)
            });

            if (!response.ok) {
                throw new Error('Failed to create map');
            }

            const mapId = await response.json();
            localStorage.setItem('deskflow_map_id', mapId);
            setShowAddModal(false);
            setNewMap({ name: '', imageUrl: '' });
            loadMaps();
        } catch (err: any) {
            setError(err.message || 'Failed to create map');
        }
    };

    const handleSetActive = (mapId: string) => {
        localStorage.setItem('deskflow_map_id', mapId);
        alert('Map set as active! Reload the Office Map page to see it.');
    };

    return (
        <div className="p-8 h-full overflow-y-auto custom-scrollbar">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Manage Office Maps</h2>
                        <p className="text-gray-500">Create and configure office floor plans</p>
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Map
                    </button>
                </div>

                {/* Maps Grid */}
                {loading ? (
                    <div className="text-center py-12">
                        <svg className="animate-spin h-8 w-8 text-indigo-600 mx-auto mb-4" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                    </div>
                ) : maps.length === 0 ? (
                    <div className="bg-gray-50 rounded-2xl p-8 text-center">
                        <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                        </svg>
                        <p className="text-gray-500 mb-4">No office maps created yet</p>
                        <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                            Create Your First Map
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {maps.map(map => (
                            <div key={map.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                                <div className="h-40 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                                    <svg className="w-16 h-16 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                                    </svg>
                                </div>
                                <div className="p-5">
                                    <h3 className="font-semibold text-gray-800 text-lg mb-1">{map.name}</h3>
                                    <p className="text-sm text-gray-500 mb-4">{map.desksCount} desks configured</p>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleSetActive(map.id)}
                                            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${currentMapId === map.id
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                }`}
                                        >
                                            {currentMapId === map.id ? '✓ Active' : 'Set Active'}
                                        </button>
                                        <a
                                            href="/admin/desks"
                                            className="flex-1 py-2 text-sm font-medium text-center bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors"
                                        >
                                            Manage Desks
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Add Map Modal */}
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-black/40" onClick={() => setShowAddModal(false)}></div>
                        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
                            <h3 className="text-xl font-bold text-gray-800 mb-4">Create New Map</h3>
                            <form onSubmit={handleAddMap} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Map Name</label>
                                    <input
                                        type="text"
                                        value={newMap.name}
                                        onChange={e => setNewMap({ ...newMap, name: e.target.value })}
                                        required
                                        placeholder="e.g. Main Office Floor 1"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Image URL (optional)</label>
                                    <input
                                        type="url"
                                        value={newMap.imageUrl}
                                        onChange={e => setNewMap({ ...newMap, imageUrl: e.target.value })}
                                        placeholder="https://..."
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
                                {error && <p className="text-red-600 text-sm">{error}</p>}
                                <div className="flex gap-3 pt-2">
                                    <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                                    <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Create Map</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
