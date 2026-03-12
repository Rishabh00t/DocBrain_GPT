export interface Document {
  _id: string;
  filename: string;
  url?: string;
  uploadedBy?: {
    name: string;
    email: string;
  };
  uploadedAt: Date;
  size?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  sources?: string[];
  timestamp: Date;
}

export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  isConnected: boolean;
}
