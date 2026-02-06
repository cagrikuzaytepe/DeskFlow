import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
    collapsed: boolean;
}

export function Sidebar({ collapsed }: SidebarProps) {
    const location = useLocation();
    const { user, isAdmin, logout } = useAuth();

    // Common menu items for all users
    const userMenuItems = [
        { path: "/", icon: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z", label: "Office Map" },
        { path: "/bookings", icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z", label: "My Bookings" },
        { path: "/team", icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z", label: "Team" },
        { path: "/scanner", icon: "M12 4v1m6 11h2m-6 0h-2v4h2v-4zM6 8v4h2V8H6zm0 8h2v2H6v-2zm-2 2h2v4H4v-4zm2-14h2v4H6V4zm4 2v2h2V6h-2zm-2 2h-2v2h2V8zm8-2h-2v2h2V6zm-2 2h2v2h-2V8zm-2 8h-2v4h2v-4zm-4 0H8v4h2v-4zm8 0h-2v4h2v-4z", label: "Scan QR" },
    ];

    // Admin-only menu items
    const adminMenuItems = [
        { path: "/admin", icon: "M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z", label: "Admin Dashboard" },
        { path: "/admin/users", icon: "M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z", label: "Manage Users" },
        { path: "/admin/maps", icon: "M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7", label: "Manage Maps" },
        { path: "/admin/desks", icon: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6z", label: "Manage Desks" },
        { path: "/admin/rooms", icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4", label: "Meeting Rooms" },
    ];

    const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    return (
        <aside className={`bg-gray-900 text-white transition-all duration-300 flex flex-col ${collapsed ? 'w-20' : 'w-64'}`}>
            {/* Logo Area */}
            <div className="h-16 flex items-center justify-center border-b border-gray-800">
                <Link to="/" className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h1" />
                        </svg>
                    </div>
                    {!collapsed && <span className="font-bold text-xl tracking-tight">DeskFlow</span>}
                </Link>
            </div>

            {/* User Menu Items */}
            <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto custom-scrollbar">
                {/* Employee Section */}
                {!collapsed && <p className="px-3 text-xs font-semibold text-gray-500 uppercase mb-2">Workspace</p>}
                {userMenuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${isActive
                                ? 'bg-indigo-600 text-white'
                                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                } ${collapsed ? 'justify-center' : ''}`}
                        >
                            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                            </svg>
                            {!collapsed && <span className="font-medium text-sm">{item.label}</span>}
                        </Link>
                    );
                })}

                {/* Admin Section */}
                {isAdmin && (
                    <>
                        <div className="my-4 border-t border-gray-800"></div>
                        {!collapsed && <p className="px-3 text-xs font-semibold text-gray-500 uppercase mb-2">Administration</p>}
                        {adminMenuItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${isActive
                                        ? 'bg-purple-600 text-white'
                                        : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                        } ${collapsed ? 'justify-center' : ''}`}
                                >
                                    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                                    </svg>
                                    {!collapsed && <span className="font-medium text-sm">{item.label}</span>}
                                </Link>
                            );
                        })}
                    </>
                )}
            </nav>

            {/* User Profile & Logout */}
            <div className="p-4 border-t border-gray-800">
                <div className={`flex items-center gap-3 mb-3 ${collapsed ? 'justify-center' : ''}`}>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                        {user ? getInitials(user.fullName) : '??'}
                    </div>
                    {!collapsed && user && (
                        <div className="overflow-hidden">
                            <p className="text-sm font-medium text-white truncate">{user.fullName}</p>
                            <p className="text-xs text-gray-500 truncate">{user.role}</p>
                        </div>
                    )}
                </div>
                <button
                    onClick={logout}
                    className={`w-full flex items-center gap-2 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition-colors ${collapsed ? 'justify-center' : ''}`}
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    {!collapsed && <span className="text-sm">Logout</span>}
                </button>
            </div>
        </aside>
    );
}
