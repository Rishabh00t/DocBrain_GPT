import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { ChatMessage } from '@/types/chat';
import { WS_URL, API_BASE_URL } from '@/config';
import { useAuth } from '@/contexts/AuthContext';

export interface Conversation {
  _id: string;
  title: string;
  createdAt: string;
}

interface ChatContextType {
  isConnected: boolean;
  messages: ChatMessage[];
  conversations: Conversation[];
  activeConversationId: string | null;
  isLoading: boolean;
  sendMessage: (question: string) => void;
  clearMessages: () => void;
  deleteHistory: () => Promise<void>;
  fetchConversations: () => Promise<void>;
  switchConversation: (id: string) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  const fetchConversations = useCallback(async () => {
    if (!user?.token) return;
    try {
      const response = await fetch(`${API_BASE_URL}/chat/conversations`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setConversations(data);
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    }
  }, [user]);

  const fetchConversationMessages = useCallback(async (id: string) => {
    if (!user?.token) return;
    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE_URL}/chat/conversations/${id}`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (response.ok) {
        const data = await response.json();
        const formattedHistory: ChatMessage[] = [];
        data.forEach((record: any) => {
          const timestamp = new Date(record.createdAt || Date.now());
          formattedHistory.push({
            id: `u-${record._id}`,
            role: 'user',
            content: record.question,
            timestamp: timestamp
          });
          formattedHistory.push({
            id: `b-${record._id}`,
            role: 'ai',
            content: record.answer,
            timestamp: timestamp,
            sources: record.sources ? record.sources.map((s: any) => s.filename || s) : []
          });
        });
        setMessages(formattedHistory);
        setActiveConversationId(id);
      }
    } catch (error) {
      console.error('Failed to fetch conversation messages:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const switchConversation = useCallback(async (id: string) => {
    await fetchConversationMessages(id);
  }, [fetchConversationMessages]);

  const deleteConversation = useCallback(async (id: string) => {
    if (!user?.token) return;
    try {
      const response = await fetch(`${API_BASE_URL}/chat/conversations/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (response.ok) {
        setConversations(prev => prev.filter(c => c._id !== id));
        if (activeConversationId === id) {
          setMessages([]);
          setActiveConversationId(null);
        }
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  }, [user, activeConversationId]);

  const deleteHistory = useCallback(async () => {
    if (!user?.token) return;
    try {
      const response = await fetch(`${API_BASE_URL}/chat/history`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (response.ok) {
        setMessages([]);
        setConversations([]);
        setActiveConversationId(null);
      }
    } catch (error) {
      console.error('Failed to delete chat history:', error);
    }
  }, [user]);

  const connect = useCallback(() => {
    if (!user?.token) return;

    try {
      if (socketRef.current?.readyState === WebSocket.OPEN) return;
      
      const authenticatedUrl = `${WS_URL}?token=${user.token}`;
      const ws = new WebSocket(authenticatedUrl);

      ws.onopen = () => {
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        setIsLoading(false);
        try {
          const response = JSON.parse(event.data);
          if (response.error) {
            setMessages(prev => [...prev, {
              id: crypto.randomUUID(),
              role: 'ai',
              content: `Error: ${response.error}`,
              timestamp: new Date()
            }]);
          } else {
            // Update active conversation ID if it's a new chat and update list
            if (response.conversationId) {
              const isNew = !activeConversationId;
              if (isNew) {
                setActiveConversationId(response.conversationId);
                fetchConversations();
              }
            }

            setMessages(prev => [...prev, {
              id: crypto.randomUUID(),
              role: 'ai',
              content: response.answer,
              sources: response.sources || [],
              timestamp: new Date()
            }]);
          }
        } catch (e) {
          console.error('Failed to parse message:', e);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        reconnectTimeoutRef.current = setTimeout(connect, 3000);
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      };

      socketRef.current = ws;
    } catch (error) {
      console.error('Failed to connect:', error);
      setIsConnected(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchConversations();
      connect();
    }

    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (socketRef.current) socketRef.current.close();
    };
  }, [connect, fetchConversations, user]);


  const sendMessage = useCallback((question: string) => {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: question,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ 
        question, 
        conversationId: activeConversationId 
      }));
    } else {
      setTimeout(() => {
        setIsLoading(false);
        setMessages(prev => [...prev, {
          id: crypto.randomUUID(),
          role: 'ai',
          content: "WebSocket disconnected. Reconnecting...",
          timestamp: new Date()
        }]);
      }, 1000);
    }
  }, [activeConversationId]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setActiveConversationId(null);
  }, []);

  return (
    <ChatContext.Provider value={{ 
      isConnected, 
      messages, 
      conversations,
      activeConversationId,
      isLoading, 
      sendMessage, 
      clearMessages, 
      deleteHistory, 
      fetchConversations,
      switchConversation,
      deleteConversation
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
