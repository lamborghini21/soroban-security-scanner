/**
 * Rules Routes - Security rules and vulnerability definitions
 */

const express = require('express');
const router = express.Router();
const { getSecurityRules, getRuleById } = require('../services/rulesService');

/**
 * GET /api/rules
 * Get all security rules and vulnerability definitions
 */
router.get('/', async (req, res) => {
  try {
    const { category, severity } = req.query;
    
    const rules = await getSecurityRules({ category, severity });
    
    res.json({
      data: rules,
      message: 'Security rules retrieved',
      timestamp: new Date().toISOString(),
      offline: false,
    });
  } catch (error) {
    console.error('Rules error:', error);
    res.status(500).json({
      error: 'Failed to retrieve security rules',
      message: error.message,
      offline: false,
    });
  }
});

/**
 * GET /api/rules/:ruleId
 * Get a specific security rule by ID
 */
router.get('/:ruleId', async (req, res) => {
  try {
    const { ruleId } = req.params;
    
    const rule = await getRuleById(ruleId);
    
    if (!rule) {
      return res.status(404).json({
        error: 'Rule not found',
        message: `No rule found with ID: ${ruleId}`,
        offline: false,
      });
    }

    res.json({
      data: rule,
      message: 'Security rule retrieved',
      timestamp: new Date().toISOString(),
      offline: false,
    });
  } catch (error) {
    console.error('Get rule error:', error);
    res.status(500).json({
      error: 'Failed to retrieve security rule',
      message: error.message,
      offline: false,
    });
  }
});

module.exports = router;
