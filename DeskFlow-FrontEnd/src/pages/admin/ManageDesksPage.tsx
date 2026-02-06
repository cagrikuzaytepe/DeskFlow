import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface Desk {
    id: string;
    name: string;
    x: number;
    y: number;
    width: number;
    height: number;
    status: string;
}

export function ManageDesksPage() {
    const { token } = useAuth();
    const [desks, setDesks] = useState<Desk[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newDesk, setNewDesk] = useState({ name: '', x: 0, y: 0, width: 100, height: 80 });
    const [error, setError] = useState('');

    const mapId = localStorage.getItem('deskflow_map_id');

    const loadDesks = async () => {
        if (!mapId) {
            setLoading(false);
            return;
        }
        try {
            const response = await fetch(`http://localhost:5125/api/maps/${mapId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const map = await response.json();
                setDesks(map.desks || []);
            }
        } catch (err) {
            console.error('Failed to load desks:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDesks();
    }, [token, mapId]);

    const handleAddDesk = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!mapId) {
            setError('No map selected. Go to Manage Maps first.');
            return;
        }
        try {
            const response = await fetch(`http://localhost:5125/api/maps/${mapId}/desks`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newDesk)
            });

            if (!response.ok) {
                throw new Error('Failed to create desk');
            }

            setShowAddModal(false);
            setNewDesk({ name: '', x: 0, y: 0, width: 100, height: 80 });
            loadDesks();
        } catch (err: any) {
            setError(err.message || 'Failed to create desk');
        }
    };

    const getStatusColor = (status: string) => {
        const s = status.toLowerCase();
        if (s === 'available' || s === '0') return 'bg-emerald-100 text-emerald-700';
        if (s === 'booked' || s === '1') return 'bg-red-100 text-red-700';
        return 'bg-gray-100 text-gray-700';
    };

    const getStatusLabel = (status: string) => {
        const s = status.toLowerCase();
        if (s === 'available' || s === '0') return 'Available';
        if (s === 'booked' || s === '1') return 'Booked';
        return status;
    };

    return (
        <div className="p-8 h-full overflow-y-auto custom-scrollbar">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Manage Desks</h2>
                        <p className="text-gray-500">Add and configure desks for your office map</p>
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Desk
                    </button>
                </div>

                {!mapId ? (
                    <div className="bg-amber-50 rounded-2xl p-8 text-center border border-amber-100">
                        <svg className="w-16 h-16 text-amber-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <p className="text-amber-800 font-medium mb-2">No Map Selected</p>
                        <p className="text-amber-600 text-sm mb-4">Please create or select a map first.</p>
                        <a href="/admin/maps" className="inline-block px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">
                            Go to Manage Maps
                        </a>
                    </div>
                ) : loading ? (
                    <div className="text-center py-12">
                        <svg className="animate-spin h-8 w-8 text-indigo-600 mx-auto mb-4" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                    </div>
                ) : desks.length === 0 ? (
                    <div className="bg-gray-50 rounded-2xl p-8 text-center">
                        <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" />
                        </svg>
                        <p className="text-gray-500 mb-4">No desks configured for this map</p>
                        <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                            Add Your First Desk
                        </button>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Desk</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Position</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Size</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {desks.map(desk => (
                                    <tr key={desk.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                                                    {desk.name.slice(0, 2)}
                                                </div>
                                                <span className="font-medium text-gray-800">{desk.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-mono text-sm">
                                            X: {desk.x}, Y: {desk.y}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-mono text-sm">
                                            {desk.width} × {desk.height}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(desk.status)}`}>
                                                {getStatusLabel(desk.status)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Add Desk Modal */}
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-black/40" onClick={() => setShowAddModal(false)}></div>
                        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
                            <h3 className="text-xl font-bold text-gray-800 mb-4">Add New Desk</h3>
                            <form onSubmit={handleAddDesk} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Desk Name</label>
                                    <input
                                        type="text"
                                        value={newDesk.name}
                                        onChange={e => setNewDesk({ ...newDesk, name: e.target.value })}
                                        required
                                        placeholder="e.g. Desk A1"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">X Position</label>
                                        <input
                                            type="number"
                                            value={newDesk.x}
                                            onChange={e => setNewDesk({ ...newDesk, x: Number(e.target.value) })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Y Position</label>
                                        <input
                                            type="number"
                                            value={newDesk.y}
                                            onChange={e => setNewDesk({ ...newDesk, y: Number(e.target.value) })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Width</label>
                                        <input
                                            type="number"
                                            value={newDesk.width}
                                            onChange={e => setNewDesk({ ...newDesk, width: Number(e.target.value) })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Height</label>
                                        <input
                                            type="number"
                                            value={newDesk.height}
                                            onChange={e => setNewDesk({ ...newDesk, height: Number(e.target.value) })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        />
                                    </div>
                                </div>
                                {error && <p className="text-red-600 text-sm">{error}</p>}
                                <div className="flex gap-3 pt-2">
                                    <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                                    <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Create Desk</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
