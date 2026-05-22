import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

export const useSocket = (room, onEvent) => {
  const socketRef = useRef(null);

  useEffect(() => {
    // Create socket connection
    socketRef.current = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    const socket = socketRef.current;

    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket.id);
      
      // Join specific room based on room name
      if (room) {
        socket.emit(`join-${room}`);
        console.log(`📡 Attempting to join ${room} room`);
      }
    });

    socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('🔴 Socket connection error:', error.message);
    });

    // Listen for events
    if (onEvent) {
      Object.keys(onEvent).forEach(eventName => {
        socket.on(eventName, (data) => {
          console.log(`📨 Received ${eventName}:`, data);
          onEvent[eventName](data);
        });
      });
    }

    // Cleanup
    return () => {
      if (socket) {
        console.log('🔌 Disconnecting socket');
        socket.disconnect();
      }
    };
  }, [room]);

  return socketRef.current;
};
