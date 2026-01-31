
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import { Document as DocType, Message, Avatars } from './types';
import { analyzeDocument, getRAGAnswer } from './services/geminiService';
// Fix: Added Sparkles to the lucide-react imports
import { FileUp, X, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [documents, setDocuments] = useState<DocType[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [avatars, setAvatars] = useState<Avatars>(() => {
    const saved = localStorage.getItem('app_avatars');
    return saved ? JSON.parse(saved) : { user: null, ai: null };
  });

  const [uploadStatus, setUploadStatus] = useState<{ type: 'idle' | 'loading' | 'success' | 'error'; message: string }>({
    type: 'idle',
    message: ''
  });

  useEffect(() => {
    localStorage.setItem('app_avatars', JSON.stringify(avatars));
  }, [avatars]);

  const activeDoc = documents.find(d => d.id === activeDocId) || null;

  const handleUpdateAvatars = (type: 'user' | 'ai', base64: string) => {
    setAvatars(prev => ({ ...prev, [type]: base64 }));
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadStatus({ type: 'loading', message: 'Reading your material carefully...' });
    
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result?.toString().split(',')[1];
        if (!base64) return;

        const newDoc: DocType = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          type: file.type,
          size: file.size,
          uploadDate: Date.now(),
          base64: base64
        };

        const content = await analyzeDocument(newDoc);
        newDoc.content = content;

        setDocuments(prev => [...prev, newDoc]);
        setActiveDocId(newDoc.id);
        setUploadStatus({ type: 'success', message: 'Ready to teach you!' });
        
        const botMsg: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: `I've finished reading **${file.name}**. It's quite interesting! Feel free to ask me anything about it, and I'll help you understand it.`,
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, botMsg]);

        setTimeout(() => {
          setShowUploadModal(false);
          setUploadStatus({ type: 'idle', message: '' });
        }, 1200);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      setUploadStatus({ type: 'error', message: "I'm sorry, I couldn't open that file. Could you try again?" });
    }
  };

  const handleDeleteDoc = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
    if (activeDocId === id) setActiveDocId(null);
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const contextDocs = activeDoc ? [activeDoc] : documents;
      const response = await getRAGAnswer(text, messages, contextDocs);
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-950 text-slate-200">
      <Sidebar 
        documents={documents} 
        onUpload={() => setShowUploadModal(true)} 
        onSelect={setActiveDocId}
        onDelete={handleDeleteDoc}
        activeId={activeDocId}
        avatars={avatars}
        onUpdateAvatars={handleUpdateAvatars}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <main className="flex-1 h-full overflow-hidden flex flex-col">
        <ChatInterface 
          messages={messages} 
          onSendMessage={handleSendMessage} 
          isLoading={isLoading}
          activeDoc={activeDoc}
          avatars={avatars}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />
      </main>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center">
                  <FileUp className="text-indigo-500" size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-100">Add Study Material</h3>
              </div>
              <button 
                onClick={() => setShowUploadModal(false)}
                className="p-2 hover:bg-slate-800 rounded-2xl text-slate-500 transition-all active:scale-90"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-10">
              {uploadStatus.type === 'idle' ? (
                <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-800 rounded-3xl py-14 px-8 group hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all cursor-pointer">
                  <div className="w-20 h-20 bg-slate-800 rounded-[2rem] flex items-center justify-center mb-8 border border-slate-700 group-hover:bg-indigo-600/10 group-hover:border-indigo-500/30 transition-all shadow-inner">
                    <FileUp className="text-slate-400 group-hover:text-indigo-400 transition-all" size={40} />
                  </div>
                  <h4 className="text-slate-100 font-bold text-lg mb-3">Choose a File</h4>
                  <p className="text-slate-500 text-sm text-center mb-10 max-w-xs leading-relaxed">
                    Upload your books, notes, or PDFs. Your teacher will read them instantly.
                  </p>
                  <label className="cursor-pointer bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-4 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-500/30 active:scale-95">
                    Select from Gallery
                    <input type="file" className="hidden" accept=".pdf,image/*" onChange={handleFileUpload} />
                  </label>
                </div>
              ) : (
                <div className="flex flex-col items-center py-12 text-center">
                  {uploadStatus.type === 'loading' && (
                    <div className="relative">
                      <div className="w-20 h-20 border-4 border-indigo-600/20 border-t-indigo-500 rounded-full animate-spin mb-8 shadow-lg shadow-indigo-500/10"></div>
                      <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-400 animate-pulse" size={24} />
                    </div>
                  )}
                  {uploadStatus.type === 'success' && (
                    <div className="w-20 h-20 bg-green-500/10 text-green-500 rounded-[2rem] flex items-center justify-center mb-8 border border-green-500/20 shadow-lg shadow-green-500/5">
                      <CheckCircle2 size={48} />
                    </div>
                  )}
                  {uploadStatus.type === 'error' && (
                    <div className="w-20 h-20 bg-red-500/10 text-red-500 rounded-[2rem] flex items-center justify-center mb-8 border border-red-500/20 shadow-lg shadow-red-500/5">
                      <AlertCircle size={48} />
                    </div>
                  )}
                  <h4 className="text-slate-100 font-bold text-2xl mb-3">
                    {uploadStatus.type === 'loading' ? 'Reading...' : 
                     uploadStatus.type === 'success' ? 'All Done!' : 'Something happened'}
                  </h4>
                  <p className="text-slate-400 text-sm max-w-xs">{uploadStatus.message}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
