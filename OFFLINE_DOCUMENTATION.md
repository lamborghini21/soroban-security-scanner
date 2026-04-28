# Soroban Security Scanner - Offline Functionality Documentation

## Overview

The Soroban Security Scanner now includes comprehensive offline functionality, allowing users to perform security analysis of Soroban smart contracts even without an internet connection. This implementation includes service workers, client-side storage, and automatic synchronization.

## Features

### 🔍 Core Offline Features

- **Contract Scanning**: Analyze Soroban contracts for security vulnerabilities offline
- **Scan Results**: Access cached scan results and security reports
- **Security Rules**: View vulnerability definitions and detection rules
- **Scan History**: Browse previous scan results without internet
- **Auto-Sync**: Queue scans and sync when connection is restored
- **PWA Support**: Installable as a progressive web app

### 📱 User Experience

- **Offline Detection**: Automatic detection of connection status
- **Visual Indicators**: Clear online/offline status indicators
- **Graceful Fallbacks**: Serve cached data when network is unavailable
- **Sync Notifications**: Inform users when scans are completed
- **Queue Management**: Track queued scans and their status

## Architecture

### Service Worker (`/public/sw.js`)

The service worker implements intelligent caching strategies:

- **Network-first for API calls**: Try network first, fallback to cache
- **Cache-first for static assets**: Serve static files from cache when possible
- **TTL-based cache expiration**: Different TTL for different data types
- **Automatic cleanup**: Remove expired cache entries

### Client Storage (`/public/offline-storage.js`)

Provides IndexedDB-based storage for:

- **Scan Results**: Complete scan results with vulnerability details
- **Security Rules**: Categorized vulnerability definitions
- **API Cache**: Cached API responses with TTL
- **Scan Queue**: Operations pending synchronization
- **Favorites**: User's favorite contracts

### Sync Manager (`/public/offline-sync.js`)

Handles offline-to-online synchronization:

- **Operation Queuing**: Queue failed scans for retry
- **Automatic Retry**: Exponential backoff retry logic
- **Conflict Resolution**: Handle sync conflicts gracefully
- **Progress Tracking**: Monitor sync progress and status

## Implementation Details

### Cache Strategies

#### API Endpoints
- **GET /api/scan/:contractId**: 30-minute TTL
- **GET /api/history**: 15-minute TTL
- **GET /api/rules**: 1-hour TTL
- **GET /health**: 5-minute TTL

#### Static Assets
- **HTML pages**: Cache-first strategy
- **JavaScript files**: Cache-first with 1-day TTL
- **CSS files**: Cache-first with 1-day TTL

### Data Flow

1. **Online Mode**:
   - Scan requests go to network
   - Successful responses are cached
   - UI shows real-time scan results

2. **Offline Mode**:
   - Scan requests fallback to cached data
   - New scans are queued for later execution
   - UI shows cached results with offline indicators

3. **Reconnection**:
   - Scan queue is processed automatically
   - Cache is updated with fresh results
   - Failed scans are retried with exponential backoff

### Browser Support

- **Service Workers**: Chrome, Firefox, Safari, Edge
- **IndexedDB**: All modern browsers
- **Cache API**: All modern browsers
- **Fallback**: Graceful degradation for unsupported browsers

## Usage

### For Users

1. **Install PWA**: Add to home screen for offline access
2. **Automatic Caching**: Scan results are cached automatically
3. **Offline Access**: Open scanner without internet for cached data
4. **Queue Scans**: New scans are queued when offline
5. **Auto Sync**: Queued scans execute when connection returns

### For Developers

#### Integration

```html
<!-- Include in your HTML -->
<script src="/offline-storage.js"></script>
<script src="/offline-sync.js"></script>
<script src="/offline-integration.js"></script>
```

#### API Usage

```javascript
// Check offline status
const status = window.sorobanSecurityScannerOffline.getOfflineStatus();

// Force sync
await window.sorobanSecurityScannerOffline.forceSync();

// Clear offline data
await window.sorobanSecurityScannerOffline.clearOfflineData();

// Export scan data
await window.sorobanSecurityScannerOffline.exportScanData();
```

#### Custom Storage

```javascript
// Store scan result
const storage = new SecurityScannerStorage();
await storage.init();
await storage.storeScanResult(scanData);

// Retrieve cached result
const cachedResult = await storage.getScanResult(scanId);

// Get scan history
const history = await storage.getAllScanResults({ limit: 20 });
```

## Configuration

### Environment Variables

