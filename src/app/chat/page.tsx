'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MessageSquare, Search, Plus, ArrowRight, Users, Sparkles } from 'lucide-react';
import axiosInstance from '@/lib/axios';
import { useAuthContext } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import Navbar from '@/components/layout/Navbar';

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

export default function ChatListPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuthContext();
  const { theme, mounted } = useTheme();
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchChatRooms = async () => {
    try {
      const response = await axiosInstance.get('/chat/user-chats/');
      setChatRooms(response.data);
    } catch (error) {
      console.error('Failed to fetch chat rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mounted) {
      fetchChatRooms();
    }
  }, [mounted]);
  
  if(!isAuthenticated() && !isLoading && mounted){
    return null;
  }
  
  const getOtherUser = (room: ChatRoom) => {
    if (user?.uuid === room.user1.uuid) {
      return room.user2;
    }
    return room.user1;
  };

  // Don't render until mounted to avoid SSR issues
  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const isDarkTheme = theme === 'dark';

  const filteredChatRooms = chatRooms.filter(room => {
    const otherUser = getOtherUser(room);
    return room.chat_room_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           otherUser.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           otherUser.email.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className={`min-h-screen ${isDarkTheme ? 'bg-black' : 'bg-gray-50'} flex items-center justify-center`}>
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto"></div>
            <p className={`mt-4 ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>Loading chats...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className={`min-h-screen ${isDarkTheme ? 'bg-black' : 'bg-gray-50'} pt-16`}>
        {/* Hero Section */}
        <section className="py-16 px-6 w-full">
          <div className="max-w-7xl mx-auto text-center">
            <div className="flex items-center justify-center mb-6">
              <div className={`w-16 h-16 ${isDarkTheme ? 'bg-gradient-to-r from-cyan-500 to-cyan-600' : 'bg-gradient-to-r from-cyan-500 to-cyan-600'} rounded-full flex items-center justify-center`}>
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className={`text-4xl md:text-6xl font-bold mb-6 ${isDarkTheme ? 'text-white' : 'text-black'}`}>
              Messages
            </h1>
            <p className={`text-xl mb-8 ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>
              Connect with clients and freelancers
            </p>
          </div>
        </section>

        {/* Search and Content */}
        <section className="py-8 px-6 w-full">
          <div className="max-w-4xl mx-auto">
            {/* Search Bar */}
            <div className="mb-8">
              <div className="relative">
                <Search className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`} />
                <Input
                  type="text"
                  placeholder="Search chats..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`pl-12 py-3 text-lg ${isDarkTheme ? 'bg-neutral-900 border-gray-600 text-white placeholder:text-gray-400' : 'bg-white border-gray-200 text-black placeholder:text-gray-500'}`}
                />
              </div>
            </div>

            {/* Chat Rooms */}
            {filteredChatRooms.length === 0 ? (
              <Card className={`text-center py-16 ${isDarkTheme ? 'bg-neutral-900 border-gray-600' : 'bg-white border-gray-200'} rounded-2xl transition-transform duration-200 hover:scale-105 hover:shadow-2xl`}>
                <CardContent>
                  <div className={`w-20 h-20 ${isDarkTheme ? 'bg-gradient-to-r from-gray-600 to-gray-700' : 'bg-gradient-to-r from-gray-200 to-gray-300'} rounded-full flex items-center justify-center mx-auto mb-6`}>
                    <MessageSquare className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className={`text-2xl font-bold mb-4 ${isDarkTheme ? 'text-white' : 'text-black'}`}>
                    No chats yet
                  </h3>
                  <p className={`text-lg mb-8 ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>
                    Start conversations by connecting with other users.
                  </p>
                  <Button
                    onClick={() => router.push('/gigs')}
                    className="bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white px-8 py-3 text-lg"
                    size="lg"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Browse Gigs
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredChatRooms.map((room) => {
                  const otherUser = getOtherUser(room);
                  return (
                    <Card
                      key={room.uuid}
                      className={`hover:shadow-2xl transition-all duration-200 cursor-pointer transform hover:scale-105 ${isDarkTheme ? 'bg-neutral-900 border-gray-600 hover:border-cyan-500' : 'bg-white border-gray-200 hover:border-cyan-500'}`}
                      onClick={() => router.push(`/chat/${room.chat_room_slug}`)}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-4">
                              <div className={`w-12 h-12 ${isDarkTheme ? 'bg-gradient-to-r from-cyan-500 to-cyan-600' : 'bg-gradient-to-r from-cyan-500 to-cyan-600'} rounded-full flex items-center justify-center`}>
                                <MessageSquare className="w-6 h-6 text-white" />
                              </div>
                              <div className="flex-1">
                                <h3 className={`text-xl font-semibold mb-1 ${isDarkTheme ? 'text-white' : 'text-black'}`}>
                                  {otherUser.user_name || 'Unknown User'}
                                </h3>
                                <p className={`text-sm mb-1 ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>
                                  {otherUser.email}
                                </p>
                                <div className="flex items-center space-x-2">
                                  <span className={`text-sm ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>
                                    {formatDate(room.created_at)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <ArrowRight className={`w-6 h-6 ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'} transition-transform group-hover:translate-x-1`} />
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
} 