import { useState } from 'react';
import { AvatarUpload } from '../components/AvatarUpload';

export function SettingsPage() {
    const [mapId, setMapId] = useState(() => localStorage.getItem('deskflow_map_id') || '');
    const [userId, setUserId] = useState(() => localStorage.getItem('deskflow_user_id') || '');
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        localStorage.setItem('deskflow_map_id', mapId);
        localStorage.setItem('deskflow_user_id', userId);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleClearData = () => {
        if (!window.confirm('This will clear all local settings and reload the page. Continue?')) return;
        localStorage.clear();
        window.location.reload();
    };

    const handleResetBookings = async () => {
        if (!window.confirm('This will delete ALL bookings and reset all desks to Available. This action cannot be undone. Continue?')) return;

        try {
            const response = await fetch('http://localhost:5125/api/Bookings/reset', { method: 'DELETE' });
            if (response.ok) {
                const data = await response.json();
                alert(`Successfully reset: ${data.bookingsDeleted} bookings deleted, ${data.desksReset} desks reset.`);
                window.location.reload();
            } else {
                alert('Failed to reset bookings. Please try again.');
            }
        } catch (err) {
            alert('Error connecting to server. Is the backend running?');
        }
    };

    return (
        <div className="p-8 h-full overflow-y-auto custom-scrollbar">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Settings</h2>
                    <p className="text-gray-500">Configure your DeskFlow preferences</p>
                </div>

                {/* Profile Section */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Profile Photo
                    </h3>
                    <AvatarUpload />
                </div>

                {/* Configuration */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Configuration
                    </h3>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Office Map ID</label>
                            <input
                                type="text"
                                value={mapId}
                                onChange={(e) => setMapId(e.target.value)}
                                placeholder="e.g. 3fa85f64-5717-4562-b3fc-2c963f66afa6"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm"
                            />
                            <p className="text-xs text-gray-400 mt-1">Get this from POST /api/Maps response</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Default User ID</label>
                            <input
                                type="text"
                                value={userId}
                                onChange={(e) => setUserId(e.target.value)}
                                placeholder="e.g. John Doe"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                            <p className="text-xs text-gray-400 mt-1">Used for booking and viewing your reservations</p>
                        </div>

                        <button
                            onClick={handleSave}
                            className={`w-full py-2 px-4 rounded-lg font-medium transition-all ${saved
                                ? 'bg-emerald-500 text-white'
                                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                }`}
                        >
                            {saved ? '✓ Saved!' : 'Save Settings'}
                        </button>
                    </div>
                </div>

                {/* About */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        About DeskFlow
                    </h3>
                    <div className="space-y-2 text-sm text-gray-600">
                        <p><strong>Version:</strong> 1.0.0</p>
                        <p><strong>Backend:</strong> .NET 8 + EF Core + SignalR</p>
                        <p><strong>Frontend:</strong> React + TypeScript + Vite</p>
                        <p><strong>Database:</strong> PostgreSQL</p>
                    </div>
                </div>

                {/* Danger Zone */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border-2 border-red-100">
                    <h3 className="font-semibold text-red-600 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        Danger Zone
                    </h3>
                    <div className="space-y-3">
                        <button
                            onClick={handleClearData}
                            className="w-full py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                        >
                            Clear Local Data
                        </button>
                        <button
                            onClick={handleResetBookings}
                            className="w-full py-2 px-4 bg-red-50 border border-red-200 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm"
                        >
                            Reset All Bookings (Server)
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
