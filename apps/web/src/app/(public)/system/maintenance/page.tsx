import React from 'react';
import { Wrench } from 'lucide-react';
import { SystemStatusCard } from '@/components/feedback/system-status-card';

export default function MaintenancePage() {
  return (
    <SystemStatusCard
      code="503 · Scheduled Maintenance"
      title="Platform Maintenance Window"
      description="Trader King is applying market-data and MPFM model calibration updates. Open broker positions remain unaffected on your broker terminal."
      icon={<Wrench className="h-7 w-7" />}
    />
  );
}
