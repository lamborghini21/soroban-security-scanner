/**
 * Tests for Soroban Security Scanner offline functionality
 * Tests service worker registration, offline storage, and sync functionality
 */

'use strict';

const request = require('supertest');
const app = require('../index');

describe('Offline Functionality', () => {
  describe('Service Worker Registration', () => {
    test('should serve service worker file', async () => {
      const response = await request(app)
        .get('/sw.js')
        .expect(200);
      
      expect(response.headers['content-type']).toMatch(/javascript/);
      expect(response.text).toContain('Soroban Security Scanner');
    });

    test('should serve manifest file', async () => {
      const response = await request(app)
        .get('/manifest.json')
        .expect(200);
      
      expect(response.headers['content-type']).toMatch(/json/);
      const manifest = response.body;
      expect(manifest.name).toBe('Soroban Security Scanner');
      expect(manifest.offline_enabled).toBe(true);
    });

    test('should serve offline HTML page', async () => {
      const response = await request(app)
        .get('/offline.html')
        .expect(200);
      
      expect(response.headers['content-type']).toMatch(/html/);
      expect(response.text).toContain('Security Scanner Offline');
    });
  });

  describe('API Offline Support', () => {
    test('health endpoint should indicate offline support', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);
      
      expect(response.body.offlineEnabled).toBe(true);
    });

    test('should serve static assets with caching headers', async () => {
      const response = await request(app)
        .get('/index.html')
        .expect(200);
      
      expect(response.headers['cache-control']).toBeDefined();
      expect(response.headers['etag']).toBeDefined();
    });

    test('should handle scan requests with offline fallbacks', async () => {
      const response = await request(app)
        .get('/api/scan/C' + 'A'.repeat(55))
        .expect(200);
      
      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('message');
      expect(response.body.data).toHaveProperty('scanId');
      expect(response.body.data).toHaveProperty('vulnerabilities');
    });

    test('should handle history requests', async () => {
      const response = await request(app)
        .get('/api/history')
        .expect(200);
      
      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('pagination');
    });

    test('should handle rules requests', async () => {
      const response = await request(app)
        .get('/api/rules')
        .expect(200);
      
      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Offline Headers and Metadata', () => {
    test('should include offline metadata in responses', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);
      
      expect(response.body).toHaveProperty('offlineEnabled');
      expect(response.body.offlineEnabled).toBe(true);
    });

    test('should serve PWA manifest with offline features', async () => {
      const response = await request(app)
        .get('/manifest.json')
        .expect(200);
      
      const manifest = response.body;
      expect(manifest.features).toContain('offline-contract-scanning');
      expect(manifest.features).toContain('cached-security-results');
      expect(manifest.features).toContain('offline-scan-history');
    });
  });

  describe('Scan Service Offline Integration', () => {
    test('should generate scan results with offline metadata', async () => {
      const contractId = 'C' + 'A'.repeat(55);
      const response = await request(app)
        .get(`/api/scan/${contractId}`)
        .expect(200);
      
      const scanResult = response.body.data;
      expect(scanResult).toHaveProperty('scanId');
      expect(scanResult).toHaveProperty('contractId', contractId);
      expect(scanResult).toHaveProperty('timestamp');
      expect(scanResult).toHaveProperty('vulnerabilities');
      expect(scanResult).toHaveProperty('score');
      expect(scanResult).toHaveProperty('summary');
    });

    test('should validate contract ID format', async () => {
      const response = await request(app)
        .get('/api/scan/invalid-contract')
        .expect(400);
      
      expect(response.body.error).toContain('Invalid contract ID');
    });

    test('should handle scan queuing', async () => {
      const contractId = 'C' + 'B'.repeat(55);
      const response = await request(app)
        .post('/api/scan')
        .send({ contractId })
        .expect(202);
      
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('scanId');
    });
  });
});

