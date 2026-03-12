import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { useChat } from '@/contexts/ChatContext';
import { Wifi, WifiOff, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export const ChatContainer = () => {
  const { isConnected, sendMessage, messages, isLoading } = useChat();
  const { user } = useAuth();

  return (
    <div className="flex-1 min-h-0 flex flex-col h-full w-full bg-background relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none z-0" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/5 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none z-0" />

      {/* Row 1: Header */}
      <header className="flex-none h-[80px] flex items-center justify-between px-8 bg-card/90 backdrop-blur-xl border-b border-white/10 z-50">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <h1 className="text-xl font-black tracking-tight flex items-center gap-2">
              <span className="text-primary uppercase italic">Interface</span>
              <span className="text-white/40 font-medium lowercase">v2.0</span>
            </h1>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <p className="text-[9px] uppercase tracking-widest font-black text-white/50">System Operational</p>
            </div>
          </div>
          
          <div className="h-8 w-[1px] bg-white/10 hidden md:block" />

          {user && (
            <div className="hidden md:flex items-center gap-3 px-3 py-1.5 bg-white/5 rounded-xl border border-white/5">
              <div className="w-6 h-6 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30">
                <UserIcon className="w-3 h-3 text-primary" />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-white tracking-tight leading-none">{user.username}</span>
                <span className="text-[8px] text-white/30 font-black uppercase tracking-widest leading-none mt-1">ID: {user.id.slice(-6)}</span>
              </div>
            </div>
          )}
        </div>

        <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all duration-500 bg-white/5 ${isConnected
            ? 'text-primary border-primary/20'
            : 'text-yellow-400 border-yellow-500/20 animate-pulse'
          }`}>
          <div className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.5)]' : 'bg-yellow-400'}`} />
          {isConnected ? 'Sync Active' : 'Offline Mode'}
        </div>
      </header>

      {/* Row 2: Messages area */}
      <div className="flex-1 relative overflow-hidden flex flex-col items-center min-h-0">
        <div className="w-full max-w-4xl h-full flex flex-col px-4 md:px-8">
          <MessageList messages={messages} isLoading={isLoading} />
        </div>
      </div>

      {/* Row 3: Input area */}
      <div className="flex-none flex justify-center pb-8 pt-4 px-4 md:px-8 z-20">
        <div className="w-full max-w-4xl glass-card rounded-2xl premium-shadow border-white/5 p-1 relative">
          <ChatInput onSend={sendMessage} disabled={isLoading} />
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[9px] font-bold text-white/10 uppercase tracking-[0.3em] pointer-events-none whitespace-nowrap">
            Encrypted Endpoint Secure
          </div>
        </div>
      </div>
    </div>
  );
};
