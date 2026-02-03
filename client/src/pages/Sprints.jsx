import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Calendar, ArrowRight } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export default function Sprints() {
    const [sprints, setSprints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Form Setup
    const [name, setName] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        fetchSprints();
    }, []);

    const fetchSprints = async () => {
        try {
            const res = await axios.get('http://localhost:8080/api/sprints');
            setSprints(res.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const createSprint = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8080/api/sprints', { name, start_date: startDate, end_date: endDate });
            setShowModal(false);
            setName('');
            fetchSprints();
        } catch (e) {
            alert("Error creating sprint");
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-secondary-900">Sprints</h1>
                    <p className="text-secondary-500">Manage development cycles and iterations.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-primary-500/30 transition-all"
                >
                    <Plus size={18} />
                    Create Sprint
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sprints.map(sprint => (
                    <div key={sprint.id} className="bg-white p-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="font-bold text-lg text-secondary-900">{sprint.name}</h3>
                            <span className="px-2 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full uppercase">
                                {sprint.status}
                            </span>
                        </div>

                        <div className="flex items-center gap-2 text-secondary-500 text-sm mb-6">
                            <Calendar size={16} />
                            <span>{new Date(sprint.start_date).toLocaleDateString()} - {new Date(sprint.end_date).toLocaleDateString()}</span>
                        </div>

                        <NavLink
                            to={`/board?sprint=${sprint.id}`}
                            className="flex items-center justify-center w-full gap-2 border border-gray-200 text-secondary-700 hover:bg-gray-50 hover:text-black py-2.5 rounded-xl transition-colors font-medium"
                        >
                            View Board
                            <ArrowRight size={16} />
                        </NavLink>
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-2xl w-full max-w-md">
                        <h2 className="text-xl font-bold mb-6">Start New Sprint</h2>
                        <form onSubmit={createSprint} className="space-y-4">
                            <input
                                className="w-full border p-2 rounded-lg"
                                placeholder="Sprint Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <input
                                    type="date"
                                    className="border p-2 rounded-lg"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    required
                                />
                                <input
                                    type="date"
                                    className="border p-2 rounded-lg"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="flex gap-4 pt-2">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 text-gray-500">Cancel</button>
                                <button type="submit" className="flex-1 bg-primary-600 text-white py-2 rounded-lg">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
