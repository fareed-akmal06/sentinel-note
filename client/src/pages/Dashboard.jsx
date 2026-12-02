import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../api/axios';
import { 
  LogOut, Plus, Sparkles, Tag, Layers, Trash2, Edit3, 
  Save, Search, X, CheckCircle2, AlertCircle, Shield, FileText 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Flashcard from '../components/Flashcard';
import Skeleton from '../components/Skeleton';

export default function Dashboard() {
  const { logout } = useContext(AuthContext);
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  
  // Form & Editing state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState(null);

  // Loading & Toast states
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [flashcards, setFlashcards] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await API.get('/notes');
      setNotes(res.data);
    } catch (err) {
      showToast('Failed to fetch notes', 'error');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    try {
      setLoading(true);
      const res = await API.post('/notes', { title, content });

      const createdNote = {
        ...res.data,
        content: content 
      };

      setNotes([createdNote, ...notes]);
      setSelectedNote(createdNote);
      setTitle('');
      setContent('');
      showToast('Note created successfully!');
    } catch (err) {
      showToast('Failed to create note', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStartEdit = () => {
    setEditTitle(selectedNote.title);
    setEditContent(selectedNote.content);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setEditTitle(selectedNote.title);
    setEditContent(selectedNote.content);
    setIsEditing(false);
  };

  const handleSaveEdit = async () => {
  try {
    setLoading(true);
    
    const res = await API.put(`/notes/${selectedNote._id}`, {
      title: editTitle,
      content: editContent
    });

    const updatedNoteData = res.data?.note || res.data;

    if (!updatedNoteData) {
      throw new Error("Backend response missing note object");
    }

    // Safely merge state to preserve plain text fields (like aiSummary)
    const updatedNote = {
      ...selectedNote,
      ...updatedNoteData,
      title: editTitle,
      content: editContent
    };

    setSelectedNote(updatedNote);
    setNotes(prevNotes =>
      prevNotes.map(n => (n._id === selectedNote._id ? updatedNote : n))
    );

    setIsEditing(false);
    showToast('Note updated successfully!');
  } catch (err) {
    showToast(err.response?.data?.message || err.message || 'Failed to update note', 'error');
  } finally {
    setLoading(false);
  }
};

  const handleDeleteNote = async (id) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    try {
      await API.delete(`/notes/${id}`);
      setNotes(notes.filter(n => n._id !== id));
      if (selectedNote?._id === id) {
        setSelectedNote(null);
        setFlashcards(null);
      }
      showToast('Note deleted');
    } catch (err) {
      showToast('Failed to delete note', 'error');
    }
  };

  // AI Actions
  const handleSummarize = async () => {
    if (!selectedNote) return;
    try {
      setAiLoading(true);
      const res = await API.post(`/notes/${selectedNote._id}/summarize`);
      
      const updatedNote = {
        ...selectedNote,
        ...res.data.note,
        content: selectedNote.content // Keep local plain text intact
      };

      setSelectedNote(res.data.note);
      setNotes(notes.map(n => n._id === selectedNote._id ? res.data.note : n));
      showToast('AI Summary generated!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to generate summary', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAutoTag = async () => {
    if (!selectedNote) return;
    try {
      setAiLoading(true);
      const res = await API.post(`/notes/${selectedNote._id}/tags`);

      const updatedNote = {
        ...selectedNote,
        ...res.data.note,
        content: selectedNote.content // Keep local plain text intact
      };

      setSelectedNote(res.data.note);
      setNotes(notes.map(n => n._id === selectedNote._id ? res.data.note : n));
      showToast('Auto-tags generated!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to generate tags', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleGetFlashcards = async () => {
    if (!selectedNote) return;
    try {
      setAiLoading(true);
      const res = await API.get(`/notes/${selectedNote._id}/flashcards`);
      setFlashcards(res.data.flashcards);
      showToast('Study flashcards generated!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to generate flashcards', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const allTags = Array.from(new Set(notes.flatMap(n => n.tags || [])));

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          note.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = selectedTag ? note.tags?.includes(selectedTag) : true;
    return matchesSearch && matchesTag;
  });

  return (
    <div className="h-screen w-screen bg-[#0b0f19] text-slate-100 flex flex-col overflow-hidden font-sans">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl border shadow-xl text-sm font-medium ${
              toast.type === 'error' 
                ? 'bg-rose-950/90 border-rose-800 text-rose-200' 
                : 'bg-emerald-950/90 border-emerald-700 text-emerald-100'
            }`}
          >
            {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} className="text-emerald-400" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="h-16 bg-[#111827] border-b border-slate-800/80 px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-center justify-center text-emerald-400">
            <Shield size={18} />
          </div>
          <h1 className="text-base font-bold text-slate-100 tracking-wide">
            Sentinel <span className="text-emerald-400">Note</span>
          </h1>
        </div>
        <button 
          onClick={logout} 
          className="flex items-center gap-2 text-slate-400 hover:text-emerald-400 transition text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-800 hover:border-emerald-500/30 bg-slate-900"
        >
          <LogOut size={14} /> Logout
        </button>
      </header>

      {/* Main Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 bg-[#0f172a]/60 border-r border-slate-800/80 p-4 flex flex-col gap-4 shrink-0 overflow-y-auto">
          <button 
            onClick={() => { setSelectedNote(null); setIsEditing(false); setFlashcards(null); }}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-slate-950 py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-wider transition shadow-md shadow-emerald-950/40"
          >
            <Plus size={16} /> New Note
          </button>

          {/* Search Box */}
          <div className="relative flex items-center">
            <Search size={15} className="absolute left-3 text-slate-500 pointer-events-none" />
            <input 
              type="text" 
              placeholder="Search notes..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#0b0f19] border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          {/* Tag Filter Pills */}
          {allTags.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Filter by Tag</span>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pt-0.5">
                {selectedTag && (
                  <button 
                    onClick={() => setSelectedTag(null)} 
                    className="bg-slate-800 text-slate-300 text-[10px] px-2 py-0.5 rounded-md flex items-center gap-1 border border-slate-700"
                  >
                    Clear <X size={10} />
                  </button>
                )}
                {allTags.map((tag, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                    className={`text-[10px] px-2 py-0.5 rounded-md font-mono transition ${
                      selectedTag === tag 
                        ? 'bg-emerald-500 text-slate-950 font-bold' 
                        : 'bg-slate-800/80 text-emerald-400/90 border border-emerald-900/40 hover:border-emerald-600'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Note List */}
          <div className="space-y-2 flex-1 overflow-y-auto pr-0.5">
            {initialLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : filteredNotes.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No matching notes.</p>
            ) : (
              filteredNotes.map((note) => (
                <div
                  key={note._id}
                  onClick={() => { setSelectedNote(note); setIsEditing(false); setFlashcards(null); }}
                  className={`p-3.5 rounded-xl cursor-pointer border transition text-left ${
                    selectedNote?._id === note._id 
                      ? 'bg-slate-800/90 border-emerald-500/80 shadow-md' 
                      : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <h3 className="font-semibold text-xs truncate text-slate-100">{note.title}</h3>
                  <p className="text-[11px] text-slate-400 truncate mt-1 leading-relaxed">{note.content}</p>
                  {note.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {note.tags.map((tag, idx) => (
                        <span key={idx} className="bg-emerald-950/60 text-emerald-400 font-mono text-[9px] px-1.5 py-0.5 rounded border border-emerald-900/50">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Content View */}
        <main className="flex-1 p-8 overflow-y-auto flex flex-col gap-6 text-left">
          {selectedNote ? (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="space-y-6 max-w-5xl"
            >
              {/* Note Header & Actions Toolbar */}
              <div className="flex justify-between items-start border-b border-slate-800 pb-4 gap-4">
                {isEditing ? (
                  <input 
                    type="text" 
                    value={editTitle} 
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="text-xl font-bold bg-slate-900 border border-emerald-500/50 rounded-xl px-3 py-1.5 focus:outline-none text-slate-100 w-full"
                  />
                ) : (
                  <div>
                    <h2 className="text-2xl font-bold text-slate-100">{selectedNote.title}</h2>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {selectedNote.tags?.map((tag, idx) => (
                        <span key={idx} className="bg-emerald-950/80 text-emerald-300 font-mono text-xs px-2 py-0.5 rounded-md border border-emerald-800/60">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2 shrink-0">
                  {isEditing ? (
                    <>
                      <button 
                        onClick={handleSaveEdit}
                        disabled={loading}
                        className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition"
                      >
                        <Save size={14} /> Save
                      </button>

                      {/* Cancel Button */}
                      <button 
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={loading}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition border border-slate-700"
                      >
                        <X size={14} /> Cancel
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={handleStartEdit}
                      className="bg-slate-900 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 text-slate-300 transition"
                    >
                      <Edit3 size={14} className="text-emerald-400" /> Edit
                    </button>
                  )}

                  <button 
                    disabled={aiLoading}
                    onClick={handleSummarize} 
                    className="bg-slate-900 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 text-slate-300 transition disabled:opacity-50"
                  >
                    <Sparkles size={14} className="text-amber-400" /> Summarize
                  </button>
                  <button 
                    disabled={aiLoading}
                    onClick={handleAutoTag} 
                    className="bg-slate-900 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 text-slate-300 transition disabled:opacity-50"
                  >
                    <Tag size={14} className="text-cyan-400" /> Auto-Tag
                  </button>
                  <button 
                    disabled={aiLoading}
                    onClick={handleGetFlashcards} 
                    className="bg-slate-900 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 text-slate-300 transition disabled:opacity-50"
                  >
                    <Layers size={14} className="text-emerald-400" /> Flashcards
                  </button>
                  <button 
                    onClick={() => handleDeleteNote(selectedNote._id)}
                    className="bg-rose-950/30 hover:bg-rose-900/50 border border-rose-900/50 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 text-rose-300 transition"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>

              {/* AI Loading State */}
              {aiLoading && (
                <div className="space-y-2">
                  <p className="text-xs text-emerald-400 flex items-center gap-2 font-medium">
                    <Sparkles size={14} className="animate-spin" /> Gemini AI processing note...
                  </p>
                  <Skeleton className="h-20 w-full rounded-2xl" />
                </div>
              )}

              {/* AI Summary Banner */}
              {!aiLoading && selectedNote.aiSummary && (
                <div className="bg-emerald-950/30 border border-emerald-500/30 p-5 rounded-2xl">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Sparkles size={13} /> AI Summary
                  </h4>
                  <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">{selectedNote.aiSummary}</p>
                </div>
              )}

              {/* Content Body */}
              {isEditing ? (
                <textarea 
                  rows={12} 
                  value={editContent} 
                  onChange={(e) => setEditContent(e.target.value)} 
                  className="w-full p-4 bg-slate-900 border border-slate-800 rounded-2xl focus:outline-none focus:border-emerald-500 text-slate-100 font-mono text-xs leading-relaxed"
                />
              ) : (
                <div className="bg-slate-900/50 border border-slate-800/80 p-6 rounded-2xl text-slate-200 leading-relaxed whitespace-pre-wrap text-sm">
                  {selectedNote.content}
                </div>
              )}

              {/* Flashcards */}
              {flashcards && (
                <div className="space-y-4 pt-6 border-t border-slate-800">
                  <h3 className="text-base font-bold flex items-center gap-2 text-emerald-400">
                    <Layers size={18} /> Generated Flashcards
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {flashcards.map((card, idx) => (
                      <Flashcard 
                        key={idx} 
                        index={idx} 
                        question={card.question} 
                        answer={card.answer} 
                      />
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            /* Create Note Form */
            <form onSubmit={handleCreateNote} className="max-w-2xl w-full space-y-5 my-auto mx-auto bg-slate-900/60 border border-slate-800/80 p-8 rounded-2xl shadow-xl">
              <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                <div className="w-9 h-9 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-center text-emerald-400">
                  <FileText size={18} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-100">Create New Note</h2>
                  <p className="text-xs text-slate-400">Write your thoughts or knowledge base entry</p>
                </div>
              </div>

              <div className="space-y-4 text-left">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Title</label>
                  <input 
                    type="text" 
                    placeholder="Note Title..." 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    className="w-full p-3 bg-[#0b0f19] border border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500 text-xs text-slate-100 placeholder-slate-600 transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Content</label>
                  <textarea 
                    rows={8} 
                    placeholder="Write or paste your note content here..." 
                    value={content} 
                    onChange={(e) => setContent(e.target.value)} 
                    className="w-full p-3 bg-[#0b0f19] border border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500 text-xs text-slate-100 placeholder-slate-600 resize-none transition"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-slate-950 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-md shadow-emerald-950/40 disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Note'}
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}