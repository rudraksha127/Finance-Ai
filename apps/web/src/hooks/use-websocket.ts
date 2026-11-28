'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io, type Socket } from 'socket.io-client';
import { toast } from 'sonner';
import type { NotificationItem } from '@trader-king/contracts';
import { useAuth } from '@/components/providers/auth-provider';

export function useRealtimeNotifications(): void {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user?.id) return;
    const baseUrl =
      typeof window !== 'undefined'
        ? process.env.NEXT_PUBLIC_WS_URL || 'http://127.0.0.1:4000'
        : '';
    if (!baseUrl) return;

    let socket: Socket | null = null;
    try {
      socket = io(`${baseUrl}/realtime`, {
        transports: ['websocket', 'polling'],
        withCredentials: true,
        reconnectionAttempts: 3,
      });

      socket.on('connect', () => {
        socket?.emit('subscribe_user', { userId: user.id });
      });

      socket.on('notification', (item: NotificationItem) => {
        toast.info(item.title, {
          description: item.message,
        });
        void queryClient.invalidateQueries({ queryKey: ['notifications'] });
        void queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      });
    } catch {
      // Non-blocking if WS unavailable
    }

    return () => {
      socket?.disconnect();
    };
  }, [user?.id, queryClient]);
}
