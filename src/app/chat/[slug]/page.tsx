'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { 
  MessageSquare, 
  ArrowLeft, 
  User, 
  Phone, 
  Video,
  MoreVertical
} from 'lucide-react';
import axiosInstance from '@/lib/axios';
import { useAuthContext } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useToast } from '@/context/ToastContext';
import Navbar from '@/components/layout/Navbar';
import MessageInput from '@/components/ui/message-input';

interface Message {
  uuid: string; // Changed from id to uuid to match backend
  message: string;
  sender: {
    uuid: string; // Changed from id to uuid
    email: string;
    user_name: string; // Ensure user_name is always present
  };
  created_at: string;
}

interface ChatRoom {
  uuid: string; // Changed from id to uuid to match backend
  chat_room_name: string;
  chat_room_slug: string;
  user1: {
    uuid: string; // Changed from id to uuid
    email: string;
    user_name: string; // Ensure user_name is always present
  };
  user2: {
    uuid: string; // Changed from id to uuid
    email: string;
    user_name: string; // Ensure user_name is always present
  };
  created_at: string;
  is_active: boolean;
}

export default function IndividualChatPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isLoading } = useAuthContext();
  const { isAuthenticated: isUserAuthenticated } = useAuthContext();
  const { theme, mounted } = useTheme();
  const { showToast } = useToast();
  
  const [chatRoom, setChatRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [otherUser, setOtherUser] = useState<any>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const isDarkTheme = theme === 'dark';
  const slug = params.slug as string;

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch chat room details and messages
  const fetchChatData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch chat room details
      const roomResponse = await axiosInstance.get(`chat/get-room/?room_slug=${slug}`);
      const roomData = roomResponse.data;
      setChatRoom(roomData);
      
      // Determine the other user
      const other = user?.uuid === roomData.user1.uuid 
        ? roomData.user2 
        : roomData.user1;
      setOtherUser(other);
      
      // Fetch messages
      const messagesResponse = await axiosInstance.get(`chat/messages/?room_slug=${slug}`);
      setMessages(messagesResponse.data);
    } catch (error: any) {
      console.error('Failed to fetch chat data:', error);
      showToast(
        error.response?.data?.error || 'Failed to load chat. Please try again.',
        'error'
      );
      router.push('/chat');
    } finally {
      setLoading(false);
    }
  }, [slug, user, showToast, router]);

  useEffect(() => {
    if (mounted && slug) {
      fetchChatData();
    }
  }, [mounted, slug, fetchChatData]);

  
  // WebSocket connection
  const handleNewMessage = useCallback((message: Message) => {
    setMessages(prev => [...prev, message]);
  }, []);

  const handleWebSocketError = useCallback((error: string) => {
    showToast(error, 'error');
  }, [showToast]);

  const { isConnected, isAuthenticated, sendMessage } = useWebSocket({
    roomSlug: slug,
    onMessage: handleNewMessage,
    onError: handleWebSocketError
  });
  
  if(!isUserAuthenticated() && !isLoading && mounted){
    return null;
  }
  
  // User object loaded
  if(!mounted || isLoading){
    return null;
  }
  
  // Handle sending message
  const handleSendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    const messageText = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      // Send via WebSocket
      const sent = sendMessage(messageText);
      
      if (!sent) {
        // Fallback to HTTP if WebSocket fails
        await axiosInstance.post('/chat/send-message/', {
          chat_room: slug,
          message: messageText
        });
      }
    } catch (error: any) {
      console.error('Failed to send message:', error);
      showToast(
        error.response?.data?.error || 'Failed to send message. Please try again.',
        'error'
      );
      // Restore the message if sending failed
      setNewMessage(messageText);
    } finally {
      setSending(false);
    }
  };

  // Format message time
  const formatMessageTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Check if message is from current user
  const isOwnMessage = (message: Message) => {
    return message.sender.uuid === user?.uuid;
  };

  // Get current user's display name
  const getCurrentUserDisplayName = () => {
    return user?.user_name || user?.email || 'You';
  };

  // Don't render until mounted to avoid SSR issues
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className={`min-h-screen ${isDarkTheme ? 'bg-black' : 'bg-gray-50'} flex items-center justify-center`}>
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto"></div>
            <p className={`mt-4 ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>Loading chat...</p>
          </div>
        </div>
      </>
    );
  }

  if (!chatRoom) {
    return (
      <>
        <Navbar />
        <div className={`min-h-screen ${isDarkTheme ? 'bg-black' : 'bg-gray-50'} flex items-center justify-center`}>
          <div className="text-center">
            <p className={`text-xl ${isDarkTheme ? 'text-white' : 'text-black'}`}>Chat not found</p>
            <Button 
              onClick={() => router.push('/chat')}
              className="mt-4 bg-gradient-to-r from-cyan-500 to-blue-600"
            >
              Back to Chats
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className={`h-screen ${isDarkTheme ? 'bg-black' : 'bg-gray-50'} pt-16`}>
        <div className="max-w-4xl mx-auto h-full flex flex-col">
          {/* Chat Header */}
          <Card className={`rounded-none border-b ${isDarkTheme ? 'bg-neutral-900 border-gray-600' : 'bg-white border-gray-200'}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push('/chat')}
                    className={`p-2 ${isDarkTheme ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </Button>
                  
                  <div className={`w-12 h-12 ${isDarkTheme ? 'bg-gradient-to-r from-cyan-500 to-blue-600' : 'bg-gradient-to-r from-cyan-500 to-blue-600'} rounded-full flex items-center justify-center`}>
                    <User className="w-6 h-6 text-white" />
                  </div>
                  
                  <div>
                    <h2 className={`text-lg font-semibold ${isDarkTheme ? 'text-white' : 'text-black'}`}>
                      {otherUser?.user_name || 'Unknown User'}
                    </h2>
                    <p className={`text-sm ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>
                      Direct Message
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`p-2 ${isDarkTheme ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
                  >
                    <Phone className="w-5 h-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`p-2 ${isDarkTheme ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
                  >
                    <Video className="w-5 h-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`p-2 ${isDarkTheme ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
                  >
                    <MoreVertical className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Messages Area */}
          <div 
            ref={messagesContainerRef}
            className={`flex-1 overflow-y-auto p-4 space-y-4 ${isDarkTheme ? 'bg-gray-900' : 'bg-gray-50'} min-h-0`}
          >
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <MessageSquare className={`w-16 h-16 mx-auto mb-4 ${isDarkTheme ? 'text-gray-600' : 'text-gray-400'}`} />
                  <p className={`text-lg ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>
                    No messages yet
                  </p>
                  <p className={`text-sm ${isDarkTheme ? 'text-gray-500' : 'text-gray-400'}`}>
                    Start the conversation!
                  </p>
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.uuid}
                  className={`flex ${isOwnMessage(message) ? 'justify-end' : 'justify-start'} mb-4`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl break-words ${
                      isOwnMessage(message)
                        ? `${isDarkTheme ? 'bg-cyan-600 text-white' : 'bg-cyan-500 text-white'} rounded-br-md`
                        : `${isDarkTheme ? 'bg-gray-700 text-white' : 'bg-white text-black'} border rounded-bl-md`
                    }`}
                  >
                    {/* Show sender name for other users' messages */}
                    {!isOwnMessage(message) && (
                      <p className={`text-xs mb-1 font-medium ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>
                        {message.sender.user_name || 'Unknown User'}
                      </p>
                    )}
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.message}</p>
                    <p className={`text-xs mt-2 ${isOwnMessage(message) ? 'text-cyan-100' : isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>
                      {formatMessageTime(message.created_at)}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Connection Status */}
          {!isConnected && (
            <div className={`px-4 py-2 text-center text-sm ${isDarkTheme ? 'bg-yellow-900 text-yellow-200' : 'bg-yellow-100 text-yellow-800'}`}>
              Connecting to chat...
            </div>
          )}
          {isConnected && !isAuthenticated && (
            <div className={`px-4 py-2 text-center text-sm ${isDarkTheme ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-800'}`}>
              Authenticating...
            </div>
          )}

          {/* Message Input */}
          <Card className={`rounded-none border-t ${isDarkTheme ? 'bg-neutral-900 border-gray-600' : 'bg-white border-gray-200'}`}>
            <CardContent className="p-4">
              <MessageInput
                value={newMessage}
                onChange={setNewMessage}
                onSend={handleSendMessage}
                disabled={sending}
                isDarkTheme={isDarkTheme}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
} 