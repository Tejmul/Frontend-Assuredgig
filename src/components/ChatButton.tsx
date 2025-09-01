'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';
import axiosInstance from '@/lib/axios';
import { useToast } from '@/context/ToastContext';
import { useAuthContext } from '@/context/AuthContext';

interface ChatButtonProps {
  userId: number;
  className?: string;
  variant?: 'default' | 'secondary';
  size?: 'default' | 'sm' | 'lg';
}

export default function ChatButton({ 
  userId,
  className = '', 
  variant = 'secondary',
  size = 'default'
}: ChatButtonProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const { user } = useAuthContext();
  const [loading, setLoading] = useState(false);

  const handleChatClick = async () => {
    try {
      if (!user) {
        showToast('You must be logged in to start a chat.', 'error');
        router.push('/auth/login');
        return;
      }
      setLoading(true);
      
      // Create or get chat room using the target user ID
      const response = await axiosInstance.post('/chat/create-get-room/', {
        user_id: userId
      });

      // Redirect to chat room
      router.push(`/chat/${response.data.chat_room_slug}`);
    } catch (error: any) {
      console.error('Failed to create/get chat room:', error);
      showToast(
        error.response?.data?.error || 'Failed to create chat room. Please try again.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleChatClick}
      disabled={loading}
      variant={variant}
      size={size}
      className={className}
    >
      <MessageSquare className="w-4 h-4 mr-2" />
      {loading ? 'Loading...' : 'Chat'}
    </Button>
  );
} 