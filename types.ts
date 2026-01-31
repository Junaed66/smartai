
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  content?: string;
  base64?: string;
  uploadDate: number;
}

export interface Avatars {
  user: string | null;
  ai: string | null;
}

export interface AppState {
  documents: Document[];
  messages: Message[];
  isLoading: boolean;
  activeDocId: string | null;
  avatars: Avatars;
}
