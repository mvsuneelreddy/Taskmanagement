import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Plus, MoreHorizontal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Board() {
    const [searchParams] = useSearchParams();
    const sprintId = searchParams.get('sprint');
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    // New Task State
    const [showModal, setShowModal] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskDesc, setNewTaskDesc] = useState('');

    useEffect(() => {
        if (sprintId) {
            fetchTasks();
        }
    }, [sprintId]);

    const fetchTasks = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/api/tasks?sprint_id=${sprintId}`);
            setTasks(res.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const updateTaskStatus = async (taskId, newStatus) => {
        // Optimistic Update
        const originalTasks = [...tasks];
        setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));

        try {
            await axios.put(`http://localhost:8080/api/tasks/${taskId}/status`, { status: newStatus });
        } catch (e) {
            console.error(e);
            setTasks(originalTasks); // Revert on fail
        }
    };

    const createTask = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8080/api/tasks', {
                title: newTaskTitle,
                description: newTaskDesc,
                sprint_id: parseInt(sprintId),
                assignee_id: user.id
            });
            setShowModal(false);
            setNewTaskTitle('');
            setNewTaskDesc('');
            fetchTasks();
        } catch (e) {
            alert("Failed to create task");
        }
    };

    // Drag and Drop Handlers
    const onDragStart = (e, taskId) => {
        e.dataTransfer.setData("taskId", taskId);
    };

    const onDragOver = (e) => {
        e.preventDefault();
    };

    const onDrop = (e, status) => {
        const taskId = parseInt(e.dataTransfer.getData("taskId"));
        updateTaskStatus(taskId, status);
    };

    const columns = [
        { id: 'todo', label: 'To Do', color: 'border-blue-500' },
        { id: 'in-progress', label: 'In Progress', color: 'border-amber-500' },
        { id: 'done', label: 'Done', color: 'border-green-500' }
    ];

    if (!sprintId) return <div className="p-8 text-center text-secondary-500">Please select a sprint from the Sprints page.</div>;

    return (
        <div className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-secondary-900">Sprint Board</h1>
                    <p className="text-secondary-500">Track tasks and progress.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-primary-500/30"
                >
                    <Plus size={18} />
                    Add Issue
                </button>
            </div>

            <div className="flex-1 overflow-x-auto">
                <div className="flex gap-6 h-full min-w-[1000px]">
                    {columns.map(col => (
                        <div
                            key={col.id}
                            className="flex-1 bg-gray-50 rounded-2xl p-4 flex flex-col h-full border border-gray-100"
                            onDragOver={onDragOver}
                            onDrop={(e) => onDrop(e, col.id)}
                        >
                            <div className={`flex justify-between items-center mb-4 pl-3 border-l-4 ${col.color}`}>
                                <h3 className="font-bold text-secondary-900">{col.label}</h3>
                                <span className="bg-white text-secondary-500 text-xs font-bold px-2 py-1 rounded-md border border-gray-100">
                                    {tasks.filter(t => t.status === col.id).length}
                                </span>
                            </div>

                            <div className="flex-1 overflow-y-auto space-y-3">
                                {tasks.filter(t => t.status === col.id).map(task => (
                                    <div
                                        key={task.id}
                                        draggable
                                        onDragStart={(e) => onDragStart(e, task.id)}
                                        className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-grab active:cursor-grabbing hover:shadow-md transition-all group"
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-xs font-bold text-secondary-400">TASK-{task.id}</span>
                                            <button className="text-secondary-300 hover:text-secondary-600">
                                                <MoreHorizontal size={16} />
                                            </button>
                                        </div>
                                        <h4 className="font-medium text-secondary-900 mb-2 leading-snug">{task.title}</h4>
                                        <div className="flex items-center justify-between mt-3">
                                            <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-xs font-bold border border-white ring-1 ring-gray-100">
                                                {task.assignee_name?.[0] || 'U'}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-2xl w-full max-w-md">
                        <h2 className="text-xl font-bold mb-6">Create New Issue</h2>
                        <form onSubmit={createTask} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-1">Title</label>
                                <input
                                    className="w-full border p-2 rounded-lg"
                                    value={newTaskTitle}
                                    onChange={(e) => setNewTaskTitle(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-1">Description</label>
                                <textarea
                                    className="w-full border p-2 rounded-lg"
                                    rows="3"
                                    value={newTaskDesc}
                                    onChange={(e) => setNewTaskDesc(e.target.value)}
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
