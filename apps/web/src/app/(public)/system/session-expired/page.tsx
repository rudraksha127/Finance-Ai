import React from 'react';
import { Clock } from 'lucide-react';
import { SystemStatusCard } from '@/components/feedback/system-status-card';

export default function SessionExpiredPage() {
  return (
    <SystemStatusCard
      code="401 · Session Expired"
      title="Your Session Has Timed Out"
      description="For your account safety, inactive trading workspace sessions expire automatically. Sign back in to resume."
      icon={<Clock className="h-7 w-7" />}
      primaryHref="/login"
      primaryLabel="Sign In Again"
    />
  );
}
