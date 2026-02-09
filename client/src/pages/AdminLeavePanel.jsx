import { useState, useEffect } from 'react';
import axios from 'axios';
import clsx from 'clsx';
import { Settings, CheckCircle, XCircle } from 'lucide-react';

export default function AdminLeavePanel() {
    const [quotas, setQuotas] = useState({ admin: 0, employee: 0 });
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    // Quota Form
    const [role, setRole] = useState('employee');
    const [days, setDays] = useState(20);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Mock fetch quotas for UI since getAllQuotas API wasn't explicitly built, 
            // will rely on setting them. Or we could fetch balance for a dummy user of each role if needed.
            // For MVP, just fetching requests.
            const reqRes = await axios.get('http://localhost:8080/api/leaves/requests');
            setRequests(reqRes.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const updateQuota = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8080/api/leaves/config', {
                role,
                period: 'year',
                total_days: parseInt(days)
            });
            alert(`Quota updated for ${role}`);
        } catch (e) {
            alert("Failed to update quota");
        }
    };

    const handleAction = async (id, status) => {
        try {
            await axios.put(`http://localhost:8080/api/leaves/${id}/status`, { status });
            fetchData();
        } catch (e) {
            alert("Failed to update status");
        }
    };

    return (
        <div>
            <h1 className="text-2xl font-bold text-secondary-900 mb-6">Leave Management</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Setup Panel */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 h-fit">
                    <h2 className="text-lg font-bold text-secondary-900 mb-4 flex items-center gap-2">
                        <Settings size={20} className="text-primary-600" />
                        Configure Quotas
                    </h2>
                    <form onSubmit={updateQuota} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Role</label>
                            <select className="w-full border p-2 rounded-lg" value={role} onChange={e => setRole(e.target.value)}>
                                <option value="employee">Employee</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Days per Year</label>
                            <input type="number" className="w-full border p-2 rounded-lg" value={days} onChange={e => setDays(e.target.value)} />
                        </div>
                        <button type="submit" className="w-full bg-primary-600 text-white py-2 rounded-lg font-medium">Update Policy</button>
                    </form>
                </div>

                {/* Requests List */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100">
                        <h2 className="font-bold text-lg text-secondary-900">Pending Requests</h2>
                    </div>
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-secondary-500 text-xs uppercase font-semibold">
                            <tr>
                                <th className="px-6 py-4">Employee</th>
                                <th className="px-6 py-4">Dates</th>
                                <th className="px-6 py-4">Reason</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {requests.filter(r => r.status === 'pending').length === 0 ? (
                                <tr><td colSpan="5" className="px-6 py-8 text-center text-secondary-500">No pending requests.</td></tr>
                            ) : (
                                requests.filter(r => r.status === 'pending').map(req => (
                                    <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-secondary-900">{req.user_name}</td>
                                        <td className="px-6 py-4 text-sm text-secondary-500">
                                            {new Date(req.start_date).toLocaleDateString()} - {new Date(req.end_date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-secondary-700">{req.reason}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-1 rounded-lg text-xs font-bold uppercase bg-amber-50 text-amber-700">Pending</span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <button onClick={() => handleAction(req.id, 'approved')} className="text-green-600 hover:bg-green-50 p-1 rounded"><CheckCircle size={20} /></button>
                                            <button onClick={() => handleAction(req.id, 'rejected')} className="text-red-600 hover:bg-red-50 p-1 rounded"><XCircle size={20} /></button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
