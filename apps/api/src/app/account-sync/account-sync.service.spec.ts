import { PrismaService } from '@ghostfolio/api/services/prisma/prisma.service';
import {
  CreateAccountSyncDto,
  UpdateAccountSyncDto
} from '@ghostfolio/common/lib/dtos/account-sync.dto';
import { SyncProvider } from '@ghostfolio/common/lib/interfaces/sync-provider.interface';

import { getQueueToken } from '@nestjs/bull';
import { Test, TestingModule } from '@nestjs/testing';
import { Queue } from 'bull';

import { SyncProviderManager } from '../sync/sync-provider.manager';
import { AccountSyncService } from './account-sync.service';

describe('AccountSyncService', () => {
  let service: AccountSyncService;
  let prismaService: PrismaService;
  let syncProviderManager: SyncProviderManager;
  let syncQueue: Queue;

  const mockAccountSync = {
    id: 'some-id',
    userId: 'user-id',
    providerId: 'sample-provider',
    configuration: {},
    syncFrequency: 'daily',
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockSyncProvider: SyncProvider = {
    id: 'sample-provider',
    name: 'Sample Provider',
    parameters: [],
    sync: jest.fn()
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccountSyncService,
        {
          provide: PrismaService,
          useValue: {
            accountSync: {
              create: jest.fn().mockResolvedValue(mockAccountSync),
              findMany: jest.fn().mockResolvedValue([mockAccountSync]),
              update: jest.fn().mockResolvedValue(mockAccountSync),
              delete: jest.fn().mockResolvedValue(mockAccountSync),
              findUnique: jest.fn().mockResolvedValue(mockAccountSync)
            }
          }
        },
        {
          provide: SyncProviderManager,
          useValue: {
            get: jest.fn().mockReturnValue(mockSyncProvider)
          }
        },
        {
          provide: getQueueToken('sync'),
          useValue: {
            add: jest.fn()
          }
        }
      ]
    }).compile();

    service = module.get<AccountSyncService>(AccountSyncService);
    prismaService = module.get<PrismaService>(PrismaService);
    syncProviderManager = module.get<SyncProviderManager>(SyncProviderManager);
    syncQueue = module.get<Queue>(getQueueToken('sync'));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an account sync', async () => {
      const createDto: CreateAccountSyncDto = {
        providerId: 'sample-provider',
        configuration: {},
        syncFrequency: 'daily'
      };
      const result = await service.create('user-id', createDto);
      expect(prismaService.accountSync.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-id',
          providerId: 'sample-provider',
          configuration: {},
          syncFrequency: 'daily',
          status: 'active'
        }
      });
      expect(result).toEqual(mockAccountSync);
    });

    it('should throw an error if provider not found', async () => {
      (syncProviderManager.get as jest.Mock).mockReturnValueOnce(undefined);
      const createDto: CreateAccountSyncDto = {
        providerId: 'unknown-provider',
        configuration: {},
        syncFrequency: 'daily'
      };
      await expect(service.create('user-id', createDto)).rejects.toThrow(
        'Sync provider with ID unknown-provider not found.'
      );
    });
  });

  describe('findAll', () => {
    it('should return all account syncs for a user', async () => {
      const result = await service.findAll('user-id');
      expect(prismaService.accountSync.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-id' }
      });
      expect(result).toEqual([mockAccountSync]);
    });
  });

  describe('update', () => {
    it('should update an account sync', async () => {
      const updateDto: UpdateAccountSyncDto = {
        configuration: { newKey: 'newValue' },
        syncFrequency: 'hourly'
      };
      const result = await service.update('some-id', 'user-id', updateDto);
      expect(prismaService.accountSync.update).toHaveBeenCalledWith({
        where: { id: 'some-id', userId: 'user-id' },
        data: {
          configuration: { newKey: 'newValue' },
          syncFrequency: 'hourly'
        }
      });
      expect(result).toEqual(mockAccountSync);
    });
  });

  describe('remove', () => {
    it('should remove an account sync', async () => {
      const result = await service.remove('some-id', 'user-id');
      expect(prismaService.accountSync.delete).toHaveBeenCalledWith({
        where: { id: 'some-id', userId: 'user-id' }
      });
      expect(result).toEqual(mockAccountSync);
    });
  });

  describe('syncNow', () => {
    it('should add a sync job to the queue', async () => {
      await service.syncNow('some-id', 'user-id');
      expect(prismaService.accountSync.findUnique).toHaveBeenCalledWith({
        where: { id: 'some-id', userId: 'user-id' }
      });
      expect(syncQueue.add).toHaveBeenCalledWith('process-sync', {
        accountSyncId: 'some-id'
      });
    });

    it('should throw an error if account sync not found', async () => {
      (prismaService.accountSync.findUnique as jest.Mock).mockResolvedValueOnce(
        undefined
      );
      await expect(
        service.syncNow('non-existent-id', 'user-id')
      ).rejects.toThrow('Account sync with ID non-existent-id not found.');
    });
  });
});
