import { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Calendar, ArrowRight } from 'lucide-react';

export default function TeamTimesheets() {
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [timesheets, setTimesheets] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        const res = await axios.get('http://localhost:8080/api/users');
        setUsers(res.data);
    };

    const selectUser = async (user) => {
        setSelectedUser(user);
        setLoading(true);
        try {
            const res = await axios.get(`http://localhost:8080/api/timesheets?user_id=${user.id}`);
            setTimesheets(res.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-[calc(100vh-8rem)] flex gap-6">
            {/* User List */}
            <div className="w-80 bg-white border border-gray-100 rounded-2xl overflow-hidden flex flex-col">
                <div className="p-4 border-b border-gray-100 bg-gray-50">
                    <h2 className="font-bold text-secondary-900">Employees</h2>
                </div>
                <div className="overflow-y-auto flex-1 p-2 space-y-1">
                    {users.map(u => (
                        <button
                            key={u.id}
                            onClick={() => selectUser(u)}
                            className={`w-full text-left px-4 py-3 rounded-xl flex items-center justify-between transition-colors ${selectedUser?.id === u.id ? 'bg-primary-50 text-primary-700 font-medium' : 'hover:bg-gray-50 text-secondary-700'}`}
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                                    {u.name[0]}
                                </div>
                                <span>{u.name}</span>
                            </div>
                            {selectedUser?.id === u.id && <ArrowRight size={16} />}
                        </button>
                    ))}
                </div>
            </div>

            {/* Timesheet Details */}
            <div className="flex-1 bg-white border border-gray-100 rounded-2xl flex flex-col overflow-hidden">
                {!selectedUser ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-secondary-400">
                        <User size={48} className="mb-4 opacity-20" />
                        <p>Select an employee to view their timesheets.</p>
                    </div>
                ) : (
                    <>
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <div>
                                <h2 className="text-xl font-bold text-secondary-900">{selectedUser.name}'s Timesheets</h2>
                                <p className="text-sm text-secondary-500">{selectedUser.email}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs font-bold uppercase text-secondary-400">Total Hours</p>
                                <p className="text-2xl font-bold text-primary-600">{timesheets.reduce((acc, curr) => acc + curr.hours, 0).toFixed(1)}h</p>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6">
                            {timesheets.length === 0 ? (
                                <p className="text-center text-secondary-500 py-10">No entries found for this user.</p>
                            ) : (
                                <table className="w-full text-left">
                                    <thead className="bg-white text-secondary-400 text-xs uppercase font-bold border-b border-gray-100">
                                        <tr>
                                            <th className="py-2">Date</th>
                                            <th className="py-2">Description</th>
                                            <th className="py-2">Status</th>
                                            <th className="py-2 text-right">Hours</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {timesheets.map(t => (
                                            <tr key={t.id} className="hover:bg-gray-50">
                                                <td className="py-3 text-sm font-medium text-secondary-900">{new Date(t.date).toLocaleDateString()}</td>
                                                <td className="py-3 text-sm text-secondary-600">{t.description}</td>
                                                <td className="py-3 text-xs">
                                                    <span className={`px-2 py-1 rounded-md uppercase font-bold ${t.status === 'approved' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                                        {t.status || 'Draft'}
                                                    </span>
                                                </td>
                                                <td className="py-3 text-sm font-bold text-right">{t.hours}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
