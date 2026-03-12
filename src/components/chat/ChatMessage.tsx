import { Bot, User } from 'lucide-react';
import { ChatMessage as ChatMessageType } from '@/types/chat';
import { SourceBadge } from './SourceBadge';
import ReactMarkdown from 'react-markdown';

interface ChatMessageProps {
  message: ChatMessageType;
}

export const ChatMessage = ({ message }: ChatMessageProps) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-6 animate-fade-in-up ${isUser ? 'justify-end' : 'justify-start px-4 md:px-0'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-500 shadow-lg ${
          isUser 
            ? 'bg-secondary border border-white/5 order-2' 
            : 'bg-primary/20 glass-card glow-border order-1'
        }`}>
          {isUser ? (
            <User className="w-5 h-5 text-foreground/80" />
          ) : (
            <Bot className="w-5 h-5 text-primary glow-text" />
          )}
        </div>
        
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`rounded-2xl px-5 py-3.5 transition-all duration-300 premium-shadow ${
            isUser 
              ? 'bg-gradient-premium text-primary-foreground font-medium rounded-tr-none' 
              : 'glass-card text-foreground rounded-tl-none hover:border-primary/30'
          }`}>
            <div className={`prose prose-invert prose-sm max-w-none ${isUser ? 'text-primary-foreground select-none' : ''}`}>
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          </div>
          
          {message.sources && message.sources.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2 animate-fade-in ml-1">
              <span className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground/60 mr-1 flex items-center h-full">Reference Data:</span>
              {message.sources.map((source, index) => (
                <SourceBadge key={index} source={source} />
              ))}
            </div>
          )}
          
          <div className={`flex items-center gap-2 mt-2 px-1 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
             <span className="text-[10px] font-bold tracking-tight text-muted-foreground/40 uppercase">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            <div className="w-1 h-1 rounded-full bg-muted-foreground/20" />
            <span className="text-[10px] font-bold text-muted-foreground/30 italic">
              {isUser ? 'Delivered' : 'AI-Verified'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
