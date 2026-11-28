import { MlBridgeService } from './ml-bridge.service';

describe('MlBridgeService', () => {
  const service = new MlBridgeService();

  it('maps external BUY/SELL/NO_TRADE signals safely to human-decision states', () => {
    expect(service.mapExternalSignal('NO_TRADE', 0.95)).toBe('NO_TRADE');
    expect(service.mapExternalSignal('BUY', 0.72)).toBe('TRADE');
    expect(service.mapExternalSignal('SELL', 0.52)).toBe('WAIT');
  });
});
