
import React, { useRef } from 'react';
import { Document, Avatars } from '../types';
import { FileText, Plus, Trash2, GraduationCap, Search, Camera, X } from 'lucide-react';

interface SidebarProps {
  documents: Document[];
  onUpload: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  activeId: string | null;
  avatars: Avatars;
  onUpdateAvatars: (type: 'user' | 'ai', base64: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  documents, onUpload, onSelect, onDelete, activeId, avatars, onUpdateAvatars, isOpen, onClose 
}) => {
  const userFileRef = useRef<HTMLInputElement>(null);
  const aiFileRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (type: 'user' | 'ai', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result?.toString();
        if (base64) onUpdateAvatars(type, base64);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <div className={`fixed inset-y-0 left-0 w-80 bg-slate-900 border-r border-slate-800 z-50 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } flex flex-col h-full overflow-hidden shadow-2xl lg:shadow-none`}>
        
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <GraduationCap className="text-white w-6 h-6" />
              </div>
              <div>
                <h1 className="font-bold text-lg text-slate-100 leading-tight">Personal Teacher</h1>
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Premium Portal</p>
              </div>
            </div>
            <button onClick={onClose} className="lg:hidden p-2 text-slate-400 hover:text-white">
              <X size={20} />
            </button>
          </div>

          <button 
            onClick={() => { onUpload(); onClose(); }}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 transition-all text-white py-3 rounded-xl shadow-lg shadow-indigo-500/20 font-semibold text-sm"
          >
            <Plus size={18} />
            Add Learning Material
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-6 scrollbar-hide">
          <div className="flex items-center gap-2 mb-4 px-2">
            <Search size={14} className="text-slate-500" />
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Your Library</span>
            <span className="ml-auto bg-slate-800 text-slate-400 text-[10px] px-2 py-0.5 rounded-full">
              {documents.length}
            </span>
          </div>

          <div className="space-y-2">
            {documents.length === 0 ? (
              <div className="text-center py-10 px-4 bg-slate-800/30 rounded-2xl border border-dashed border-slate-800">
                <FileText className="mx-auto text-slate-700 mb-3" size={32} />
                <p className="text-slate-500 text-xs leading-relaxed">No materials yet.<br/>Upload a book to start learning.</p>
              </div>
            ) : (
              documents.map((doc) => (
                <div 
                  key={doc.id}
                  onClick={() => { onSelect(doc.id); onClose(); }}
                  className={`group relative flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                    activeId === doc.id ? 'bg-indigo-600/10 border border-indigo-500/50' : 'hover:bg-slate-800 border border-transparent'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${activeId === doc.id ? 'bg-indigo-600' : 'bg-slate-800'}`}>
                    <FileText size={18} className={activeId === doc.id ? 'text-white' : 'text-slate-400'} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`text-sm font-medium truncate ${activeId === doc.id ? 'text-indigo-400' : 'text-slate-300'}`}>
                      {doc.name}
                    </h4>
                    <p className="text-[10px] text-slate-500">{(doc.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onDelete(doc.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 hover:text-red-400 text-slate-500 rounded-lg transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Avatar Settings Section */}
        <div className="p-6 border-t border-slate-800 bg-slate-900/50">
          <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Profile Settings</h3>
          <div className="flex flex-col gap-4">
            {/* User Avatar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative group">
                  <div className="w-10 h-10 rounded-full bg-slate-800 border-2 border-slate-700 overflow-hidden">
                    {avatars.user ? (
                      <img src={avatars.user} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs">Me</div>
                    )}
                  </div>
                  <button 
                    onClick={() => userFileRef.current?.click()}
                    className="absolute -bottom-1 -right-1 bg-indigo-600 p-1 rounded-full text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Camera size={10} />
                  </button>
                  <input type="file" ref={userFileRef} className="hidden" accept="image/*" onChange={(e) => handleAvatarChange('user', e)} />
                </div>
                <span className="text-xs font-medium text-slate-300">Your Photo</span>
              </div>
            </div>

            {/* AI Avatar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative group">
                  <div className="w-10 h-10 rounded-full bg-indigo-900/30 border-2 border-indigo-500/30 overflow-hidden">
                    {avatars.ai ? (
                      <img src={avatars.ai} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-indigo-400 text-[10px]">AI</div>
                    )}
                  </div>
                  <button 
                    onClick={() => aiFileRef.current?.click()}
                    className="absolute -bottom-1 -right-1 bg-purple-600 p-1 rounded-full text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Camera size={10} />
                  </button>
                  <input type="file" ref={aiFileRef} className="hidden" accept="image/*" onChange={(e) => handleAvatarChange('ai', e)} />
                </div>
                <span className="text-xs font-medium text-slate-300">Teacher's Photo</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
