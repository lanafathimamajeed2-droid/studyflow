import React, { useState, useEffect } from 'react';
import { Calendar, BookOpen, FileText, Bell, Plus, X, Upload, Download, Eye, Trash2, Edit2, Check, Clock, BarChart3, Sun, Moon, Menu, Home, GraduationCap, Library } from 'lucide-react';

const StudyPlanner = () => {
  // State Management
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : true;
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Data States
  const [assignments, setAssignments] = useState(() => {
    const saved = localStorage.getItem('assignments');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [exams, setExams] = useState(() => {
    const saved = localStorage.getItem('exams');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [syllabusItems, setSyllabusItems] = useState(() => {
    const saved = localStorage.getItem('syllabusItems');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [resources, setResources] = useState(() => {
    const saved = localStorage.getItem('resources');
    return saved ? JSON.parse(saved) : [];
  });
  
  // Modal States
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [showExamModal, setShowExamModal] = useState(false);
  const [showSyllabusModal, setShowSyllabusModal] = useState(false);
  const [showResourceModal, setShowResourceModal] = useState(false);
  
  // Form States
  const [assignmentForm, setAssignmentForm] = useState({ title: '', subject: '', deadline: '', notes: '' });
  const [examForm, setExamForm] = useState({ title: '', subject: '', date: '', topics: '' });
  const [syllabusForm, setSyllabusForm] = useState({ subject: '', topic: '', progress: 0 });
  const [resourceForm, setResourceForm] = useState({ title: '', subject: '', type: 'book', url: '', description: '' });
  
  // Notification State
  const [notifications, setNotifications] = useState([]);
  
  // Persist data to localStorage
  useEffect(() => {
    localStorage.setItem('assignments', JSON.stringify(assignments));
    localStorage.setItem('exams', JSON.stringify(exams));
    localStorage.setItem('syllabusItems', JSON.stringify(syllabusItems));
    localStorage.setItem('resources', JSON.stringify(resources));
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [assignments, exams, syllabusItems, resources, darkMode]);
  
  // Check for upcoming deadlines and create notifications
  useEffect(() => {
    const checkDeadlines = () => {
      const now = new Date();
      const newNotifications = [];
      
      assignments.forEach(assignment => {
        const deadline = new Date(assignment.deadline);
        const daysUntil = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
        
        if (daysUntil <= 3 && daysUntil >= 0) {
          newNotifications.push({
            id: `assignment-${assignment.id}`,
            type: 'assignment',
            message: `Assignment "${assignment.title}" due in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}`,
            priority: daysUntil === 0 ? 'high' : daysUntil === 1 ? 'medium' : 'low'
          });
        }
      });
      
      exams.forEach(exam => {
        const examDate = new Date(exam.date);
        const daysUntil = Math.ceil((examDate - now) / (1000 * 60 * 60 * 24));
        
        if (daysUntil <= 7 && daysUntil >= 0) {
          newNotifications.push({
            id: `exam-${exam.id}`,
            type: 'exam',
            message: `Exam "${exam.title}" in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}`,
            priority: daysUntil <= 2 ? 'high' : daysUntil <= 4 ? 'medium' : 'low'
          });
        }
      });
      
      setNotifications(newNotifications);
    };
    
    checkDeadlines();
    const interval = setInterval(checkDeadlines, 60000); // Check every minute
    
    return () => clearInterval(interval);
  }, [assignments, exams]);
  
  // Add Assignment
  const addAssignment = () => {
    if (assignmentForm.title && assignmentForm.deadline) {
      setAssignments([...assignments, { ...assignmentForm, id: Date.now() }]);
      setAssignmentForm({ title: '', subject: '', deadline: '', notes: '' });
      setShowAssignmentModal(false);
    }
  };
  
  // Add Exam
  const addExam = () => {
    if (examForm.title && examForm.date) {
      setExams([...exams, { ...examForm, id: Date.now() }]);
      setExamForm({ title: '', subject: '', date: '', topics: '' });
      setShowExamModal(false);
    }
  };
  
  // Add Syllabus Item
  const addSyllabusItem = () => {
    if (syllabusForm.subject && syllabusForm.topic) {
      setSyllabusItems([...syllabusItems, { ...syllabusForm, id: Date.now() }]);
      setSyllabusForm({ subject: '', topic: '', progress: 0 });
      setShowSyllabusModal(false);
    }
  };
  
  // Add Resource
  const addResource = () => {
    if (resourceForm.title && resourceForm.url) {
      setResources([...resources, { ...resourceForm, id: Date.now() }]);
      setResourceForm({ title: '', subject: '', type: 'book', url: '', description: '' });
      setShowResourceModal(false);
    }
  };
  
  // Delete functions
  const deleteAssignment = (id) => setAssignments(assignments.filter(a => a.id !== id));
  const deleteExam = (id) => setExams(exams.filter(e => e.id !== id));
  const deleteSyllabusItem = (id) => setSyllabusItems(syllabusItems.filter(s => s.id !== id));
  const deleteResource = (id) => setResources(resources.filter(r => r.id !== id));
  
  // Update syllabus progress
  const updateProgress = (id, newProgress) => {
    setSyllabusItems(syllabusItems.map(item => 
      item.id === id ? { ...item, progress: Math.min(100, Math.max(0, newProgress)) } : item
    ));
  };
  
  // Get countdown
  const getCountdown = (dateString) => {
    const now = new Date();
    const target = new Date(dateString);
    const diff = target - now;
    
    if (diff < 0) return 'Overdue';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    return `${hours}h`;
  };
  
  // Get upcoming items for dashboard
  const getUpcomingDeadlines = () => {
    const now = new Date();
    const upcoming = [
      ...assignments.map(a => ({ ...a, type: 'assignment', date: a.deadline })),
      ...exams.map(e => ({ ...e, type: 'exam' }))
    ]
    .filter(item => new Date(item.date) > now)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);
    
    return upcoming;
  };
  
  // Calculate overall progress
  const getOverallProgress = () => {
    if (syllabusItems.length === 0) return 0;
    const total = syllabusItems.reduce((sum, item) => sum + item.progress, 0);
    return Math.round(total / syllabusItems.length);
  };

  // Render Dashboard
  const renderDashboard = () => (
    <div className="space-y-6 animate-fadeIn">
      {/* Welcome Banner */}
      <div className={`${darkMode ? 'bg-gradient-to-br from-indigo-600 to-purple-700' : 'bg-gradient-to-br from-indigo-500 to-purple-600'} rounded-2xl p-8 text-white shadow-xl`}>
        <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>Welcome Back, Scholar</h1>
        <p className="text-indigo-100 text-lg">Let's make today productive</p>
        <div className="mt-6 flex gap-4 flex-wrap">
          <div className={`${darkMode ? 'bg-white/20' : 'bg-white/30'} backdrop-blur-sm rounded-xl p-4 flex-1 min-w-[200px]`}>
            <div className="flex items-center gap-2 mb-1">
              <FileText size={20} />
              <span className="text-sm opacity-90">Assignments</span>
            </div>
            <div className="text-3xl font-bold">{assignments.length}</div>
          </div>
          <div className={`${darkMode ? 'bg-white/20' : 'bg-white/30'} backdrop-blur-sm rounded-xl p-4 flex-1 min-w-[200px]`}>
            <div className="flex items-center gap-2 mb-1">
              <GraduationCap size={20} />
              <span className="text-sm opacity-90">Exams</span>
            </div>
            <div className="text-3xl font-bold">{exams.length}</div>
          </div>
          <div className={`${darkMode ? 'bg-white/20' : 'bg-white/30'} backdrop-blur-sm rounded-xl p-4 flex-1 min-w-[200px]`}>
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 size={20} />
              <span className="text-sm opacity-90">Overall Progress</span>
            </div>
            <div className="text-3xl font-bold">{getOverallProgress()}%</div>
          </div>
        </div>
      </div>
      
      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="space-y-2">
          <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} flex items-center gap-2`}>
            <Bell size={20} />
            Priority Alerts
          </h2>
          {notifications.map(notif => (
            <div 
              key={notif.id}
              className={`p-4 rounded-xl border-l-4 ${
                notif.priority === 'high' 
                  ? darkMode ? 'bg-red-900/30 border-red-500' : 'bg-red-50 border-red-500'
                  : notif.priority === 'medium'
                  ? darkMode ? 'bg-yellow-900/30 border-yellow-500' : 'bg-yellow-50 border-yellow-500'
                  : darkMode ? 'bg-blue-900/30 border-blue-500' : 'bg-blue-50 border-blue-500'
              }`}
            >
              <p className={darkMode ? 'text-white' : 'text-gray-900'}>{notif.message}</p>
            </div>
          ))}
        </div>
      )}
      
      {/* Upcoming Deadlines */}
      <div>
        <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'} flex items-center gap-2`}>
          <Clock size={20} />
          Upcoming Deadlines
        </h2>
        <div className="space-y-3">
          {getUpcomingDeadlines().length === 0 ? (
            <p className={darkMode ? 'text-gray-400' : 'text-gray-500'}>No upcoming deadlines. You're all caught up!</p>
          ) : (
            getUpcomingDeadlines().map(item => (
              <div 
                key={`${item.type}-${item.id}`}
                className={`${darkMode ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:bg-gray-50'} p-4 rounded-xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} transition-all duration-200 shadow-sm hover:shadow-md`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {item.type === 'assignment' ? <FileText size={16} className="text-blue-500" /> : <GraduationCap size={16} className="text-purple-500" />}
                      <span className={`text-xs font-semibold uppercase ${item.type === 'assignment' ? 'text-blue-500' : 'text-purple-500'}`}>
                        {item.type}
                      </span>
                    </div>
                    <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{item.title}</h3>
                    {item.subject && <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{item.subject}</p>}
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
                      {getCountdown(item.date)}
                    </div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {new Date(item.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      {/* Quick Actions */}
      <div>
        <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button 
            onClick={() => setShowAssignmentModal(true)}
            className={`${darkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'} text-white p-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-1`}
          >
            <Plus className="mx-auto mb-2" size={24} />
            <span className="text-sm font-semibold">Add Assignment</span>
          </button>
          <button 
            onClick={() => setShowExamModal(true)}
            className={`${darkMode ? 'bg-purple-600 hover:bg-purple-700' : 'bg-purple-500 hover:bg-purple-600'} text-white p-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-1`}
          >
            <Plus className="mx-auto mb-2" size={24} />
            <span className="text-sm font-semibold">Add Exam</span>
          </button>
          <button 
            onClick={() => setShowSyllabusModal(true)}
            className={`${darkMode ? 'bg-green-600 hover:bg-green-700' : 'bg-green-500 hover:bg-green-600'} text-white p-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-1`}
          >
            <Plus className="mx-auto mb-2" size={24} />
            <span className="text-sm font-semibold">Add Topic</span>
          </button>
          <button 
            onClick={() => setShowResourceModal(true)}
            className={`${darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-orange-500 hover:bg-orange-600'} text-white p-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-1`}
          >
            <Plus className="mx-auto mb-2" size={24} />
            <span className="text-sm font-semibold">Add Resource</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Render Assignments
  const renderAssignments = () => (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex justify-between items-center">
        <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Assignments & Notes</h2>
        <button 
          onClick={() => setShowAssignmentModal(true)}
          className={`${darkMode ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-indigo-500 hover:bg-indigo-600'} text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200 shadow-md`}
        >
          <Plus size={20} />
          New Assignment
        </button>
      </div>
      
      <div className="space-y-3">
        {assignments.length === 0 ? (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-8 rounded-xl text-center border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <FileText size={48} className={`mx-auto mb-3 ${darkMode ? 'text-gray-600' : 'text-gray-400'}`} />
            <p className={darkMode ? 'text-gray-400' : 'text-gray-500'}>No assignments yet. Click "New Assignment" to add one.</p>
          </div>
        ) : (
          assignments
            .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
            .map(assignment => (
              <div 
                key={assignment.id}
                className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-5 rounded-xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} shadow-sm hover:shadow-md transition-all duration-200`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-1`}>{assignment.title}</h3>
                    {assignment.subject && (
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${darkMode ? 'bg-indigo-900/50 text-indigo-300' : 'bg-indigo-100 text-indigo-700'}`}>
                        {assignment.subject}
                      </span>
                    )}
                  </div>
                  <button 
                    onClick={() => deleteAssignment(assignment.id)}
                    className={`${darkMode ? 'text-gray-400 hover:text-red-400' : 'text-gray-500 hover:text-red-500'} transition-colors duration-200`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                
                <div className="flex items-center gap-4 mb-2">
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-blue-500" />
                    <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Due: {new Date(assignment.deadline).toLocaleDateString()}
                    </span>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    getCountdown(assignment.deadline) === 'Overdue'
                      ? darkMode ? 'bg-red-900/50 text-red-300' : 'bg-red-100 text-red-700'
                      : darkMode ? 'bg-green-900/50 text-green-300' : 'bg-green-100 text-green-700'
                  }`}>
                    {getCountdown(assignment.deadline)}
                  </div>
                </div>
                
                {assignment.notes && (
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mt-2 italic`}>
                    Note: {assignment.notes}
                  </p>
                )}
              </div>
            ))
        )}
      </div>
    </div>
  );

  // Render Exams & Syllabus
  const renderExamsAndSyllabus = () => (
    <div className="space-y-6 animate-fadeIn">
      {/* Exams Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Upcoming Exams</h2>
          <button 
            onClick={() => setShowExamModal(true)}
            className={`${darkMode ? 'bg-purple-600 hover:bg-purple-700' : 'bg-purple-500 hover:bg-purple-600'} text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200 shadow-md`}
          >
            <Plus size={20} />
            New Exam
          </button>
        </div>
        
        <div className="grid md:grid-cols-2 gap-4">
          {exams.length === 0 ? (
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-8 rounded-xl text-center border ${darkMode ? 'border-gray-700' : 'border-gray-200'} col-span-2`}>
              <GraduationCap size={48} className={`mx-auto mb-3 ${darkMode ? 'text-gray-600' : 'text-gray-400'}`} />
              <p className={darkMode ? 'text-gray-400' : 'text-gray-500'}>No exams scheduled. Click "New Exam" to add one.</p>
            </div>
          ) : (
            exams
              .sort((a, b) => new Date(a.date) - new Date(b.date))
              .map(exam => (
                <div 
                  key={exam.id}
                  className={`${darkMode ? 'bg-gradient-to-br from-purple-900/30 to-indigo-900/30 border-purple-700' : 'bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200'} p-5 rounded-xl border-2 shadow-md hover:shadow-lg transition-all duration-200`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-1`}>{exam.title}</h3>
                      {exam.subject && (
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${darkMode ? 'bg-purple-800 text-purple-200' : 'bg-purple-200 text-purple-800'}`}>
                          {exam.subject}
                        </span>
                      )}
                    </div>
                    <button 
                      onClick={() => deleteExam(exam.id)}
                      className={`${darkMode ? 'text-gray-400 hover:text-red-400' : 'text-gray-500 hover:text-red-500'} transition-colors duration-200`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar size={16} className="text-purple-500" />
                    <span className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {new Date(exam.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>
                  
                  <div className={`text-2xl font-bold mb-2 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                    {getCountdown(exam.date)}
                  </div>
                  
                  {exam.topics && (
                    <div className={`mt-3 p-3 rounded-lg ${darkMode ? 'bg-black/20' : 'bg-white/50'}`}>
                      <p className={`text-xs font-semibold uppercase mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Topics</p>
                      <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{exam.topics}</p>
                    </div>
                  )}
                </div>
              ))
          )}
        </div>
      </div>
      
      {/* Syllabus Progress Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Syllabus Progress</h2>
          <button 
            onClick={() => setShowSyllabusModal(true)}
            className={`${darkMode ? 'bg-green-600 hover:bg-green-700' : 'bg-green-500 hover:bg-green-600'} text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200 shadow-md`}
          >
            <Plus size={20} />
            New Topic
          </button>
        </div>
        
        {syllabusItems.length === 0 ? (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-8 rounded-xl text-center border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <BookOpen size={48} className={`mx-auto mb-3 ${darkMode ? 'text-gray-600' : 'text-gray-400'}`} />
            <p className={darkMode ? 'text-gray-400' : 'text-gray-500'}>No syllabus topics yet. Click "New Topic" to add one.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {syllabusItems.map(item => (
              <div 
                key={item.id}
                className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-5 rounded-xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} shadow-sm`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-1`}>{item.topic}</h3>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${darkMode ? 'bg-green-900/50 text-green-300' : 'bg-green-100 text-green-700'}`}>
                      {item.subject}
                    </span>
                  </div>
                  <button 
                    onClick={() => deleteSyllabusItem(item.id)}
                    className={`${darkMode ? 'text-gray-400 hover:text-red-400' : 'text-gray-500 hover:text-red-500'} transition-colors duration-200`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Progress</span>
                    <span className={`text-lg font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>{item.progress}%</span>
                  </div>
                  <div className={`w-full h-3 rounded-full overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                    <div 
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-500"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button 
                      onClick={() => updateProgress(item.id, item.progress - 10)}
                      className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} px-3 py-2 rounded-lg text-sm font-semibold transition-colors duration-200`}
                    >
                      -10%
                    </button>
                    <button 
                      onClick={() => updateProgress(item.id, item.progress + 10)}
                      className={`flex-1 ${darkMode ? 'bg-green-600 hover:bg-green-700' : 'bg-green-500 hover:bg-green-600'} text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors duration-200`}
                    >
                      +10%
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Render Resources
  const renderResources = () => (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex justify-between items-center">
        <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Resource Library</h2>
        <button 
          onClick={() => setShowResourceModal(true)}
          className={`${darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-orange-500 hover:bg-orange-600'} text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200 shadow-md`}
        >
          <Plus size={20} />
          New Resource
        </button>
      </div>
      
      {resources.length === 0 ? (
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-8 rounded-xl text-center border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <Library size={48} className={`mx-auto mb-3 ${darkMode ? 'text-gray-600' : 'text-gray-400'}`} />
          <p className={darkMode ? 'text-gray-400' : 'text-gray-500'}>No resources yet. Click "New Resource" to add one.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map(resource => (
            <div 
              key={resource.id}
              className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} p-5 rounded-xl border shadow-sm hover:shadow-md transition-all duration-200 group`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`p-3 rounded-lg ${
                  resource.type === 'book' 
                    ? darkMode ? 'bg-blue-900/30' : 'bg-blue-100'
                    : darkMode ? 'bg-orange-900/30' : 'bg-orange-100'
                }`}>
                  {resource.type === 'book' ? (
                    <BookOpen size={24} className={darkMode ? 'text-blue-400' : 'text-blue-600'} />
                  ) : (
                    <FileText size={24} className={darkMode ? 'text-orange-400' : 'text-orange-600'} />
                  )}
                </div>
                <button 
                  onClick={() => deleteResource(resource.id)}
                  className={`opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${darkMode ? 'text-gray-400 hover:text-red-400' : 'text-gray-500 hover:text-red-500'}`}
                >
                  <Trash2 size={18} />
                </button>
              </div>
              
              <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2 line-clamp-2`}>{resource.title}</h3>
              
              {resource.subject && (
                <span className={`inline-block px-2 py-1 rounded text-xs font-semibold mb-3 ${
                  resource.type === 'book'
                    ? darkMode ? 'bg-blue-900/50 text-blue-300' : 'bg-blue-100 text-blue-700'
                    : darkMode ? 'bg-orange-900/50 text-orange-300' : 'bg-orange-100 text-orange-700'
                }`}>
                  {resource.subject}
                </span>
              )}
              
              {resource.description && (
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-3 line-clamp-2`}>
                  {resource.description}
                </p>
              )}
              
              <div className="flex gap-2 mt-auto pt-3 border-t border-gray-700">
                <a 
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex-1 ${darkMode ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-indigo-500 hover:bg-indigo-600'} text-white px-3 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-semibold transition-colors duration-200`}
                >
                  <Eye size={16} />
                  View
                </a>
                <a 
                  href={resource.url}
                  download
                  className={`${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} ${darkMode ? 'text-white' : 'text-gray-900'} px-3 py-2 rounded-lg flex items-center justify-center transition-colors duration-200`}
                >
                  <Download size={16} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // Modal Component
  const Modal = ({ show, onClose, title, children }) => {
    if (!show) return null;
    
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl max-w-md w-full relative z-10 max-h-[90vh] overflow-y-auto`}>
          <div className={`sticky top-0 ${darkMode ? 'bg-gray-800' : 'bg-white'} p-6 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} flex justify-between items-center`}>
            <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h3>
            <button onClick={onClose} className={`${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'} transition-colors duration-200`}>
              <X size={24} />
            </button>
          </div>
          <div className="p-6">
            {children}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} transition-colors duration-300`}>
      {/* Header */}
      <header className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b sticky top-0 z-40 shadow-sm`}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`lg:hidden ${darkMode ? 'text-white' : 'text-gray-900'}`}
            >
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl ${darkMode ? 'bg-gradient-to-br from-indigo-600 to-purple-600' : 'bg-gradient-to-br from-indigo-500 to-purple-500'}`}>
                <GraduationCap size={28} className="text-white" />
              </div>
              <div>
                <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`} style={{ fontFamily: 'Playfair Display, serif' }}>
                  StudySync
                </h1>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Academic Excellence</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-gray-100 text-gray-700'} hover:scale-110 transition-transform duration-200`}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </header>

      <div className="flex max-w-7xl mx-auto">
        {/* Sidebar */}
        <aside className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-30 w-64 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-r transition-transform duration-300 mt-[73px] lg:mt-0`}>
          <nav className="p-4 space-y-2">
            <button 
              onClick={() => { setActiveTab('dashboard'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === 'dashboard' 
                  ? darkMode ? 'bg-indigo-600 text-white shadow-lg' : 'bg-indigo-500 text-white shadow-lg'
                  : darkMode ? 'text-gray-400 hover:bg-gray-700 hover:text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Home size={20} />
              <span className="font-semibold">Dashboard</span>
            </button>
            
            <button 
              onClick={() => { setActiveTab('assignments'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === 'assignments' 
                  ? darkMode ? 'bg-indigo-600 text-white shadow-lg' : 'bg-indigo-500 text-white shadow-lg'
                  : darkMode ? 'text-gray-400 hover:bg-gray-700 hover:text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <FileText size={20} />
              <span className="font-semibold">Assignments</span>
            </button>
            
            <button 
              onClick={() => { setActiveTab('exams'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === 'exams' 
                  ? darkMode ? 'bg-indigo-600 text-white shadow-lg' : 'bg-indigo-500 text-white shadow-lg'
                  : darkMode ? 'text-gray-400 hover:bg-gray-700 hover:text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <GraduationCap size={20} />
              <span className="font-semibold">Exams & Syllabus</span>
            </button>
            
            <button 
              onClick={() => { setActiveTab('resources'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === 'resources' 
                  ? darkMode ? 'bg-indigo-600 text-white shadow-lg' : 'bg-indigo-500 text-white shadow-lg'
                  : darkMode ? 'text-gray-400 hover:bg-gray-700 hover:text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Library size={20} />
              <span className="font-semibold">Resources</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8">
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'assignments' && renderAssignments()}
          {activeTab === 'exams' && renderExamsAndSyllabus()}
          {activeTab === 'resources' && renderResources()}
        </main>
      </div>

      {/* Modals */}
      <Modal show={showAssignmentModal} onClose={() => setShowAssignmentModal(false)} title="Add New Assignment">
        <div className="space-y-4">
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Title *</label>
            <input 
              type="text"
              value={assignmentForm.title}
              onChange={(e) => setAssignmentForm({...assignmentForm, title: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-indigo-500 outline-none transition-all duration-200`}
              placeholder="e.g., Math Homework Chapter 5"
            />
          </div>
          
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Subject</label>
            <input 
              type="text"
              value={assignmentForm.subject}
              onChange={(e) => setAssignmentForm({...assignmentForm, subject: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-indigo-500 outline-none transition-all duration-200`}
              placeholder="e.g., Mathematics"
            />
          </div>
          
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Deadline *</label>
            <input 
              type="datetime-local"
              value={assignmentForm.deadline}
              onChange={(e) => setAssignmentForm({...assignmentForm, deadline: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-indigo-500 outline-none transition-all duration-200`}
            />
          </div>
          
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Notes</label>
            <textarea 
              value={assignmentForm.notes}
              onChange={(e) => setAssignmentForm({...assignmentForm, notes: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-indigo-500 outline-none transition-all duration-200`}
              rows="3"
              placeholder="Additional notes or reminders..."
            />
          </div>
          
          <button 
            onClick={addAssignment}
            className={`w-full ${darkMode ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-indigo-500 hover:bg-indigo-600'} text-white py-3 rounded-lg font-semibold transition-colors duration-200 shadow-md`}
          >
            Add Assignment
          </button>
        </div>
      </Modal>

      <Modal show={showExamModal} onClose={() => setShowExamModal(false)} title="Add New Exam">
        <div className="space-y-4">
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Exam Title *</label>
            <input 
              type="text"
              value={examForm.title}
              onChange={(e) => setExamForm({...examForm, title: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-purple-500 outline-none transition-all duration-200`}
              placeholder="e.g., Midterm Exam"
            />
          </div>
          
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Subject</label>
            <input 
              type="text"
              value={examForm.subject}
              onChange={(e) => setExamForm({...examForm, subject: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-purple-500 outline-none transition-all duration-200`}
              placeholder="e.g., Physics"
            />
          </div>
          
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Exam Date *</label>
            <input 
              type="datetime-local"
              value={examForm.date}
              onChange={(e) => setExamForm({...examForm, date: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-purple-500 outline-none transition-all duration-200`}
            />
          </div>
          
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topics Covered</label>
            <textarea 
              value={examForm.topics}
              onChange={(e) => setExamForm({...examForm, topics: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-purple-500 outline-none transition-all duration-200`}
              rows="3"
              placeholder="List topics that will be covered in the exam..."
            />
          </div>
          
          <button 
            onClick={addExam}
            className={`w-full ${darkMode ? 'bg-purple-600 hover:bg-purple-700' : 'bg-purple-500 hover:bg-purple-600'} text-white py-3 rounded-lg font-semibold transition-colors duration-200 shadow-md`}
          >
            Add Exam
          </button>
        </div>
      </Modal>

      <Modal show={showSyllabusModal} onClose={() => setShowSyllabusModal(false)} title="Add Syllabus Topic">
        <div className="space-y-4">
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Subject *</label>
            <input 
              type="text"
              value={syllabusForm.subject}
              onChange={(e) => setSyllabusForm({...syllabusForm, subject: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-green-500 outline-none transition-all duration-200`}
              placeholder="e.g., Computer Science"
            />
          </div>
          
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic *</label>
            <input 
              type="text"
              value={syllabusForm.topic}
              onChange={(e) => setSyllabusForm({...syllabusForm, topic: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-green-500 outline-none transition-all duration-200`}
              placeholder="e.g., Data Structures - Arrays & Linked Lists"
            />
          </div>
          
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Initial Progress (%)</label>
            <input 
              type="number"
              min="0"
              max="100"
              value={syllabusForm.progress}
              onChange={(e) => setSyllabusForm({...syllabusForm, progress: parseInt(e.target.value) || 0})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-green-500 outline-none transition-all duration-200`}
            />
          </div>
          
          <button 
            onClick={addSyllabusItem}
            className={`w-full ${darkMode ? 'bg-green-600 hover:bg-green-700' : 'bg-green-500 hover:bg-green-600'} text-white py-3 rounded-lg font-semibold transition-colors duration-200 shadow-md`}
          >
            Add Topic
          </button>
        </div>
      </Modal>

      <Modal show={showResourceModal} onClose={() => setShowResourceModal(false)} title="Add Resource">
        <div className="space-y-4">
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Title *</label>
            <input 
              type="text"
              value={resourceForm.title}
              onChange={(e) => setResourceForm({...resourceForm, title: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-orange-500 outline-none transition-all duration-200`}
              placeholder="e.g., Introduction to Algorithms"
            />
          </div>
          
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Subject</label>
            <input 
              type="text"
              value={resourceForm.subject}
              onChange={(e) => setResourceForm({...resourceForm, subject: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-orange-500 outline-none transition-all duration-200`}
              placeholder="e.g., Algorithms"
            />
          </div>
          
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Type</label>
            <select 
              value={resourceForm.type}
              onChange={(e) => setResourceForm({...resourceForm, type: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-orange-500 outline-none transition-all duration-200`}
            >
              <option value="book">Book / PDF</option>
              <option value="ppt">PPT Notes</option>
            </select>
          </div>
          
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>URL / Link *</label>
            <input 
              type="url"
              value={resourceForm.url}
              onChange={(e) => setResourceForm({...resourceForm, url: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-orange-500 outline-none transition-all duration-200`}
              placeholder="https://example.com/resource.pdf"
            />
          </div>
          
          <div>
            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Description</label>
            <textarea 
              value={resourceForm.description}
              onChange={(e) => setResourceForm({...resourceForm, description: e.target.value})}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:ring-2 focus:ring-orange-500 outline-none transition-all duration-200`}
              rows="3"
              placeholder="Brief description of the resource..."
            />
          </div>
          
          <button 
            onClick={addResource}
            className={`w-full ${darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-orange-500 hover:bg-orange-600'} text-white py-3 rounded-lg font-semibold transition-colors duration-200 shadow-md`}
          >
            Add Resource
          </button>
        </div>
      </Modal>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&display=swap');
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out;
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: ${darkMode ? '#1f2937' : '#f3f4f6'};
        }
        
        ::-webkit-scrollbar-thumb {
          background: ${darkMode ? '#4b5563' : '#d1d5db'};
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: ${darkMode ? '#6b7280' : '#9ca3af'};
        }
      `}</style>
    </div>
  );
};

export default StudyPlanner;