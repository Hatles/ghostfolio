import { SyncProvider } from '@ghostfolio/common/lib/interfaces/sync-provider.interface';

import { Test, TestingModule } from '@nestjs/testing';

import { SyncProviderManager } from './sync-provider.manager';

describe('SyncProviderManager', () => {
  let service: SyncProviderManager;

  const mockProvider: SyncProvider = {
    id: 'mock-provider',
    name: 'Mock Provider',
    parameters: [],
    sync: jest.fn()
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SyncProviderManager]
    }).compile();

    service = module.get<SyncProviderManager>(SyncProviderManager);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a provider', () => {
      service.register(mockProvider);
      expect(service.get('mock-provider')).toEqual(mockProvider);
    });
  });

  describe('get', () => {
    it('should return a provider by id', () => {
      service.register(mockProvider);
      expect(service.get('mock-provider')).toEqual(mockProvider);
    });

    it('should return undefined for an unknown provider', () => {
      expect(service.get('unknown-provider')).toBeUndefined();
    });
  });

  describe('getAll', () => {
    it('should return all registered providers', () => {
      service.register(mockProvider);
      expect(service.getAll()).toEqual([mockProvider]);
    });

    it('should return an empty array if no providers are registered', () => {
      expect(service.getAll()).toEqual([]);
    });
  });
});
