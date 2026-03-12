import { useState, useEffect, useCallback, useRef } from 'react';
import { ChatMessage } from '@/types/chat';
import { WS_URL, API_BASE_URL } from '@/config';
import { useAuth } from '@/contexts/AuthContext';

interface UseWebSocketReturn {
  isConnected: boolean;
  sendMessage: (question: string) => void;
  messages: ChatMessage[];
  isLoading: boolean;
  fetchHistory: () => Promise<void>;
}

export const useWebSocket = (url: string = WS_URL): UseWebSocketReturn => {
  const { user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  const fetchHistory = useCallback(async () => {
    if (!user?.token) return;
    try {
      const response = await fetch(`${API_BASE_URL}/chat/history`, {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        // Backend returns array of { question, answer, sources: [{filename}], createdAt }
        // Each record represents TWO messages: one from user, one from bot
        const formattedHistory: ChatMessage[] = [];
        
        data.forEach((record: any) => {
          const timestamp = new Date(record.createdAt || Date.now());
          
          // Add User message
          formattedHistory.push({
            id: `u-${record._id}`,
            role: 'user',
            content: record.question,
            timestamp: timestamp
          });
          
          // Add Bot message
          formattedHistory.push({
            id: `b-${record._id}`,
            role: 'ai',
            content: record.answer,
            timestamp: timestamp,
            sources: record.sources ? record.sources.map((s: any) => s.filename || s) : []
          });
        });
        
        setMessages(formattedHistory);
      }
    } catch (error) {
      console.error('Failed to fetch chat history:', error);
    }
  }, [user]);

  const deleteHistory = useCallback(async () => {
    if (!user?.token) return;
    try {
      const response = await fetch(`${API_BASE_URL}/chat/history`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (response.ok) {
        setMessages([]);
      }
    } catch (error) {
      console.error('Failed to delete chat history:', error);
    }
  }, [user]);

  const connect = useCallback(() => {
    if (!user?.token) return;

    try {
      const authenticatedUrl = `${url}?token=${user.token}`;
      const ws = new WebSocket(authenticatedUrl);

      ws.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        setIsLoading(false);
        try {
          const response = JSON.parse(event.data);
          if (response.error) {
            console.error('WebSocket error:', response.error);
            setMessages(prev => [...prev, {
              id: crypto.randomUUID(),
              role: 'ai',
              content: `Error: ${response.error}`,
              timestamp: new Date()
            }]);
          } else {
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
        console.log('WebSocket disconnected');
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
  }, [url, user]);

  useEffect(() => {
    if (user) {
      fetchHistory();
      connect();
    }

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [connect, fetchHistory, user]);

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
      socketRef.current.send(JSON.stringify({ question }));
    } else {
      setTimeout(() => {
        setIsLoading(false);
        setMessages(prev => [...prev, {
          id: crypto.randomUUID(),
          role: 'ai',
          content: `I received your question: "${question}". This is a demo response. Connect to the backend server at ${WS_URL} for real AI responses based on your uploaded documents.`,
          sources: ['demo_document.pdf'],
          timestamp: new Date()
        }]);
      }, 1500);
    }
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return { isConnected, sendMessage, messages, isLoading, fetchHistory, deleteHistory, clearMessages };
};
