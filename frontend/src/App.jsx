import React, { useState, useEffect } from 'react';
import { GripVertical, Plus, Trash2, Edit2, Check, X, User, LogOut, AlertCircle } from 'lucide-react';
import { authService } from './services/authService';
import { taskService } from './services/taskService';

const COLUMNS = [
  { id: 'backlog', title: 'Backlog', color: 'from-gray-500 to-gray-600' },
  { id: 'todo', title: 'To Do', color: 'from-blue-500 to-blue-600' },
  { id: 'inprogress', title: 'In Progress', color: 'from-yellow-500 to-yellow-600' },
  { id: 'review', title: 'Review', color: 'from-purple-500 to-purple-600' },
  { id: 'done', title: 'Done', color: 'from-green-500 to-green-600' }
];

function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '' });
  const [tasks, setTasks] = useState([]);
  const [draggedTask, setDraggedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [newTaskColumn, setNewTaskColumn] = useState(null);
  const [newTaskForm, setNewTaskForm] = useState({ title: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      loadTasks();
    }
  }, [user]);

  const checkAuth = () => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);
  };

  const loadTasks = async () => {
    try {
      const data = await taskService.getTasks();
      setTasks(data);
    } catch (error) {
      console.error('Error loading tasks:', error);
      setError('Failed to load tasks. Please refresh the page.');
    }
  };

  const handleAuth = async () => {
    try {
      setError(null);
      let userData;
      
      if (authMode === 'signup') {
        userData = await authService.signup(
          authForm.name,
          authForm.email,
          authForm.password
        );
      } else {
        userData = await authService.login(
          authForm.email,
          authForm.password
        );
      }
      
      setUser(userData);
      setAuthForm({ email: '', password: '', name: '' });
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Authentication failed';
      setError(message);
    }
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setTasks([]);
  };

  const addTask = async () => {
    if (!newTaskForm.title.trim()) return;

    try {
      setError(null);
      const newTask = await taskService.createTask({
        title: newTaskForm.title,
        description: newTaskForm.description,
        column: newTaskColumn
      });

      setTasks([...tasks, newTask]);
      setNewTaskForm({ title: '', description: '' });
      setNewTaskColumn(null);
    } catch (error) {
      setError('Failed to create task');
    }
  };

  const deleteTask = async (taskId) => {
    try {
      setError(null);
      await taskService.deleteTask(taskId);
      setTasks(tasks.filter(t => t._id !== taskId));
    } catch (error) {
      setError('Failed to delete task');
    }
  };

  const updateTask = async (taskId, updates) => {
    try {
      setError(null);
      const updatedTask = await taskService.updateTask(taskId, updates);
      setTasks(tasks.map(t => t._id === taskId ? updatedTask : t));
      setEditingTask(null);
    } catch (error) {
      setError('Failed to update task');
    }
  };

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, targetColumn) => {
    e.preventDefault();
    
    if (!draggedTask || draggedTask.column === targetColumn) {
      setDraggedTask(null);
      return;
    }

    try {
      setError(null);
      const updatedTask = await taskService.moveTask(draggedTask._id, targetColumn);
      setTasks(tasks.map(t => t._id === draggedTask._id ? updatedTask : t));
      setDraggedTask(null);
    } catch (error) {
      setError('Failed to move task');
      setDraggedTask(null);
    }
  };

  const getTasksByColumn = (columnId) => {
    return tasks.filter(task => task.column === columnId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 w-full max-w-md border border-white/20">
          <h1 className="text-3xl font-bold text-white mb-6 text-center">
            {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          
          {error && (
            <div className="mb-4 bg-red-500/20 border border-red-500/50 rounded-lg p-3 flex items-center gap-2 text-red-200">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}
          
          <div className="space-y-4">
            {authMode === 'signup' && (
              <div>
                <label className="block text-white/80 mb-2 text-sm">Name</label>
                <input
                  type="text"
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:border-purple-400"
                  placeholder="John Doe"
                  required
                />
              </div>
            )}
            
            <div>
              <label className="block text-white/80 mb-2 text-sm">Email</label>
              <input
                type="email"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && handleAuth()}
                className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:border-purple-400"
                placeholder="you@example.com"
                required
              />
            </div>
            
            <div>
              <label className="block text-white/80 mb-2 text-sm">Password</label>
              <input
                type="password"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && handleAuth()}
                className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:border-purple-400"
                placeholder="••••••••"
                required
              />
            </div>
            
            <button
              onClick={handleAuth}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 rounded-lg transition-all transform hover:scale-105"
            >
              {authMode === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          </div>
          
          <div className="mt-4 text-center">
            <button
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'signup' : 'login');
                setError(null);
              }}
              className="text-purple-300 hover:text-purple-200 text-sm"
            >
              {authMode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Task Board</h1>
            <p className="text-purple-200">Organize your work with 5-stage workflow</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-lg rounded-lg px-4 py-2 border border-white/20">
              <User className="w-5 h-5 text-white" />
              <span className="text-white font-medium">{user.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-red-200 px-4 py-2 rounded-lg transition-colors border border-red-300/20"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/20 border border-red-500/50 rounded-lg p-3 flex items-center gap-2 text-red-200">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-auto hover:bg-red-500/30 rounded p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {COLUMNS.map(column => {
            const columnTasks = getTasksByColumn(column.id);
            
            return (
              <div
                key={column.id}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column.id)}
                className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20 flex flex-col min-h-[500px]"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${column.color}`} />
                    <h2 className="text-lg font-bold text-white">{column.title}</h2>
                    <span className="text-xs bg-white/20 px-2 py-1 rounded-full text-white">
                      {columnTasks.length}
                    </span>
                  </div>
                  <button
                    onClick={() => setNewTaskColumn(column.id)}
                    className="text-white/70 hover:text-white transition-colors p-1 hover:bg-white/10 rounded"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {newTaskColumn === column.id && (
                  <div className="mb-4 bg-white/5 p-3 rounded-lg border border-white/10">
                    <input
                      type="text"
                      value={newTaskForm.title}
                      onChange={(e) => setNewTaskForm({ ...newTaskForm, title: e.target.value })}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          addTask();
                        }
                      }}
                      placeholder="Task title..."
                      className="w-full bg-white/10 border border-white/20 rounded px-3 py-2 text-white text-sm placeholder-white/50 focus:outline-none focus:border-purple-400 mb-2"
                      autoFocus
                    />
                    <textarea
                      value={newTaskForm.description}
                      onChange={(e) => setNewTaskForm({ ...newTaskForm, description: e.target.value })}
                      placeholder="Description (optional)..."
                      className="w-full bg-white/10 border border-white/20 rounded px-3 py-2 text-white text-sm placeholder-white/50 focus:outline-none focus:border-purple-400 mb-2 resize-none"
                      rows="2"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={addTask}
                        className="flex items-center gap-1 bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded text-sm transition-colors"
                      >
                        <Check className="w-4 h-4" />
                        Add
                      </button>
                      <button
                        onClick={() => {
                          setNewTaskColumn(null);
                          setNewTaskForm({ title: '', description: '' });
                        }}
                        className="flex items-center gap-1 bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded text-sm transition-colors"
                      >
                        <X className="w-4 h-4" />
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-3 flex-1">
                  {columnTasks.map(task => (
                    <div
                      key={task._id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task)}
                      className="bg-white/5 backdrop-blur rounded-lg p-3 border border-white/10 hover:border-white/30 transition-all cursor-move group"
                    >
                      {editingTask?._id === task._id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editingTask.title}
                            onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                            className="w-full bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-sm focus:outline-none focus:border-purple-400"
                          />
                          <textarea
                            value={editingTask.description}
                            onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                            className="w-full bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-sm focus:outline-none focus:border-purple-400 resize-none"
                            rows="2"
                            placeholder="Description..."
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => updateTask(task._id, {
                                title: editingTask.title,
                                description: editingTask.description
                              })}
                              className="flex items-center gap-1 bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded text-xs transition-colors"
                            >
                              <Check className="w-3 h-3" />
                              Save
                            </button>
                            <button
                              onClick={() => setEditingTask(null)}
                              className="flex items-center gap-1 bg-white/10 hover:bg-white/20 text-white px-2 py-1 rounded text-xs transition-colors"
                            >
                              <X className="w-3 h-3" />
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-start gap-2 flex-1">
                              <GripVertical className="w-4 h-4 text-white/40 mt-0.5 flex-shrink-0" />
                              <h3 className="text-white font-medium text-sm leading-snug">{task.title}</h3>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => setEditingTask(task)}
                                className="text-white/60 hover:text-white p-1"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => deleteTask(task._id)}
                                className="text-red-400/60 hover:text-red-400 p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          {task.description && (
                            <p className="text-white/60 text-xs pl-6 mb-2 leading-relaxed">{task.description}</p>
                          )}
                          <div className="text-white/40 text-xs pl-6">
                            {new Date(task.createdAt).toLocaleDateString()}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default App;