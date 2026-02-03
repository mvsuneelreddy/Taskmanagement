import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Shield, ShieldAlert, Search } from 'lucide-react';
import clsx from 'clsx';

export default function Directory() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user: currentUser } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await axios.get('http://localhost:8080/api/users');
            setUsers(res.data);
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    const promoteUser = async (userId, currentRole) => {
        if (currentRole === 'admin') return; // Already admin

        if (!confirm("Are you sure you want to promote this user to Admin?")) return;

        try {
            await axios.put(`http://localhost:8080/api/users/${userId}/role`, { role: 'admin' });
            // Optimistic update or refresh
            fetchUsers();
        } catch (error) {
            alert("Failed to promote user");
            console.error(error);
        }
    };

    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-secondary-900">Employee Directory</h1>
                    <p className="text-secondary-500">Manage your team and their roles.</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search employees..."
                        className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-secondary-700">Name</th>
                            <th className="px-6 py-4 font-semibold text-secondary-700">Email</th>
                            <th className="px-6 py-4 font-semibold text-secondary-700">Role</th>
                            <th className="px-6 py-4 font-semibold text-secondary-700 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-primary-50/30 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-sm">
                                            {user.name.charAt(0)}
                                        </div>
                                        <span className="font-medium text-secondary-900">{user.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-secondary-600">{user.email}</td>
                                <td className="px-6 py-4">
                                    <span className={clsx(
                                        "px-2.5 py-1 rounded-full text-xs font-medium border",
                                        user.role === 'admin'
                                            ? "bg-purple-50 text-purple-700 border-purple-100"
                                            : "bg-blue-50 text-blue-700 border-blue-100"
                                    )}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    {user.role !== 'admin' && (
                                        <button
                                            onClick={() => promoteUser(user.id, user.role)}
                                            className="text-sm text-primary-600 hover:text-primary-800 font-medium hover:underline"
                                        >
                                            Promote to Admin
                                        </button>
                                    )}
                                    {user.role === 'admin' && (
                                        <span className="text-sm text-gray-400 italic">Admin</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {filteredUsers.length === 0 && (
                    <div className="p-8 text-center text-secondary-500">
                        No employees found.
                    </div>
                )}
            </div>
        </div>
    );
}
