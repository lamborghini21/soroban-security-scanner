# Soroban Security Scanner

A comprehensive security scanner for Soroban smart contracts with offline functionality.

## Features

- 🔍 **Contract Security Scanning**: Analyze Soroban contracts for vulnerabilities
- 📱 **Offline Support**: Scan contracts and view results offline
- 🔄 **Auto-Sync**: Queue scans and sync when connection is restored
- 💾 **Local Storage**: Cache scan results and contract data locally
- 🛡️ **Security Rules**: Comprehensive vulnerability detection
- 📊 **Reporting**: Detailed security reports and recommendations

## Offline Capabilities

- Contract analysis results are cached for offline access
- Scan history available without internet connection
- Queued scans execute automatically when online
- PWA support for mobile and desktop use

## Installation

```bash
npm install
```

## Usage

```bash
npm start
```

## API Endpoints

- `GET /api/scan/:contractId` - Scan a contract
- `GET /api/history` - View scan history
- `GET /api/rules` - Get security rules
- `POST /api/scan` - Queue new scan

## Development

```bash
npm run dev
```

## Testing

```bash
npm test
```
