import { Controller, Get } from '@nestjs/common';
import { MlBridgeService } from '../../ml-bridge/ml-bridge.service';
import { PersistenceService } from '../../persistence/persistence.service';

@Controller()
export class SystemController {
  constructor(
    private readonly mlBridge: MlBridgeService,
    private readonly persistence: PersistenceService,
  ) {}

  @Get('system/health')
  async health() {
    const mlStatus = await this.mlBridge.getStatus();
    const persistence = this.persistence.getPersistenceInfo();
    return {
      status: 'ok',
      service: 'trader-king-api',
      persistenceMode: persistence.mode,
      mlEngineConnected: mlStatus.connected,
      provenance: mlStatus.provenance,
      timestamp: new Date().toISOString(),
    };
  }

  @Get('system/live')
  live() {
    return { status: 'alive', uptimeSec: Math.round(process.uptime()) };
  }

  @Get('system/ready')
  ready() {
    const persistence = this.persistence.getPersistenceInfo();
    return {
      status: 'ready',
      persistenceMode: persistence.mode,
      timestamp: new Date().toISOString(),
    };
  }

  @Get('system/about')
  about() {
    return {
      name: 'Trader King',
      version: '1.0.0',
      engine: 'MPFM — Multi-Philosophy Financial Model',
      executionPolicy:
        'Decision-support only. No autonomous real-money order placement, modification, or cancellation.',
      disclaimers: [
        'AI suggestions (TRADE / WAIT / NO TRADE) are informational analytics, not registered financial advice.',
        'Simulated/delayed market values are clearly marked when a licensed real-time exchange feed is absent.',
        'All manual orders are executed solely by the trader on their external broker terminal.',
      ],
      legalLinks: [
        { label: 'Terms of Service', slug: 'terms' },
        { label: 'Privacy Policy', slug: 'privacy' },
        { label: 'Risk Disclosure', slug: 'risk-disclosure' },
      ],
    };
  }

  @Get('support/faq')
  faq() {
    return {
      categories: [
        {
          id: 'decisions',
          title: 'Understanding AI Decisions',
          items: [
            {
              q: 'What do TRADE, WAIT, and NO TRADE mean?',
              a: 'TRADE indicates evidence currently supports a defined setup with clear invalidation. WAIT means setup criteria are partially met and require confirmation. NO TRADE indicates conflicting signals, poor risk-reward, or elevated risk.',
            },
            {
              q: 'Does Trader King automatically place trades with my broker?',
              a: 'No. Trader King never places, modifies, or cancels live broker orders automatically. Broker integrations operate strictly in Read-Only Sync mode.',
            },
          ],
        },
        {
          id: 'risk',
          title: 'Position Sizing & Risk Management',
          items: [
            {
              q: 'How does the Trade Planner calculate recommended quantity?',
              a: 'Quantity is computed deterministically from your allocated capital, max risk % per trade, and the distance between your planned entry price and stop-loss level.',
            },
          ],
        },
      ],
    };
  }
}
