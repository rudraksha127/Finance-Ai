import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { SystemStatusCard } from '@/components/feedback/system-status-card';

export default function UnauthorizedPage() {
  return (
    <SystemStatusCard
      code="403 · Unauthorized"
      title="Access Restricted"
      description="Your current session does not have permission to view this resource. Sign in with your Trader King credentials."
      icon={<ShieldAlert className="h-7 w-7" />}
      primaryHref="/login"
      primaryLabel="Go to Login"
    />
  );
}
