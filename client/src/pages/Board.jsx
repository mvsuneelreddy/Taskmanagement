import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSearchParams } from 'react-router-dom';
import { Plus, MoreHorizontal, User as UserIcon } from 'lucide-react';
import clsx from 'clsx';

const COLUMNS = [
    { id: 'todo', title: 'To Do', color: 'bg-gray-100', text: 'text-gray-600' },
    { id: 'in_progress', title: 'In Progress', color: 'bg-blue-100', text: 'text-blue-600' },
    { id: 'done', title: 'Done', color: 'bg-green-100', text: 'text-green-600' }
];

export default function Board() {
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]); // For assignment dropdown
    const [searchParams] = useSearchParams();
    const sprintId = searchParams.get('sprint_id');
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        fetchTasks();
        if (isAdmin) {
            fetchUsers();
        }
    }, [sprintId]);

    const fetchTasks = async () => {
        try {
            const url = sprintId
                ? `http://localhost:8080/api/tasks?sprint_id=${sprintId}`
                : `http://localhost:8080/api/tasks`;
            const res = await axios.get(url);
            setTasks(res.data);
        } catch (error) {
            console.error("Failed to fetch tasks", error);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await axios.get('http://localhost:8080/api/users');
            setUsers(res.data);
        } catch (error) {
            console.error("Failed to fetch users");
        }
    };

    const handleDragStart = (e, taskId) => {
        e.dataTransfer.setData('taskId', taskId);
    };

    const handleDrop = async (e, status) => {
        const taskId = e.dataTransfer.getData('taskId');
        if (!taskId) return;

        // Optimistic Update
        setTasks(prev => prev.map(t => t.id === parseInt(taskId) ? { ...t, status } : t));

        try {
            await axios.put(`http://localhost:8080/api/tasks/${taskId}/status`, { status });
        } catch (error) {
            console.error("Failed to update status");
            fetchTasks(); // Revert on error
        }
    };

    const handleAssign = async (taskId, assigneeId) => {
        try {
            await axios.put(`http://localhost:8080/api/tasks/${taskId}/assign`, { assignee_id: parseInt(assigneeId) });
            fetchTasks(); // Refresh to see updated name
        } catch (error) {
            alert("Failed to assign user");
        }
    };

    const getColumnTasks = (status) => tasks.filter(t => t.status === status);

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-secondary-900">
                    {sprintId ? 'Sprint Board' : 'Backlog Board'}
                </h1>
                {/* Add filters or actions here if needed */}
            </div>

            <div className="flex-1 flex gap-6 overflow-x-auto pb-4">
                {COLUMNS.map(col => (
                    <div
                        key={col.id}
                        className="flex-1 min-w-[300px] bg-gray-50 rounded-2xl p-4 flex flex-col border border-gray-100"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => handleDrop(e, col.id)}
                    >
                        <div className="flex items-center justify-between mb-4 px-2">
                            <div className="flex items-center gap-2">
                                <span className={clsx("w-2 h-2 rounded-full", col.color.replace('bg-', 'bg-').replace('100', '500'))} />
                                <h3 className="font-bold text-secondary-900">{col.title}</h3>
                                <span className="bg-white px-2 py-0.5 rounded-md text-xs font-bold text-secondary-400 border border-gray-100">
                                    {getColumnTasks(col.id).length}
                                </span>
                            </div>
                            <MoreHorizontal size={16} className="text-secondary-400 cursor-pointer hover:text-secondary-600" />
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-3">
                            {getColumnTasks(col.id).map(task => (
                                <div
                                    key={task.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, task.id)}
                                    className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-move group"
                                >
                                    <h4 className="font-semibold text-secondary-900 mb-1">{task.title}</h4>
                                    <p className="text-sm text-secondary-500 line-clamp-2 mb-3">{task.description}</p>

                                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                                        <div className="flex items-center gap-2">
                                            {task.assignee_name ? (
                                                <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs font-medium">
                                                    <div className="w-4 h-4 rounded-full bg-blue-200 flex items-center justify-center text-[8px] font-bold">
                                                        {task.assignee_name[0]}
                                                    </div>
                                                    {task.assignee_name}
                                                </div>
                                            ) : (
                                                <div className="text-xs text-gray-400 flex items-center gap-1">
                                                    <UserIcon size={12} />
                                                    Unassigned
                                                </div>
                                            )}
                                        </div>

                                        {isAdmin && (
                                            <select
                                                className="text-xs border border-gray-200 rounded px-1 py-0.5 outline-none focus:border-primary-500 bg-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                                                onChange={(e) => handleAssign(task.id, e.target.value)}
                                                value={task.assignee_id || ""}
                                            >
                                                <option value="" disabled>Assign</option>
                                                {users.map(u => (
                                                    <option key={u.id} value={u.id}>{u.name}</option>
                                                ))}
                                            </select>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
