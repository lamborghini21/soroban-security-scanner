/**
 * Input Validators for Soroban Security Scanner
 */

/**
 * Validate Soroban contract ID
 */
function validateContractId(contractId) {
  if (!contractId || typeof contractId !== 'string') {
    return {
      isValid: false,
      error: 'Contract ID is required and must be a string',
    };
  }

  // Soroban contract IDs are typically 56-character hex strings starting with 'C'
  const sorobanContractPattern = /^C[A-Z2-7]{55}$/;
  
  if (!sorobanContractPattern.test(contractId)) {
    return {
      isValid: false,
      error: 'Invalid Soroban contract ID format. Expected format: C[A-Z2-7]{55}',
    };
  }

  return { isValid: true };
}

/**
 * Validate scan request payload
 */
function validateScanRequest(request) {
  if (!request || typeof request !== 'object') {
    return {
      isValid: false,
      error: 'Scan request must be a valid object',
    };
  }

  const { contractId, options } = request;

  // Validate contract ID
  const contractValidation = validateContractId(contractId);
  if (!contractValidation.isValid) {
    return contractValidation;
  }

  // Validate options if provided
  if (options && typeof options !== 'object') {
    return {
      isValid: false,
      error: 'Options must be an object',
    };
  }

  // Validate specific options
  if (options) {
    const validOptions = ['depth', 'includeTests', 'severity'];
    const invalidOptions = Object.keys(options).filter(key => !validOptions.includes(key));
    
    if (invalidOptions.length > 0) {
      return {
        isValid: false,
        error: `Invalid options: ${invalidOptions.join(', ')}. Valid options: ${validOptions.join(', ')}`,
      };
    }

    if (options.depth && (typeof options.depth !== 'number' || options.depth < 1 || options.depth > 10)) {
      return {
        isValid: false,
        error: 'Depth must be a number between 1 and 10',
      };
    }

    if (options.includeTests !== undefined && typeof options.includeTests !== 'boolean') {
      return {
        isValid: false,
        error: 'includeTests must be a boolean',
      };
    }

    if (options.severity && !['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(options.severity)) {
      return {
        isValid: false,
        error: 'Severity must be one of: LOW, MEDIUM, HIGH, CRITICAL',
      };
    }
  }

  return { isValid: true };
}

/**
 * Validate pagination parameters
 */
function validatePagination(params) {
  const { page, limit } = params;

  if (page !== undefined) {
    const pageNum = parseInt(page);
    if (isNaN(pageNum) || pageNum < 1) {
      return {
        isValid: false,
        error: 'Page must be a positive integer',
      };
    }
  }

  if (limit !== undefined) {
    const limitNum = parseInt(limit);
    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      return {
        isValid: false,
        error: 'Limit must be a number between 1 and 100',
      };
    }
  }

  return { isValid: true };
}

/**
 * Validate rule ID
 */
function validateRuleId(ruleId) {
  if (!ruleId || typeof ruleId !== 'string') {
    return {
      isValid: false,
      error: 'Rule ID is required and must be a string',
    };
  }

  const validRuleIds = ['reentrancy', 'integer-overflow', 'unchecked-call', 'access-control', 'logic-error'];
  
  if (!validRuleIds.includes(ruleId.toLowerCase())) {
    return {
      isValid: false,
      error: `Invalid rule ID. Valid IDs: ${validRuleIds.join(', ')}`,
    };
  }

  return { isValid: true };
}

/**
 * Sanitize and validate search query
 */
function validateSearchQuery(query) {
  if (query && typeof query !== 'string') {
    return {
      isValid: false,
      error: 'Search query must be a string',
    };
  }

  if (query && query.length > 100) {
    return {
      isValid: false,
      error: 'Search query must be less than 100 characters',
    };
  }

  return { isValid: true };
}

module.exports = {
  validateContractId,
  validateScanRequest,
  validatePagination,
  validateRuleId,
  validateSearchQuery,
};
