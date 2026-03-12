import { useEffect } from 'react';
import { BookOpen, Settings, LogOut, Plus, Trash2 } from 'lucide-react';
import { ConversationList } from './ConversationList';
import { DocumentUploader } from './DocumentUploader';
import { DocumentList } from './DocumentList';
import { useDocuments } from '@/hooks/useDocuments';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/contexts/AuthContext';
import { useChat } from '@/contexts/ChatContext';

export const Sidebar = () => {
  const { documents, isLoading: docsLoading, uploadDocument, deleteDocument, refreshDocuments } = useDocuments();
  const { user, logout } = useAuth();
  const { clearMessages, deleteHistory, isLoading: chatLoading } = useChat();

  useEffect(() => {
    refreshDocuments();
  }, [refreshDocuments]);

  const isLoading = docsLoading || chatLoading;

  return (
    <aside className="w-80 h-screen flex flex-col bg-sidebar/50 backdrop-blur-xl border-r border-sidebar-border shadow-2xl relative z-10 animate-slide-in-left">
      {/* Brand Section */}
      <div className="p-6 flex items-center gap-4 group">
        <div className="w-11 h-11 rounded-2xl bg-gradient-premium flex items-center justify-center shadow-lg shadow-primary/20 rotate-0 group-hover:rotate-6 transition-transform duration-500">
          <BookOpen className="w-6 h-6 text-primary-foreground drop-shadow-sm" />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight gradient-text">DocBrain GPT</h1>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold opacity-70">Document Intelligence</p>
        </div>
      </div>

      <div className="px-4 pb-4">
        <button 
          onClick={clearMessages}
          className="w-full flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-primary bg-gradient-premium text-slate-950 hover:scale-[1.02] active:scale-95 transition-all duration-300 shadow-xl shadow-primary/20 font-bold text-sm tracking-wide"
        >
          <Plus className="w-5 h-5 stroke-[2.5px]" />
          NEW SESSION
        </button>
      </div>

      <div className="mx-6 border-t border-white/5" />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-0 px-2">
        <div className="flex-1 overflow-y-auto chat-scrollbar py-6 space-y-8">
          <div className="space-y-4">
            <ConversationList />
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-4">
              <span className="text-[10px] uppercase tracking-[0.2em] font-black text-white/20">Stored Assets</span>
              <div className="flex-1 h-[1px] bg-white/5" />
            </div>
            <DocumentList
              documents={documents}
              onDelete={deleteDocument}
              isLoading={isLoading}
            />
            <div className="px-2">
              <DocumentUploader onUpload={uploadDocument} isLoading={isLoading} />
            </div>
          </div>
        </div>
      </div>

      {/* Control Footer */}
      <div className="p-4 bg-sidebar/30 backdrop-blur-md border-t border-sidebar-border/50 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl hover:bg-white/5 transition-all group">
            <Settings className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
            <span className="text-[10px] font-medium text-muted-foreground">Config</span>
          </button>
          <button 
            onClick={deleteHistory}
            className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl hover:bg-destructive/10 transition-all group"
          >
            <Trash2 className="w-5 h-5 text-muted-foreground group-hover:text-destructive transition-colors" />
            <span className="text-[10px] font-medium text-muted-foreground text-center">Flush History</span>
          </button>
        </div>
        
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-muted-foreground hover:text-white hover:bg-white/5 transition-all border border-transparent hover:border-white/5"
        >
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center overflow-hidden border border-white/10">
            <div className="w-full h-full bg-gradient-premium opacity-50" />
          </div>
          <div className="flex-1 text-left truncate">
            <p className="text-xs font-bold text-foreground">@{user?.username || 'user'}</p>
            <p className="text-[10px] opacity-60">Sign Out</p>
          </div>
          <LogOut className="w-4 h-4 opacity-50" />
        </button>
      </div>
    </aside>
  );
};
