import { useEffect, useRef } from 'react';
import { ChatMessage as ChatMessageType } from '@/types/chat';
import { ChatMessage } from './ChatMessage';
import { TypingIndicator } from './TypingIndicator';
import { MessageSquare, Sparkles } from 'lucide-react';

interface MessageListProps {
  messages: ChatMessageType[];
  isLoading?: boolean;
}

export const MessageList = ({ messages, isLoading }: MessageListProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    } else {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center animate-fade-in">
        <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 animate-pulse-glow">
          <Sparkles className="w-10 h-10 text-primary animate-bounce" />
        </div>
        <h2 className="text-2xl font-semibold text-foreground mb-2 animate-fade-in" style={{ animationDelay: '100ms' }}>
          Welcome to DocBrain GPT
        </h2>
        <p className="text-muted-foreground max-w-md mb-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
          Upload your documents and start asking questions. I'll analyze them and provide 
          intelligent answers with source references.
        </p>
        <div className="grid gap-3 w-full max-w-md">
          {[
            "What is data mining?",
            "Summarize the key concepts",
            "Explain the main topics covered"
          ].map((suggestion, index) => (
            <button
              key={index}
              className="flex items-center gap-3 p-4 rounded-xl bg-secondary/50 border border-border hover:border-primary/50 hover:bg-secondary hover:scale-[1.02] transition-all duration-300 text-left group animate-fade-in-up"
              style={{ animationDelay: `${300 + index * 100}ms` }}
            >
              <MessageSquare className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:rotate-12 transition-all duration-300" />
              <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                {suggestion}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="h-full overflow-y-auto chat-scrollbar scroll-smooth"
    >
      <div className="max-w-4xl mx-auto py-4 px-4">
        {messages.map((message, index) => (
          <div 
            key={message.id} 
            className="animate-fade-in-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <ChatMessage message={message} />
          </div>
        ))}
        {isLoading && <TypingIndicator />}
        <div ref={bottomRef} className="h-4" />
      </div>
    </div>
  );
};
