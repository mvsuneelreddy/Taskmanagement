import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Calendar, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

export default function LeaveDashboard() {
  const { user } = useAuth();
  const [balance, setBalance] = useState({ allowed: 0, used: 0, remaining: 0, period: 'year' });
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (user?.id) {
        fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const [balRes, reqRes] = await Promise.all([
        axios.get(`http://localhost:8080/api/leaves/balance?user_id=${user.id}`),
        axios.get(`http://localhost:8080/api/leaves/requests?user_id=${user.id}`)
      ]);
      setBalance(balRes.data);
      setRequests(reqRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const submitRequest = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8080/api/leaves/request', {
        user_id: user.id,
        start_date: new Date(startDate),
        end_date: new Date(endDate),
        reason
      });
      setShowModal(false);
      setStartDate('');
      setEndDate('');
      setReason('');
      fetchData();
    } catch (e) {
      alert("Failed to submit request");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
           <h1 className="text-2xl font-bold text-secondary-900">Time Off</h1>
           <p className="text-secondary-500">Manage your leaves and time off.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-primary-500/30 transition-all"
        >
          Request Time Off
        </button>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Calendar size={24} /></div>
            <div>
                <p className="text-sm text-secondary-500 font-medium">Annual Quota</p>
                <h3 className="text-2xl font-bold text-secondary-900">{balance.allowed} Days</h3>
            </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl"><Clock size={24} /></div>
            <div>
                <p className="text-sm text-secondary-500 font-medium">Used</p>
                <h3 className="text-2xl font-bold text-secondary-900">{balance.used} Days</h3>
            </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-xl"><CheckCircle size={24} /></div>
            <div>
                <p className="text-sm text-secondary-500 font-medium">Remaining</p>
                <h3 className="text-2xl font-bold text-secondary-900">{balance.remaining} Days</h3>
            </div>
        </div>
      </div>

      {/* Requests List */}
      <h2 className="text-lg font-bold text-secondary-900 mb-4">Leave History</h2>
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
         <table className="w-full text-left">
            <thead className="bg-gray-50 text-secondary-500 text-xs uppercase font-semibold">
                <tr>
                    <th className="px-6 py-4">Dates</th>
                    <th className="px-6 py-4">Reason</th>
                    <th className="px-6 py-4">Status</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
                {requests.length === 0 ? (
                    <tr><td colSpan="3" className="px-6 py-8 text-center text-secondary-500">No leave requests found.</td></tr>
                ) : (
                    requests.map(req => (
                        <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 text-sm text-secondary-900">
                                {new Date(req.start_date).toLocaleDateString()} - {new Date(req.end_date).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-sm text-secondary-700">{req.reason}</td>
                            <td className="px-6 py-4">
                                <span className={clsx(
                                    "px-2 py-1 rounded-lg text-xs font-bold uppercase",
                                    req.status === 'approved' && "bg-green-50 text-green-700",
                                    req.status === 'rejected' && "bg-red-50 text-red-700",
                                    req.status === 'pending' && "bg-amber-50 text-amber-700",
                                )}>
                                    {req.status}
                                </span>
                            </td>
                        </tr>
                    ))
                )}
            </tbody>
         </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-2xl w-full max-w-md">
                <h3 className="text-xl font-bold mb-6">Request Leave</h3>
                <form onSubmit={submitRequest} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Start Date</label>
                            <input type="date" className="w-full border p-2 rounded-lg" required value={startDate} onChange={e => setStartDate(e.target.value)} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">End Date</label>
                            <input type="date" className="w-full border p-2 rounded-lg" required value={endDate} onChange={e => setEndDate(e.target.value)} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Reason</label>
                        <textarea className="w-full border p-2 rounded-lg" rows="3" required value={reason} onChange={e => setReason(e.target.value)}></textarea>
                    </div>
                    <div className="flex gap-4 pt-4">
                        <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 text-gray-500">Cancel</button>
                        <button type="submit" className="flex-1 bg-primary-600 text-white py-2 rounded-lg">Submit Request</button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}
