import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuthContext } from '@/context/AuthContext';
import { v4 as uuidv4 } from 'uuid'; // Import UUID for generating temporary IDs

interface Message {
  uuid: string; // Changed to match backend API
  message: string;
  sender: {
    uuid: string; // Changed to match backend API
    email: string;
    user_name: string; // Ensure user_name is always present
  };
  created_at: string;
}

interface UseWebSocketProps {
  roomSlug: string;
  onMessage: (message: Message) => void;
  onError?: (error: string) => void;
}

export function useWebSocket({ roomSlug, onMessage, onError }: UseWebSocketProps) {
  const { user } = useAuthContext();
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const connect = useCallback(() => {
    if (!user) return;

    setIsConnecting(true);
    
    // Get the access token from localStorage
    const token = localStorage.getItem('accessToken');
    if (!token) {
      onError?.('No authentication token found');
      return;
    }

    // Create WebSocket connection with token in URL
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/';
    const wsBaseUrl = baseUrl.replace('http', 'ws').replace('https', 'wss');
    const wsUrl = `${wsBaseUrl}ws/chat/${roomSlug}/?token=${encodeURIComponent(token)}`;
    
    console.log('WebSocket URL:', wsUrl); // Debug log
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      // WebSocket connected successfully
      setIsConnected(true);
      setIsConnecting(false);
      setIsAuthenticated(true); // Connection accepted means authentication successful
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        // The backend now sends serialized message data directly
        if (data.message && data.sender) {
          // Transform to match frontend Message interface
          const transformedMessage = {
            uuid: data.uuid || uuidv4(), // Use uuid from backend or generate temporary one
            message: data.message,
            sender: {
              uuid: data.sender.uuid, // Backend always sends uuid
              email: data.sender.email,
              user_name: data.sender.user_name || 'Unknown User'
            },
            created_at: data.created_at
          };
          // Message transformed successfully
          onMessage(transformedMessage);
        }
      } catch (error) {
        // Failed to parse WebSocket message
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.onclose = (event) => {
      // WebSocket disconnected
      setIsConnected(false);
      setIsConnecting(false);
      
      // Attempt to reconnect after a delay
      setTimeout(() => {
        if (wsRef.current?.readyState === WebSocket.CLOSED) {
          connect();
        }
      }, 3000);
    };

    ws.onerror = (error) => {
      // WebSocket error occurred
      setIsConnected(false);
      setIsConnecting(false);
      onError?.('WebSocket connection failed');
    };

    wsRef.current = ws;
  }, [roomSlug, user, onMessage, onError]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
    setIsConnecting(false);
    setIsAuthenticated(false);
  }, []);

  const sendMessage = useCallback((message: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && isAuthenticated) {
      wsRef.current.send(JSON.stringify({
        message: message
      }));
      return true;
    }
    return false;
  }, [isAuthenticated]);

  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    isConnected,
    isConnecting,
    isAuthenticated,
    sendMessage,
    disconnect
  };
} 