import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, Plus, Send } from 'lucide-react';
import clsx from 'clsx';

export default function Timesheets() {
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    // New Entry Form State
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [hours, setHours] = useState('');
    const [description, setDescription] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchEntries();
    }, []);

    const fetchEntries = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/api/timesheets?user_id=${user.id}`);
            setEntries(res.data);
        } catch (error) {
            console.error("Failed to fetch timesheets", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!hours || !description) return;

        setSubmitting(true);
        try {
            await axios.post('http://localhost:8080/api/timesheets', {
                user_id: user.id,
                date,
                hours: parseFloat(hours),
                description
            });
            // Reset form and refresh
            setHours('');
            setDescription('');
            fetchEntries();
        } catch (error) {
            alert(error.response?.data || "Failed to save time entry");
        } finally {
            setSubmitting(false);
        }
    };

    const submitForReview = async () => {
        try {
            await axios.post('http://localhost:8080/api/timesheets/submit', { user_id: user.id });
            alert("Draft timesheets submitted for approval.");
            fetchEntries();
        } catch (e) {
            alert("Failed to submit timesheets");
        }
    };

    const hasDrafts = entries.some(e => e.status === 'draft');

    return (
        <div className="flex gap-6 h-[calc(100vh-8rem)]">
            {/* List Section */}
            <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-secondary-900">My Timesheets</h2>
                    <div className="flex items-center gap-4">
                        <div className="text-secondary-500 text-sm flex items-center gap-2">
                            <Clock size={16} />
                            <span>Total Hours: {entries.reduce((acc, curr) => acc + curr.hours, 0).toFixed(1)}</span>
                        </div>
                        {hasDrafts && (
                            <button
                                onClick={submitForReview}
                                className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                            >
                                <Send size={14} />
                                Submit Drafts
                            </button>
                        )}
                    </div>
                </div>

                <div className="overflow-y-auto flex-1 p-6 space-y-4">
                    {entries.length === 0 ? (
                        <div className="text-center py-10 text-secondary-500">No time entries recorded.</div>
                    ) : (
                        entries.map((entry) => (
                            <div key={entry.id} className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                                <div className="w-12 h-12 rounded-lg bg-white border border-gray-200 flex flex-col items-center justify-center text-secondary-600 shadow-sm">
                                    <span className="text-xs font-bold uppercase">{new Date(entry.date).toLocaleString('default', { month: 'short' })}</span>
                                    <span className="text-lg font-bold leading-none">{new Date(entry.date).getDate()}</span>
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <p className="text-secondary-900 font-medium">{entry.description}</p>
                                        <span className={clsx(
                                            "uppercase text-[10px] font-bold px-1.5 py-0.5 rounded",
                                            entry.status === 'draft' ? "bg-gray-200 text-gray-600" :
                                                entry.status === 'submitted' ? "bg-blue-100 text-blue-700" :
                                                    entry.status === 'approved' ? "bg-green-100 text-green-700" : "bg-gray-100"
                                        )}>
                                            {entry.status || 'DRAFT'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-secondary-500 mt-1">{new Date(entry.date).toLocaleDateString()}</p>
                                </div>
                                <div className="px-3 py-1 bg-primary-50 text-primary-700 rounded-lg font-bold text-sm">
                                    {entry.hours}h
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Add Entry Section */}
            <div className="w-80 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-fit">
                <h3 className="font-bold text-lg text-secondary-900 mb-6 flex items-center gap-2">
                    <Plus className="w-5 h-5 text-primary-600" />
                    Log Time
                </h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Date</label>
                        <input
                            type="date"
                            required
                            max={new Date().toISOString().split('T')[0]}
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Hours</label>
                        <input
                            type="number"
                            step="0.5"
                            min="0.5"
                            max="24"
                            required
                            placeholder="e.g. 4.5"
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none"
                            value={hours}
                            onChange={(e) => setHours(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Description</label>
                        <textarea
                            required
                            rows="3"
                            placeholder="What did you work on?"
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-lg shadow-primary-500/30 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {submitting ? 'Saving...' : 'Save Entry'}
                    </button>
                </form>
            </div>
        </div>
    );
}
