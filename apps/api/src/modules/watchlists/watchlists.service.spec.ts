import { BadRequestException } from '@nestjs/common';
import { WatchlistsService } from './watchlists.service';
import type { PersistenceService } from '../../persistence/persistence.service';

describe('WatchlistsService', () => {
  it('enforces supported catalog validation when adding symbol', async () => {
    const mockPersistence = {
      getWorkspace: jest.fn(),
      saveWorkspace: jest.fn(),
    } as unknown as PersistenceService;

    const service = new WatchlistsService(mockPersistence);
    await expect(
      service.addSymbol('usr_demo', 'wl_1', 'UNSUPPORTED_XYZ'),
    ).rejects.toThrow(BadRequestException);
  });
});
