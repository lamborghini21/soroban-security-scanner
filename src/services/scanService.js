/**
 * Scan Service - Core contract security scanning functionality
 */

const { v4: uuidv4 } = require('uuid');

// In-memory storage for demo purposes (in production, use database)
const scanResults = new Map();
const scanQueue = [];

/**
 * Security vulnerability patterns
 */
const SECURITY_RULES = {
  REENTRANCY: {
    id: 'reentrancy',
    name: 'Reentrancy Vulnerability',
    severity: 'HIGH',
    description: 'Contract may be vulnerable to reentrancy attacks',
    category: 'security',
  },
  INTEGER_OVERFLOW: {
    id: 'integer-overflow',
    name: 'Integer Overflow/Underflow',
    severity: 'HIGH',
    description: 'Potential integer overflow or underflow detected',
    category: 'security',
  },
  UNCHECKED_EXTERNAL_CALL: {
    id: 'unchecked-call',
    name: 'Unchecked External Call',
    severity: 'MEDIUM',
    description: 'External call result is not properly checked',
    category: 'security',
  },
  ACCESS_CONTROL: {
    id: 'access-control',
    name: 'Access Control Issue',
    severity: 'HIGH',
    description: 'Improper access control mechanisms',
    category: 'security',
  },
  LOGIC_ERROR: {
    id: 'logic-error',
    name: 'Logic Error',
    severity: 'MEDIUM',
    description: 'Potential logic error in contract implementation',
    category: 'logic',
  },
};

/**
 * Simulate contract scanning (in production, this would analyze actual contract bytecode)
 */
async function analyzeContract(contractId) {
  // Simulate scanning delay
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

  // Generate mock vulnerabilities based on contract ID
  const vulnerabilities = [];
  const contractHash = contractId.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  
  // Randomly add vulnerabilities based on contract ID
  if (contractHash % 3 === 0) {
    vulnerabilities.push({
      ...SECURITY_RULES.REENTRANCY,
      location: `function withdraw() at line ${10 + (contractHash % 50)}`,
      confidence: 0.8,
    });
  }
  
  if (contractHash % 4 === 0) {
    vulnerabilities.push({
      ...SECURITY_RULES.INTEGER_OVERFLOW,
      location: `function transfer() at line ${20 + (contractHash % 30)}`,
      confidence: 0.9,
    });
  }
  
  if (contractHash % 5 === 0) {
    vulnerabilities.push({
      ...SECURITY_RULES.UNCHECKED_EXTERNAL_CALL,
      location: `function approve() at line ${15 + (contractHash % 40)}`,
      confidence: 0.7,
    });
  }

  return {
    contractId,
    scanId: uuidv4(),
    timestamp: new Date().toISOString(),
    vulnerabilities,
    score: calculateSecurityScore(vulnerabilities),
    summary: generateSummary(vulnerabilities),
  };
}

/**
 * Calculate security score (0-100, higher is better)
 */
function calculateSecurityScore(vulnerabilities) {
  let score = 100;
  
  vulnerabilities.forEach(vuln => {
    switch (vuln.severity) {
      case 'HIGH':
        score -= 25;
        break;
      case 'MEDIUM':
        score -= 15;
        break;
      case 'LOW':
        score -= 5;
        break;
    }
  });
  
  return Math.max(0, score);
}

/**
 * Generate scan summary
 */
function generateSummary(vulnerabilities) {
  const high = vulnerabilities.filter(v => v.severity === 'HIGH').length;
  const medium = vulnerabilities.filter(v => v.severity === 'MEDIUM').length;
  const low = vulnerabilities.filter(v => v.severity === 'LOW').length;
  
  return {
    total: vulnerabilities.length,
    high,
    medium,
    low,
    riskLevel: high > 0 ? 'HIGH' : medium > 2 ? 'MEDIUM' : 'LOW',
  };
}

/**
 * Scan a contract for security vulnerabilities
 */
async function scanContract(contractId, options = {}) {
  console.log(`🔍 Scanning contract: ${contractId}`);
  
  try {
    const result = await analyzeContract(contractId);
    
    // Store result
    scanResults.set(result.scanId, result);
    
    console.log(`✅ Scan completed for ${contractId}. Score: ${result.score}`);
    return result;
  } catch (error) {
    console.error(`❌ Scan failed for ${contractId}:`, error);
    throw error;
  }
}

/**
 * Get scan result by ID
 */
function getScanResult(scanId) {
  return scanResults.get(scanId) || null;
}

/**
 * Get scan history with pagination and filtering
 */
function getScanHistory(options = {}) {
  const { page = 1, limit = 20, contractId, severity } = options;
  
  let scans = Array.from(scanResults.values());
  
  // Apply filters
  if (contractId) {
    scans = scans.filter(scan => scan.contractId.includes(contractId));
  }
  
  if (severity) {
    scans = scans.filter(scan => 
      scan.vulnerabilities.some(vuln => vuln.severity === severity)
    );
  }
  
  // Sort by timestamp (newest first)
  scans.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  
  // Apply pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedScans = scans.slice(startIndex, endIndex);
  
  return {
    scans: paginatedScans,
    page,
    limit,
    total: scans.length,
  };
}

/**
 * Delete scan result
 */
function deleteScanResult(scanId) {
  return scanResults.delete(scanId);
}

/**
 * Queue scan for offline processing
 */
function queueScan(contractId, options = {}) {
  const queuedScan = {
    id: uuidv4(),
    contractId,
    options,
    timestamp: new Date().toISOString(),
    status: 'queued',
  };
  
  scanQueue.push(queuedScan);
  
  return queuedScan.id;
}

/**
 * Process queued scans
 */
async function processQueuedScans() {
  while (scanQueue.length > 0) {
    const queuedScan = scanQueue.shift();
    
    try {
      queuedScan.status = 'processing';
      const result = await scanContract(queuedScan.contractId, queuedScan.options);
      queuedScan.status = 'completed';
      queuedScan.result = result;
    } catch (error) {
      queuedScan.status = 'failed';
      queuedScan.error = error.message;
    }
  }
}

module.exports = {
  scanContract,
  getScanResult,
  getScanHistory,
  deleteScanResult,
  queueScan,
  processQueuedScans,
  SECURITY_RULES,
};
