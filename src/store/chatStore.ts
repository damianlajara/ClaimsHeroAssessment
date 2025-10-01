import { create } from 'zustand';

interface Channel {
  id: string;
  name: string;
}

interface ChatState {
  channel: Channel | null;
  setChannel: (channel: Channel) => void;
  clearChannel: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  channel: null,
  setChannel: (channel) => set({ channel }),
  clearChannel: () => set({ channel: null }),
}));
