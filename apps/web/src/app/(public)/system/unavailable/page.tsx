import React from 'react';
import { ServerCrash } from 'lucide-react';
import { SystemStatusCard } from '@/components/feedback/system-status-card';

export default function ServiceUnavailablePage() {
  return (
    <SystemStatusCard
      code="503 · Service Unavailable"
      title="Analytics Engine Temporarily Unavailable"
      description="The backend intelligence service could not be reached. Please retry in a few moments."
      icon={<ServerCrash className="h-7 w-7" />}
    />
  );
}
