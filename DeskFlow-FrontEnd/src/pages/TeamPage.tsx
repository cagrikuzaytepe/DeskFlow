import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { teamApi, type TeamMember } from '../services/api';

export function TeamPage() {
    const { token } = useAuth();
    const [team, setTeam] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadTeam = async () => {
            try {
                const data = await teamApi.getTeamMembers();
                setTeam(data);
            } catch (err) {
                console.error('Failed to load team:', err);
            } finally {
                setLoading(false);
            }
        };

        if (token) loadTeam();
    }, [token]);

    const inOffice = team.filter(m => m.currentDesk);
    const notInOffice = team.filter(m => !m.currentDesk);

    return (
        <div className="p-8 h-full overflow-y-auto custom-scrollbar">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Team Overview</h2>
                    <p className="text-gray-500">See who's in the office today</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                        <p className="text-2xl font-bold text-gray-800">{team.length}</p>
                        <p className="text-sm text-gray-500">Total Members</p>
                    </div>
                    <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                        <p className="text-2xl font-bold text-emerald-700">{inOffice.length}</p>
                        <p className="text-sm text-emerald-600">In Office</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                        <p className="text-2xl font-bold text-gray-600">{notInOffice.length}</p>
                        <p className="text-sm text-gray-500">Away</p>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <svg className="animate-spin h-8 w-8 text-indigo-600 mx-auto mb-4" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                    </div>
                ) : (
                    <>
                        {/* In Office */}
                        {inOffice.length > 0 && (
                            <div className="mb-8">
                                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                    <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                                    In Office ({inOffice.length})
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {inOffice.map(member => (
                                        <div key={member.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center text-white font-bold">
                                                {member.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-gray-800 truncate">{member.fullName}</p>
                                                <p className="text-sm text-emerald-600 truncate">@ {member.currentDesk}</p>
                                            </div>
                                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">{member.role}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Away */}
                        {notInOffice.length > 0 && (
                            <div>
                                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                    <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                                    Away ({notInOffice.length})
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {notInOffice.map(member => (
                                        <div key={member.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3 opacity-75">
                                            <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-white font-bold">
                                                {member.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-gray-800 truncate">{member.fullName}</p>
                                                <p className="text-sm text-gray-500">{member.bookingsCount} bookings</p>
                                            </div>
                                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">{member.role}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
