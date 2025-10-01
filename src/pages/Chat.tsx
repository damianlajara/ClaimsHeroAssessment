import NavHeader from '@/components/NavHeader';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import api from '@/service/client.ts';
import { useChatStore } from '@/store/chatStore.ts';
import { Channel } from '@/types/api';
import { Suspense, use, useState } from 'react';
import { useNavigate } from 'react-router';

const channelsPromise = api.get<Channel[]>('channels');

function ChannelSelector() {
  const response = use(channelsPromise);
  const channels = response.status === 'success' ? response.data : [];

  const setChannel = useChatStore((state) => state.setChannel);
  const navigate = useNavigate();
  const [newChannelName, setNewChannelName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleChannelSelect = (channelId: string) => {
    const channel = channels.find((ch) => ch.id === channelId);
    if (channel) {
      setChannel(channel);
      navigate('/messages');
    }
  };

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;

    try {
      setIsCreating(true);
      const response = await api.post<Channel>('channels/create', {
        name: newChannelName,
      });

      if (response.status === 'success') {
        setChannel(response.data);
        navigate('/messages');
      } else {
        alert('Failed to create channel: ' + response.message);
      }
    } catch (err) {
      console.error('Failed to create channel:', err);
      alert('Failed to create channel');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <NavHeader />
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-md p-8 space-y-6">
          <h2 className="text-3xl font-bold text-center">Select a Channel</h2>

        <div className="space-y-4">
          <Select onValueChange={handleChannelSelect}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose a channel" />
            </SelectTrigger>
            <SelectContent>
              {channels.map((channel) => (
                <SelectItem key={channel.id} value={channel.id}>
                  # {channel.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500">Or create new</span>
            </div>
          </div>

          <form onSubmit={handleCreateChannel} className="space-y-4">
            <input
              type="text"
              placeholder="New channel name"
              value={newChannelName}
              onChange={(e) => setNewChannelName(e.target.value)}
              className="w-full px-4 py-2 border border-slate-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={isCreating || !newChannelName.trim()}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isCreating ? 'Creating...' : 'Create Channel'}
            </button>
          </form>
        </div>
        </div>
      </div>
    </div>
  );
}

export default function Chat() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div>Loading channels...</div>
        </div>
      }
    >
      <ChannelSelector />
    </Suspense>
  );
}
