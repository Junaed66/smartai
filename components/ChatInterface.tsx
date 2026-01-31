
import React, { useState, useRef, useEffect } from 'react';
import { Message, Document, Avatars } from '../types';
import { Send, User, Sparkles, Loader2, Menu, GraduationCap } from 'lucide-react';

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  activeDoc: Document | null;
  avatars: Avatars;
  onOpenSidebar: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  messages, onSendMessage, isLoading, activeDoc, avatars, onOpenSidebar 
}) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 relative">
      {/* Header */}
      <div className="h-16 border-b border-slate-800 flex items-center justify-between px-4 lg:px-6 glass-effect sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button 
            onClick={onOpenSidebar}
            className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white transition-colors"
          >
            <Menu size={24} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse hidden sm:block"></div>
            <h2 className="text-sm font-semibold text-slate-200 truncate max-w-[150px] sm:max-w-none">
              {activeDoc ? `Learning: ${activeDoc.name}` : 'Personal Teacher Chat'}
            </h2>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-3 px-3 py-1 bg-slate-900 border border-slate-800 rounded-full">
          <div className="w-6 h-6 rounded-full overflow-hidden border border-indigo-500/50">
             {avatars.ai ? <img src={avatars.ai} className="w-full h-full object-cover" /> : <div className="bg-indigo-600 w-full h-full flex items-center justify-center text-[8px] text-white">AI</div>}
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Human Intelligence</span>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6 scroll-smooth">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto py-10">
            <div className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center mb-8 border border-slate-800 shadow-2xl relative">
              <GraduationCap className="text-indigo-400" size={40} />
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center animate-bounce shadow-lg">
                <Sparkles className="text-white" size={12} />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-slate-100 mb-3 tracking-tight">Hello! I'm your Teacher.</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-8 px-4">
              I'm here to help you study. Upload any book or PDF, and I'll explain everything to you in a way that's easy to understand.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full px-4">
              {['Explain this concept simply', 'Summarize the last page', 'What are the key themes?', 'Test my knowledge'].map((hint) => (
                <button 
                  key={hint}
                  onClick={() => setInput(hint)}
                  className="p-4 text-xs font-medium text-slate-400 bg-slate-900/50 border border-slate-800 rounded-2xl hover:bg-slate-800 hover:text-indigo-400 hover:border-indigo-500/50 transition-all text-left shadow-sm"
                >
                  {hint}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <div key={m.id} className={`flex gap-3 lg:gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 rounded-2xl flex-shrink-0 flex items-center justify-center shadow-lg overflow-hidden border ${
                m.role === 'user' ? 'bg-indigo-600 border-indigo-400/50' : 'bg-slate-800 border-slate-700'
              }`}>
                {m.role === 'user' ? (
                  avatars.user ? <img src={avatars.user} className="w-full h-full object-cover" /> : <User size={20} className="text-white" />
                ) : (
                  avatars.ai ? <img src={avatars.ai} className="w-full h-full object-cover" /> : <GraduationCap size={20} className="text-indigo-400" />
                )}
              </div>
              <div className={`max-w-[85%] sm:max-w-[75%] p-4 rounded-2xl ${
                m.role === 'user' 
                  ? 'bg-indigo-600 text-white shadow-indigo-500/20' 
                  : 'bg-slate-900 border border-slate-800 text-slate-200 shadow-xl'
              }`}>
                <div className="prose prose-invert prose-sm max-w-none leading-relaxed">
                  {m.content}
                </div>
                <div className={`mt-2 text-[9px] font-medium opacity-60 ${m.role === 'user' ? 'text-right' : ''}`}>
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center border border-slate-700">
               {avatars.ai ? <img src={avatars.ai} className="w-full h-full object-cover rounded-2xl" /> : <Loader2 className="text-indigo-400 animate-spin" size={20} />}
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-2">
                <span className="text-xs text-slate-500 font-medium">Thinking...</span>
                <div className="flex gap-1">
                  <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce"></div>
                  <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 lg:p-6 bg-slate-950/80 backdrop-blur-md border-t border-slate-800">
        <form onSubmit={handleSubmit} className="relative max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder={activeDoc ? "Ask your teacher about this..." : "Ask me anything to start learning..."}
            className="w-full bg-slate-900 border border-slate-800 text-slate-200 pl-5 pr-14 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all shadow-2xl placeholder-slate-600 text-sm"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-2 bottom-2 w-11 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white rounded-xl flex items-center justify-center transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
          >
            <Send size={18} />
          </button>
        </form>
        <p className="text-[10px] text-center text-slate-600 mt-4 tracking-tight">
          Your Personal Teacher uses advanced AI to assist. Always verify important facts.
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;
