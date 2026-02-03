import { Users, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import axios from 'axios';

function StatCard({ icon: Icon, label, value, color }) {
    const colors = {
        blue: "bg-blue-50 text-blue-600",
        green: "bg-green-50 text-green-600",
        purple: "bg-purple-50 text-purple-600",
        amber: "bg-amber-50 text-amber-600",
    };

    return (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className={`p-4 rounded-xl ${colors[color]}`}>
                <Icon size={24} />
            </div>
            <div>
                <p className="text-sm text-secondary-500 font-medium mb-1">{label}</p>
                <h3 className="text-2xl font-bold text-secondary-900">{value}</h3>
            </div>
        </div>
    );
}

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        total_employees: 0,
        completed_tasks: 0,
        total_hours: 0,
        active_issues: 0
    });

    useEffect(() => {
        // Poll for stats every few seconds to keep it "live" for the demo
        fetchStats();
        const interval = setInterval(fetchStats, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchStats = async () => {
        try {
            const res = await axios.get('http://localhost:8080/api/dashboard/stats');
            setStats(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-secondary-900">Welcome back, {user?.name}</h1>
                <p className="text-secondary-500">Here's what's happening with your projects today.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard icon={Users} label="Total Employees" value={stats.total_employees} color="blue" />
                <StatCard icon={CheckCircle} label="Completed Tasks" value={stats.completed_tasks} color="green" />
                <StatCard icon={Clock} label="Hours Logged" value={stats.total_hours.toFixed(1)} color="purple" />
                <StatCard icon={AlertCircle} label="Active Issues" value={stats.active_issues} color="amber" />
            </div>

            {/* Add more widgets here later */}
        </div>
    );
}
