'use client';

import React, { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Save, Sliders } from 'lucide-react';
import { toast } from 'sonner';
import type { NotificationPreferences } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { NotificationsSubNav } from '@/components/notifications/notifications-sub-nav';
import { SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

export default function NotificationPreferencesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['settings', 'notifications'],
    queryFn: () => apiFetch<NotificationPreferences>('/settings/notifications'),
  });

  const [prefs, setPrefs] = useState<NotificationPreferences | null>(null);

  useEffect(() => {
    if (data) setPrefs(data);
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: (body: NotificationPreferences) =>
      apiFetch('/settings/notifications', { method: 'PUT', json: body }),
    onSuccess: () => toast.success('Notification preferences saved'),
  });

  return (
    <AppShell
      title="Notification Preferences"
      subtitle="Control in-app delivery, browser alerts, category subscriptions, and quiet hours."
      icon={<Sliders className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <NotificationsSubNav />

        {isLoading || !prefs ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="tk-card max-w-2xl p-6 space-y-4 text-xs">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-semibold text-white">In-App Real-Time Notifications (WebSocket)</span>
              <input
                type="checkbox"
                checked={prefs.inAppEnabled}
                onChange={(e) => setPrefs({ ...prefs, inAppEnabled: e.target.checked })}
                className="h-4 w-4 accent-amber-400"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-semibold text-white">Quiet Hours Mode</span>
              <input
                type="checkbox"
                checked={prefs.quietHoursEnabled}
                onChange={(e) => setPrefs({ ...prefs, quietHoursEnabled: e.target.checked })}
                className="h-4 w-4 accent-amber-400"
              />
            </label>

            <div className="border-t border-slate-800 pt-3 space-y-2">
              <div className="font-bold text-gold-bright">Category Channels</div>
              {Object.entries(prefs.categories).map(([cat, val]) => (
                <label key={cat} className="flex items-center justify-between cursor-pointer">
                  <span className="text-slate-300">{cat.replace('_', ' ')}</span>
                  <input
                    type="checkbox"
                    checked={val}
                    onChange={(e) =>
                      setPrefs({
                        ...prefs,
                        categories: { ...prefs.categories, [cat]: e.target.checked },
                      })
                    }
                    className="h-4 w-4 accent-amber-400"
                  />
                </label>
              ))}
            </div>

            <button
              type="button"
              onClick={() => saveMutation.mutate(prefs)}
              className="tk-gold-cta inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-bold"
            >
              <Save className="h-4 w-4" /> Save Preferences
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
