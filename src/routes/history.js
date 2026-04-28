/**
 * History Routes - Scan history and results endpoints
 */

const express = require('express');
const router = express.Router();
const { getScanHistory, deleteScanResult } = require('../services/scanService');

/**
 * GET /api/history
 * Get scan history with pagination and filtering
 */
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, contractId, severity } = req.query;
    
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      contractId,
      severity,
    };

    const history = await getScanHistory(options);
    
    res.json({
      data: history.scans,
      pagination: {
        page: history.page,
        limit: history.limit,
        total: history.total,
        pages: Math.ceil(history.total / history.limit),
      },
      message: 'Scan history retrieved',
      timestamp: new Date().toISOString(),
      offline: false,
    });
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({
      error: 'Failed to retrieve scan history',
      message: error.message,
      offline: false,
    });
  }
});

/**
 * DELETE /api/history/:scanId
 * Delete a specific scan result
 */
router.delete('/:scanId', async (req, res) => {
  try {
    const { scanId } = req.params;
    
    const deleted = await deleteScanResult(scanId);
    
    if (!deleted) {
      return res.status(404).json({
        error: 'Scan result not found',
        message: `No scan found with ID: ${scanId}`,
        offline: false,
      });
    }

    res.json({
      message: 'Scan result deleted successfully',
      timestamp: new Date().toISOString(),
      offline: false,
    });
  } catch (error) {
    console.error('Delete scan error:', error);
    res.status(500).json({
      error: 'Failed to delete scan result',
      message: error.message,
      offline: false,
    });
  }
});

module.exports = router;