```env
# Offline functionality is enabled by default
# No additional configuration required
PORT=3000
ALLOWED_ORIGINS=http://localhost:3000
```

### Cache TTL Settings

Modify TTL in `public/sw.js`:

```javascript
const CACHE_TTL = {
  scanResults: 30 * 60 * 1000,    // 30 minutes
  history: 15 * 60 * 1000,        // 15 minutes
  rules: 60 * 60 * 1000,          // 1 hour
  health: 5 * 60 * 1000,          // 5 minutes
  default: 10 * 60 * 1000         // 10 minutes
};
```

## Testing

### Unit Tests

Run offline functionality tests:

```bash
npm test -- src/__tests__/offline.test.js
```

### Manual Testing

1. **Offline Simulation**:
   - Open DevTools → Network → Offline
   - Navigate through the scanner
   - Verify cached scan results are displayed

2. **Sync Testing**:
   - Go offline, queue some scans
   - Go back online
   - Verify scans execute automatically

3. **PWA Testing**:
   - Install scanner as PWA
   - Test offline access
   - Verify app updates correctly

## Security Considerations

### Data Protection

- All cached data is stored locally using IndexedDB
- No sensitive contract code is stored in localStorage
- IndexedDB follows same-origin policy
- Service worker scope is limited to origin

### Best Practices

- Validate cached scan results before use
- Implement cache versioning for updates
- Clear sensitive data on logout
- Use HTTPS in production

### Vulnerability Detection

The scanner detects various security vulnerabilities:

- **Reentrancy**: Recursive call vulnerabilities
- **Integer Overflow**: Arithmetic overflow/underflow
- **Access Control**: Improper permission checks
- **Logic Errors**: Flaws in contract logic
- **External Calls**: Unchecked contract interactions

## Performance Considerations

### Cache Size Limits

- **IndexedDB**: Typically 50% of available disk space
- **Cache API**: Varies by browser (often ~50MB)
- **LocalStorage**: ~5MB limit (not used for sensitive data)

### Optimization Tips

- Implement cache size monitoring
- Use efficient data structures for scan results
- Regular cleanup of expired cache entries
- Compress large scan results before caching

## Troubleshooting

### Common Issues

#### Service Worker Not Registering
- Check browser console for errors
- Ensure serving over HTTPS (except localhost)
- Verify service worker file exists at `/sw.js`

#### Cache Not Working
- Clear browser cache and reload
- Check IndexedDB storage in DevTools
- Verify cache headers are set correctly

#### Sync Not Working
- Check network connection status
- Verify scan queue in IndexedDB
- Monitor console for sync errors

### Debug Tools

#### Browser DevTools
- **Application Tab**: View IndexedDB, Cache Storage
- **Network Tab**: Monitor service worker activity
- **Console Tab**: Check for offline-related logs

#### Service Worker Debugging
```javascript
// In browser console
navigator.serviceWorker.getRegistration().then(reg => {
  reg.active.postMessage({ type: 'CACHE_STATUS' });
});
```

## Future Enhancements

### Planned Features

- **Background Sync**: More robust background sync API
- **Cache Compression**: Reduce storage footprint
- **Selective Sync**: Choose which scans to sync
- **Offline Analytics**: Track offline usage patterns
- **Advanced Filtering**: Filter cached results by severity

### API Extensions

- **WebSocket Support**: Real-time scan updates
- **Push Notifications**: Notify about scan completions
- **Batch Scanning**: Queue multiple contracts
- **Export/Import**: Backup and restore scan data

## API Reference

### Core Endpoints

- `GET /api/scan/:contractId` - Scan contract (cached offline)
- `POST /api/scan` - Queue new scan (offline queuing)
- `GET /api/history` - Get scan history (cached offline)
- `GET /api/rules` - Get security rules (cached offline)
- `GET /health` - Health check (offline indicator)

### Offline-Specific Headers

All API responses include:
- `offline: true/false` - Indicates if response is from cache
- `timestamp` - Response generation time
- `cachedAt` - When data was cached (if applicable)

## Support

### Getting Help

- Check browser console for errors
- Review this documentation
- Test with different network conditions
- Monitor storage usage in DevTools

### Contributing

When contributing to offline functionality:

1. Test with multiple browsers
2. Verify cache behavior works correctly
3. Update documentation
4. Add appropriate tests
5. Consider security implications

---

**Note**: This offline functionality is designed to enhance user experience and provide resilience against network issues. It complements the online Soroban Security Scanner and does not replace the need for a stable internet connection for optimal performance and real-time vulnerability detection.