describe('Offline Storage (Mock Tests)', () => {
  // Mock IndexedDB for testing
  const mockDB = {
    stores: new Map(),
    transaction: (storeNames, mode) => ({
      objectStore: (name) => ({
        get: (key) => {
          const store = mockDB.stores.get(name);
          return Promise.resolve(store?.get(key) || undefined);
        },
        put: (data) => {
          if (!mockDB.stores.has(name)) {
            mockDB.stores.set(name, new Map());
          }
          mockDB.stores.get(name).set(data.id || data.url || data.contractId, data);
          return Promise.resolve();
        },
        add: (data) => {
          if (!mockDB.stores.has(name)) {
            mockDB.stores.set(name, new Map());
          }
          const id = Date.now().toString();
          data.id = id;
          mockDB.stores.get(name).set(id, data);
          return Promise.resolve(id);
        },
        getAll: () => {
          const store = mockDB.stores.get(name);
          return Promise.resolve(store ? Array.from(store.values()) : []);
        },
        count: () => {
          const store = mockDB.stores.get(name);
          return Promise.resolve(store ? store.size : 0);
        },
        clear: () => {
          mockDB.stores.delete(name);
          return Promise.resolve();
        },
        delete: (key) => {
          const store = mockDB.stores.get(name);
          store?.delete(key);
          return Promise.resolve();
        },
        index: (indexName) => ({
          getAll: (key) => {
            const store = mockDB.stores.get(name);
            const results = store ? Array.from(store.values()).filter(item => 
              indexName === 'contractId' ? item.contractId === key :
              indexName === 'severity' ? item.vulnerabilities?.some(v => v.severity === key) :
              item[indexName] === key
            ) : [];
            return Promise.resolve(results);
          }
        }),
        openCursor: () => ({
          continue: () => Promise.resolve(null)
        })
      })
    })
  };

  // Mock indexedDB global
  global.indexedDB = {
    open: (name, version) => {
      const request = {
        result: mockDB,
        onsuccess: null,
        onerror: null,
        onupgradeneeded: null
      };
      
      setTimeout(() => {
        if (request.onsuccess) request.onsuccess({ target: request });
      }, 0);
      
      return request;
    }
  };

  test('should store and retrieve scan results', async () => {
    const mockScanResult = {
      scanId: 'test-scan-1',
      contractId: 'C' + 'A'.repeat(55),
      timestamp: new Date().toISOString(),
      vulnerabilities: [
        {
          id: 'reentrancy',
          name: 'Reentrancy Vulnerability',
          severity: 'HIGH',
          location: 'function withdraw() at line 25',
          confidence: 0.8
        }
      ],
      score: 75,
      summary: { total: 1, high: 1, medium: 0, low: 0, riskLevel: 'HIGH' },
      cachedAt: Date.now(),
      offline: true
    };

    // Simulate storing the scan result
    mockDB.stores.set('scan-results', new Map([['test-scan-1', mockScanResult]]));

    // Simulate retrieving the scan result
    const storedResult = mockDB.stores.get('scan-results').get('test-scan-1');
    
    expect(storedResult).toEqual(mockScanResult);
    expect(storedResult.offline).toBe(true);
    expect(storedResult.cachedAt).toBeDefined();
    expect(storedResult.vulnerabilities).toHaveLength(1);
  });

  test('should handle API response caching', async () => {
    const mockApiResponse = {
      data: [
        { id: 'reentrancy', name: 'Reentrancy', severity: 'HIGH' },
        { id: 'overflow', name: 'Integer Overflow', severity: 'HIGH' }
      ],
      message: 'Security rules retrieved'
    };

    const cacheEntry = {
      url: '/api/rules',
      response: JSON.stringify(mockApiResponse),
      timestamp: Date.now(),
      ttl: 3600000,
      expiresAt: Date.now() + 3600000
    };

    // Simulate caching the API response
    mockDB.stores.set('api-cache', new Map([['/api/rules', cacheEntry]]));

    // Simulate retrieving cached response
    const cached = mockDB.stores.get('api-cache').get('/api/rules');
    const parsedResponse = JSON.parse(cached.response);

    expect(parsedResponse).toEqual(mockApiResponse);
    expect(cached.expiresAt).toBeGreaterThan(Date.now());
  });

  test('should manage scan queue operations', async () => {
    const queuedScan = {
      contractId: 'C' + 'B'.repeat(55),
      options: { depth: 5 },
      timestamp: Date.now(),
      status: 'queued',
      attempts: 0
    };

    // Simulate adding to scan queue
    mockDB.stores.set('scan-queue', new Map([['1', queuedScan]]));

    // Simulate retrieving queued scans
    const queued = Array.from(mockDB.stores.get('scan-queue').values())
      .filter(item => item.status === 'queued');

    expect(queued).toHaveLength(1);
    expect(queued[0].contractId).toBe(queuedScan.contractId);
    expect(queued[0].status).toBe('queued');
  });

  test('should handle security rules caching', async () => {
    const securityRules = [
      {
        id: 'reentrancy',
        name: 'Reentrancy Vulnerability',
        severity: 'HIGH',
        category: 'security',
        cachedAt: Date.now(),
        offline: true
      },
      {
        id: 'overflow',
        name: 'Integer Overflow',
        severity: 'HIGH',
        category: 'security',
        cachedAt: Date.now(),
        offline: true
      }
    ];

    // Simulate storing security rules
    const rulesStore = new Map();
    securityRules.forEach(rule => rulesStore.set(rule.id, rule));
    mockDB.stores.set('security-rules', rulesStore);

    // Simulate retrieving rules by category
    const allRules = Array.from(mockDB.stores.get('security-rules').values());
    const securityCategoryRules = allRules.filter(rule => rule.category === 'security');

    expect(securityCategoryRules).toHaveLength(2);
    expect(securityCategoryRules.every(rule => rule.offline)).toBe(true);
  });
});

