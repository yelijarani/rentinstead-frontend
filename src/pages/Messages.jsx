import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Send, Search, MessageCircle, User, CheckCheck, Clock, Phone, Video, MoreVertical, Smile } from 'lucide-react';

function Messages() {
  const { user } = useAuth();
  const [chats, setChats] = useState([
    {
      id: 1,
      name: 'Sarah Johnson',
      avatar: '👩',
      lastMessage: 'Great! When can you deliver?',
      timestamp: new Date(Date.now() - 1800000),
      online: true,
      unread: 2,
      messages: [
        { id: 1, sender: 'other', text: 'Hi! Is the camera still available?', timestamp: new Date(Date.now() - 3600000) },
        { id: 2, sender: 'me', text: 'Yes, it is! Available for rent from tomorrow.', timestamp: new Date(Date.now() - 3300000) },
        { id: 3, sender: 'other', text: 'Great! When can you deliver?', timestamp: new Date(Date.now() - 1800000) },
      ],
    },
    {
      id: 2,
      name: 'Mike Chen',
      avatar: '👨',
      lastMessage: 'Thanks for the quick response!',
      timestamp: new Date(Date.now() - 7200000),
      online: false,
      unread: 0,
      messages: [
        { id: 1, sender: 'me', text: 'Hi Mike! How are you liking the drill?', timestamp: new Date(Date.now() - 7200000) },
        { id: 2, sender: 'other', text: 'Thanks for the quick response!', timestamp: new Date(Date.now() - 7200000) },
      ],
    },
    {
      id: 3,
      name: 'Emma Davis',
      avatar: '👩‍🦰',
      lastMessage: 'Can we reschedule the pickup?',
      timestamp: new Date(Date.now() - 86400000),
      online: true,
      unread: 0,
      messages: [
        { id: 1, sender: 'other', text: 'The laptop works perfectly!', timestamp: new Date(Date.now() - 86400000) },
        { id: 2, sender: 'other', text: 'Can we reschedule the pickup?', timestamp: new Date(Date.now() - 86400000) },
      ],
    },
  ]);

  const [selectedChat, setSelectedChat] = useState(chats[0]);
  const [messageInput, setMessageInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedChat?.messages]);

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      const updatedChats = chats.map((chat) => {
        if (chat.id === selectedChat.id) {
          return {
            ...chat,
            messages: [
              ...chat.messages,
              {
                id: chat.messages.length + 1,
                sender: 'me',
                text: messageInput,
                timestamp: new Date(),
              },
            ],
            lastMessage: messageInput,
            timestamp: new Date(),
          };
        }
        return chat;
      });

      setChats(updatedChats);
      const updated = updatedChats.find((c) => c.id === selectedChat.id);
      setSelectedChat(updated);
      setMessageInput('');
    }
  };

  const filteredChats = chats.filter(
    (chat) =>
      chat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chat.lastMessage.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (date) => {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const formatMessageTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex h-[calc(100vh-120px)] gap-4 rounded-2xl bg-white shadow-lg overflow-hidden">
      {/* Left Sidebar */}
      <div className="w-full border-r border-slate-200 sm:w-80 flex flex-col bg-slate-50">
        {/* Header */}
        <div className="space-y-3 border-b border-slate-200 p-4">
          <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-full border border-slate-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          {filteredChats.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <MessageCircle className="mb-4 h-12 w-12 text-slate-400" />
              <p className="text-sm text-slate-600">No chats found</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredChats.map((chat) => (
                <button
                  key={chat.id}
                  onClick={() => setSelectedChat(chat)}
                  className={`w-full p-4 text-left transition ${
                    selectedChat.id === chat.id
                      ? 'bg-emerald-100/50 border-l-4 border-emerald-500'
                      : 'hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar with Online Status */}
                    <div className="relative flex-shrink-0">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-2xl shadow-sm">
                        {chat.avatar}
                      </div>
                      {chat.online && (
                        <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                      )}
                    </div>

                    {/* Chat Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-slate-900">{chat.name}</h3>
                        <span className="text-xs text-slate-500 flex-shrink-0">{formatTime(chat.timestamp)}</span>
                      </div>
                      <p className="mt-1 truncate text-sm text-slate-600">{chat.lastMessage}</p>
                    </div>

                    {/* Unread Badge */}
                    {chat.unread > 0 && (
                      <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">
                        {chat.unread}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Chat Window */}
      <div className="hidden flex-1 flex-col sm:flex">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div className="flex items-center justify-between border-b border-slate-200 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-xl">
                  {selectedChat.avatar}
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900">{selectedChat.name}</h2>
                  <p className="text-xs text-slate-600">
                    {selectedChat.online ? (
                      <span className="flex items-center gap-1 text-emerald-600">
                        <span className="h-2 w-2 rounded-full bg-emerald-600" />
                        Online
                      </span>
                    ) : (
                      'Offline'
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button className="rounded-full p-2 hover:bg-slate-100">
                  <Phone className="h-5 w-5 text-slate-600" />
                </button>
                <button className="rounded-full p-2 hover:bg-slate-100">
                  <Video className="h-5 w-5 text-slate-600" />
                </button>
                <button className="rounded-full p-2 hover:bg-slate-100">
                  <MoreVertical className="h-5 w-5 text-slate-600" />
                </button>
              </div>
            </div>

            {/* Messages Container */}
            <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-4">
              {selectedChat.messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.sender === 'me' ? 'flex-row-reverse' : ''}`}
                >
                  {message.sender === 'other' && (
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-white text-sm">
                      {selectedChat.avatar}
                    </div>
                  )}

                  <div className={`max-w-xs ${message.sender === 'me' ? 'flex-row-reverse' : ''}`}>
                    <div
                      className={`rounded-2xl px-4 py-2 ${
                        message.sender === 'me'
                          ? 'bg-emerald-500 text-white rounded-br-none'
                          : 'bg-white text-slate-900 rounded-bl-none shadow-sm'
                      }`}
                    >
                      <p className="text-sm">{message.text}</p>
                    </div>
                    <div className={`mt-1 flex items-center gap-1 text-xs text-slate-500 ${message.sender === 'me' ? 'flex-row-reverse' : ''}`}>
                      <span>{formatMessageTime(message.timestamp)}</span>
                      {message.sender === 'me' && (
                        <CheckCheck className="h-4 w-4 text-emerald-500" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="border-t border-slate-200 bg-white p-4">
              <div className="flex items-center gap-3">
                <button className="rounded-full p-2 hover:bg-slate-100">
                  <Smile className="h-5 w-5 text-slate-600" />
                </button>

                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Type a message..."
                  className="flex-1 rounded-full border border-slate-300 bg-slate-50 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none"
                />

                <button
                  onClick={handleSendMessage}
                  className="rounded-full bg-emerald-500 p-3 text-white shadow-lg transition hover:bg-emerald-600 hover:shadow-xl active:scale-95"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center">
            <MessageCircle className="mb-4 h-16 w-16 text-slate-300" />
            <p className="text-slate-600">Select a chat to start messaging</p>
          </div>
        )}
      </div>

      {/* Mobile: Empty Chat View */}
      <div className="flex flex-1 flex-col items-center justify-center sm:hidden">
        <MessageCircle className="mb-4 h-16 w-16 text-slate-300" />
        <p className="text-slate-600">Select a chat from the list</p>
      </div>
    </div>
  );
}

export default Messages;
