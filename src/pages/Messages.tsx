import NavHeader from '@/components/NavHeader';
import api from '@/service/client.ts';
import { useChatStore } from '@/store/chatStore.ts';
import { Message } from '@/types/api';
import { Suspense, use, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';

function MessageListContent({ channelId }: { channelId: string }) {
  const channel = useChatStore((state) => state.channel);

  const messagesPromise = useMemo(
    () => api.get<Message[]>('messages', { channel: channelId }),
    [channelId],
  );

  const initialResponse = use(messagesPromise);
  const initialMessages =
    initialResponse.status === 'success' ? initialResponse.data : [];

  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  const loadNewMessages = async () => {
    if (messages.length === 0 || !channel) return;

    try {
      const latestMsg = messages[messages.length - 1];
      const latestTimestamp = latestMsg.timestamp;
      const response = await api.get<Message[]>('messages', {
        channel: channel.id,
        after: latestTimestamp,
      });
      if (response.status === 'success' && response.data.length > 0) {
        setMessages([...messages, ...response.data]);
      }
    } catch (err) {
      console.error('Failed to load new messages:', err);
    }
  };

  const loadOlderMessages = async () => {
    if (messages.length === 0 || !channel) return;

    try {
      const oldestTimestamp = messages[0].timestamp;
      const response = await api.get<Message[]>('messages', {
        channel: channel.id,
        before: oldestTimestamp,
      });
      if (response.status === 'success' && response.data.length > 0) {
        setMessages([...response.data, ...messages]);
      }
    } catch (err) {
      console.error('Failed to load older messages:', err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !channel?.id) return;

    try {
      setSending(true);
      const response = await api.post<Message>('messages/create', {
        channel: channel.id,
        message: newMessage.trim(),
      });

      if (response.status === 'success') {
        setMessages([...messages, response.data]);
        setNewMessage('');
      } else {
        alert('Failed to send message: ' + response.message);
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <NavHeader />
      <div className="bg-white border-b p-4 shadow-sm">
        <h1 className="text-2xl font-bold"># {channel?.name}</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        <button
          onClick={loadOlderMessages}
          className="w-full py-2 text-sm text-blue-600 hover:text-blue-800"
        >
          Load older messages
        </button>

        {messages.length === 0 ? (
          <div className="text-center text-gray-500">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="font-bold text-gray-900">
                  {msg.author.username}
                </span>
                <span className="text-xs text-gray-500">
                  {new Date(msg.timestamp).toLocaleString()}
                </span>
              </div>
              <p className="text-gray-800">{msg.message}</p>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t p-2 bg-white">
        <button
          onClick={loadNewMessages}
          className="w-full py-2 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
        >
          Load new messages
        </button>
      </div>

      <div className="border-t p-4 bg-white">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={`Message #${channel?.name || ''}`}
            disabled={sending}
            className="flex-1 px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
          <button
            type="submit"
            disabled={sending || !newMessage.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  );
}

function MessageList() {
  const channel = useChatStore((state) => state.channel);
  const navigate = useNavigate();

  useEffect(() => {
    if (!channel) {
      navigate('/chat');
    }
  }, [channel, navigate]);

  if (!channel) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div>Redirecting to channel selection...</div>
      </div>
    );
  }

  return <MessageListContent channelId={channel.id} />;
}

export default function Messages() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div>Loading messages...</div>
        </div>
      }
    >
      <MessageList />
    </Suspense>
  );
}