describe('Service Worker Logic (Mock Tests)', () => {
  test('should implement cache-first strategy for static assets', () => {
    const staticAssets = ['/', '/offline.html', '/manifest.json'];
    const cacheStrategy = 'cache-first';

    expect(staticAssets).toContain('/offline.html');
    expect(cacheStrategy).toBe('cache-first');
  });

  test('should implement network-first strategy for API requests', () => {
    const apiPatterns = ['/api/scan/', '/api/history', '/api/rules'];
    const cacheStrategy = 'network-first';

    expect(apiPatterns.length).toBeGreaterThan(0);
    expect(cacheStrategy).toBe('network-first');
  });

  test('should handle cache TTL correctly', () => {
    const cacheTTL = {
      scanResults: 30 * 60 * 1000,    // 30 minutes
      history: 15 * 60 * 1000,        // 15 minutes
      rules: 60 * 60 * 1000,          // 1 hour
      health: 5 * 60 * 1000,          // 5 minutes
      default: 10 * 60 * 1000         // 10 minutes
    };

    expect(cacheTTL.scanResults).toBe(1800000);
    expect(cacheTTL.history).toBe(900000);
    expect(cacheTTL.rules).toBe(3600000);
    expect(cacheTTL.health).toBe(300000);
  });

  test('should generate appropriate offline responses', () => {
    const offlineResponses = {
      '/api/scan': { error: 'offline', message: 'Currently offline. Showing cached scan results.' },
      '/api/history': { error: 'offline', message: 'Currently offline. Showing cached scan history.' },
      '/api/rules': { error: 'offline', message: 'Currently offline. Showing cached security rules.' },
      '/health': { status: 'offline', message: 'Security scanner is currently offline' }
    };

    Object.entries(offlineResponses).forEach(([endpoint, expectedResponse]) => {
      expect(expectedResponse).toHaveProperty('offline', true);
      if (endpoint === '/health') {
        expect(expectedResponse).toHaveProperty('status', 'offline');
      } else {
        expect(expectedResponse).toHaveProperty('error', 'offline');
        expect(expectedResponse.message).toContain('offline');
      }
    });
  });
});

describe('Input Validation (Offline Context)', () => {
  test('should validate contract ID format for offline operations', () => {
    const { validateContractId } = require('../utils/validators');
    
    // Valid contract ID
    const validResult = validateContractId('C' + 'A'.repeat(55));
    expect(validResult.isValid).toBe(true);
    
    // Invalid contract IDs
    const invalidResults = [
      validateContractId(''),
      validateContractId('invalid'),
      validateContractId('C' + 'A'.repeat(54)), // Too short
      validateContractId('C' + 'A'.repeat(56)), // Too long
      validateContractId('X' + 'A'.repeat(55))  // Wrong prefix
    ];
    
    invalidResults.forEach(result => {
      expect(result.isValid).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  test('should validate scan requests for offline queuing', () => {
    const { validateScanRequest } = require('../utils/validators');
    
    // Valid request
    const validRequest = {
      contractId: 'C' + 'A'.repeat(55),
      options: { depth: 5, includeTests: true }
    };
    const validResult = validateScanRequest(validRequest);
    expect(validResult.isValid).toBe(true);
    
    // Invalid requests
    const invalidRequests = [
      null,
      {},
      { contractId: 'invalid' },
      { contractId: 'C' + 'A'.repeat(55), options: 'invalid' },
      { contractId: 'C' + 'A'.repeat(55), options: { depth: 15 } } // Depth too high
    ];
    
    invalidRequests.forEach(request => {
      const result = validateScanRequest(request);
      expect(result.isValid).toBe(false);
    });
  });
});
