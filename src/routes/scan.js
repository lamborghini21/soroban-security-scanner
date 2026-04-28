/**
 * Scan Routes - Contract security scanning endpoints
 */

const express = require('express');
const router = express.Router();
const { scanContract, getScanResult } = require('../services/scanService');
const { validateContractId, validateScanRequest } = require('../utils/validators');

/**
 * GET /api/scan/:contractId
 * Scan a specific Soroban contract for security vulnerabilities
 */
router.get('/:contractId', async (req, res) => {
  try {
    const { contractId } = req.params;
    
    // Validate contract ID
    const validation = validateContractId(contractId);
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Invalid contract ID',
        message: validation.error,
        offline: false,
      });
    }

    // Perform scan
    const scanResult = await scanContract(contractId);
    
    res.json({
      data: scanResult,
      message: 'Contract scan completed',
      timestamp: new Date().toISOString(),
      offline: false,
    });
  } catch (error) {
    console.error('Scan error:', error);
    res.status(500).json({
      error: 'Scan failed',
      message: error.message,
      offline: false,
    });
  }
});

/**
 * POST /api/scan
 * Queue a new contract scan (supports offline queuing)
 */
router.post('/', async (req, res) => {
  try {
    const scanRequest = req.body;
    
    // Validate scan request
    const validation = validateScanRequest(scanRequest);
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Invalid scan request',
        message: validation.error,
        offline: false,
      });
    }

    // Queue scan for processing
    const scanId = await scanContract(scanRequest.contractId, scanRequest.options);
    
    res.status(202).json({
      data: { scanId },
      message: 'Scan queued for processing',
      timestamp: new Date().toISOString(),
      offline: false,
    });
  } catch (error) {
    console.error('Queue scan error:', error);
    res.status(500).json({
      error: 'Failed to queue scan',
      message: error.message,
      offline: false,
    });
  }
});

/**
 * GET /api/scan/result/:scanId
 * Get results of a specific scan
 */
router.get('/result/:scanId', async (req, res) => {
  try {
    const { scanId } = req.params;
    
    const result = await getScanResult(scanId);
    
    if (!result) {
      return res.status(404).json({
        error: 'Scan result not found',
        message: `No scan found with ID: ${scanId}`,
        offline: false,
      });
    }

    res.json({
      data: result,
      message: 'Scan result retrieved',
      timestamp: new Date().toISOString(),
      offline: false,
    });
  } catch (error) {
    console.error('Get scan result error:', error);
    res.status(500).json({
      error: 'Failed to retrieve scan result',
      message: error.message,
      offline: false,
    });
  }
});

module.exports = router;
