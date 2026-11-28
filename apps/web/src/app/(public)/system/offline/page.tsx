import React from 'react';
import { WifiOff } from 'lucide-react';
import { SystemStatusCard } from '@/components/feedback/system-status-card';

export default function OfflineStatePage() {
  return (
    <SystemStatusCard
      code="Network Offline"
      title="Connection Lost"
      description="Live market updates and WebSocket notifications are paused while offline. Reconnect your network and refresh."
      icon={<WifiOff className="h-7 w-7" />}
    />
  );
}
