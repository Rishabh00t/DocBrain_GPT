import { Bot } from 'lucide-react';

export const TypingIndicator = () => {
  return (
    <div className="flex gap-4 p-4 animate-fade-in-up">
      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
        <Bot className="w-4 h-4 text-primary" />
      </div>
      <div className="flex items-center gap-1 px-4 py-3 rounded-2xl bg-chat-ai border border-chat-ai-border">
        <span className="w-2 h-2 rounded-full bg-primary animate-typing" style={{ animationDelay: '0ms' }} />
        <span className="w-2 h-2 rounded-full bg-primary animate-typing" style={{ animationDelay: '200ms' }} />
        <span className="w-2 h-2 rounded-full bg-primary animate-typing" style={{ animationDelay: '400ms' }} />
      </div>
    </div>
  );
};
