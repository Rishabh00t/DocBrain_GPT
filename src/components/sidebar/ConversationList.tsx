import React from 'react';
import { MessageSquare, Trash2, Clock } from 'lucide-react';
import { useChat, Conversation } from '@/contexts/ChatContext';
import { cn } from '@/lib/utils';

export const ConversationList: React.FC = () => {
  const { conversations, activeConversationId, switchConversation, deleteConversation, isLoading } = useChat();

  if (conversations.length === 0) {
    return (
      <div className="px-4 py-8 text-center">
        <div className="w-12 h-12 rounded-full bg-secondary/30 flex items-center justify-center mx-auto mb-3">
          <MessageSquare className="w-6 h-6 text-muted-foreground/50" />
        </div>
        <p className="text-xs text-muted-foreground">No recent chats yet</p>
      </div>
    );
  }

  return (
    <div className="px-1 py-4 space-y-1.5">
      <div className="px-4 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Clock className="w-3.5 h-3.5 text-primary/70" />
          <span className="text-[10px] uppercase tracking-[0.2em] font-black text-muted-foreground/50">History Flow</span>
        </div>
        <div className="flex gap-1">
          <div className="w-1 h-1 rounded-full bg-primary/20" />
          <div className="w-1 h-1 rounded-full bg-primary/40" />
          <div className="w-1 h-1 rounded-full bg-primary/60" />
        </div>
      </div>
      
      {conversations.map((conv) => (
        <div
          key={conv._id}
          className={cn(
            "group relative flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-500 cursor-pointer border",
            activeConversationId === conv._id
              ? "glass-card bg-primary/10 border-primary/30 premium-shadow"
              : "hover:bg-white/5 border-transparent text-muted-foreground hover:text-foreground"
          )}
          onClick={() => switchConversation(conv._id)}
        >
          <div className={cn(
            "w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-500",
            activeConversationId === conv._id 
              ? "bg-primary/20 text-primary shadow-[0_0_10px_rgba(34,211,238,0.3)]" 
              : "bg-secondary text-muted-foreground group-hover:bg-secondary/80 group-hover:text-foreground"
          )}>
            <MessageSquare className="w-4 h-4" />
          </div>
          
          <div className="flex-1 min-w-0 flex flex-col gap-0.5">
            <p className={cn(
              "text-xs font-bold truncate leading-tight tracking-tight capitalize",
              activeConversationId === conv._id ? "text-foreground" : "text-muted-foreground/80 group-hover:text-foreground"
            )}>
              {conv.title}
            </p>
            <div className="flex items-center gap-2 mt-0.5">
               <span className="text-[9px] font-black uppercase tracking-tighter opacity-40">
                {new Date(conv.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
              <div className="w-0.5 h-0.5 rounded-full bg-muted-foreground/20" />
               <span className="text-[9px] font-bold opacity-30 italic">Session #{conv._id.substring(conv._id.length - 4)}</span>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteConversation(conv._id);
            }}
            className="opacity-0 group-hover:opacity-100 p-2 rounded-xl hover:bg-destructive/10 hover:text-destructive transition-all duration-300 active:scale-90"
            disabled={isLoading}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          
          {activeConversationId === conv._id && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1/2 bg-primary rounded-r-full shadow-[0_0_15px_hsl(var(--primary))]" />
          )}
        </div>
      ))}
    </div>
  );
};
