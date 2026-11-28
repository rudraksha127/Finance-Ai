import React from 'react';
import { Compass } from 'lucide-react';
import { SystemStatusCard } from '@/components/feedback/system-status-card';

export default function NotFoundPage() {
  return (
    <SystemStatusCard
      code="404 · Route Not Found"
      title="Screen or Instrument Not Found"
      description="The requested route or symbol could not be located in Trader King. Return to your workspace dashboard to continue."
      icon={<Compass className="h-7 w-7" />}
    />
  );
}
