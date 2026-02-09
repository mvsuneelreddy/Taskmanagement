import { useAuth } from '../../context/AuthContext';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    Calendar,
    Layers,
    LogOut,
    Settings,
    CheckCircle
} from 'lucide-react';
import clsx from 'clsx';

export default function Sidebar() {
    const { user, logout } = useAuth();
    const isAdmin = user?.role === 'admin';

    const links = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, adminOnly: true },
        { name: 'Directory', path: '/directory', icon: Users, adminOnly: true },
        { name: 'Leave Admin', path: '/admin/leaves', icon: Settings, adminOnly: true },
        { name: 'Team Timesheets', path: '/admin/timesheets', icon: Calendar, adminOnly: true },
        { name: 'Sprints', path: '/sprints', icon: Layers, adminOnly: false },
        { name: 'My Timesheets', path: '/timesheets', icon: Calendar, adminOnly: false },
        { name: 'Time Off', path: '/leaves', icon: CheckCircle, adminOnly: false },
    ];

    return (
        <div className="w-64 bg-white border-r border-gray-100 flex flex-col h-screen fixed left-0 top-0 z-10">
            <div className="p-6">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">N</div>
                    <span className="font-bold text-xl text-secondary-900">Nexus</span>
                </div>

                <nav className="space-y-1">
                    {links.filter(l => !l.adminOnly || isAdmin).map((link) => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            className={({ isActive }) => clsx(
                                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                                isActive
                                    ? "bg-primary-50 text-primary-600 font-medium"
                                    : "text-secondary-500 hover:bg-gray-50 hover:text-secondary-900"
                            )}
                        >
                            <link.icon size={20} className="group-hover:scale-110 transition-transform duration-200" />
                            <span>{link.name}</span>
                        </NavLink>
                    ))}
                </nav>
            </div>

            <div className="mt-auto p-6 border-t border-gray-100">
                <div className="flex items-center gap-3 mb-4 p-2 rounded-lg bg-gray-50">
                    <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold">
                        {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-secondary-900 truncate">{user?.name}</p>
                        <p className="text-xs text-secondary-500 truncate capitalize">{user?.role}</p>
                    </div>
                </div>

                <button
                    onClick={logout}
                    className="flex items-center gap-3 px-4 py-2 w-full text-secondary-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
                >
                    <LogOut size={18} />
                    <span>Sign Out</span>
                </button>
            </div>
        </div>
    );
}
