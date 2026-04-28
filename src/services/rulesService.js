/**
 * Rules Service - Security rules and vulnerability definitions
 */

const { SECURITY_RULES } = require('./scanService');

/**
 * Get all security rules with optional filtering
 */
function getSecurityRules(filters = {}) {
  const { category, severity } = filters;
  
  let rules = Object.values(SECURITY_RULES);
  
  // Apply filters
  if (category) {
    rules = rules.filter(rule => rule.category === category);
  }
  
  if (severity) {
    rules = rules.filter(rule => rule.severity === severity);
  }
  
  return rules;
}

/**
 * Get specific rule by ID
 */
function getRuleById(ruleId) {
  return SECURITY_RULES[ruleId.toUpperCase()] || null;
}

/**
 * Get rules by category
 */
function getRulesByCategory(category) {
  return getSecurityRules({ category });
}

/**
 * Get rules by severity
 */
function getRulesBySeverity(severity) {
  return getSecurityRules({ severity });
}

module.exports = {
  getSecurityRules,
  getRuleById,
  getRulesByCategory,
  getRulesBySeverity,
};
