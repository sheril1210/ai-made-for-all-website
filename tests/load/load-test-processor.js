/**
 * Load Test Processor for Artillery
 * Custom functions for load testing scenarios
 */

// Setup function: runs before any scenarios
module.exports.setup = function (context, ee, next) {
  console.log(`
  ========================================
  Load Test Execution Started
  ========================================
  Target: ${context.vars.baseUrl}
  Timestamp: ${new Date().toISOString()}
  ========================================
  `);

  // Initialize test metrics
  context.vars.startTime = Date.now();
  context.vars.testMetrics = {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    totalResponseTime: 0,
    minResponseTime: Infinity,
    maxResponseTime: 0,
  };

  next();
};

// Teardown function: runs after all scenarios
module.exports.teardown = function (context, ee, next) {
  const endTime = Date.now();
  const duration = (endTime - context.vars.startTime) / 1000;
  const metrics = context.vars.testMetrics;

  console.log(`
  ========================================
  Load Test Execution Complete
  ========================================
  Total Duration: ${duration.toFixed(2)}s
  Total Requests: ${metrics.totalRequests}
  Successful: ${metrics.successfulRequests}
  Failed: ${metrics.failedRequests}
  Success Rate: ${((metrics.successfulRequests / metrics.totalRequests) * 100).toFixed(2)}%
  Avg Response Time: ${(metrics.totalResponseTime / metrics.totalRequests).toFixed(0)}ms
  Min Response Time: ${metrics.minResponseTime}ms
  Max Response Time: ${metrics.maxResponseTime}ms
  ========================================
  `);

  next();
};

// Before request: customize request
module.exports.beforeRequest = function (requestParams, context, ee, next) {
  // Add custom headers
  requestParams.headers['X-Load-Test'] = 'true';
  requestParams.headers['X-Test-ID'] = context.vars.$uuid;

  // Add timestamp for tracking
  context.vars.requestStartTime = Date.now();

  return next();
};

// After response: process response data
module.exports.afterResponse = function (requestParams, response, context, ee, next) {
  const metrics = context.vars.testMetrics;
  const responseTime = Date.now() - context.vars.requestStartTime;

  // Update metrics
  metrics.totalRequests++;
  metrics.totalResponseTime += responseTime;
  metrics.minResponseTime = Math.min(metrics.minResponseTime, responseTime);
  metrics.maxResponseTime = Math.max(metrics.maxResponseTime, responseTime);

  // Check for success
  if (response.statusCode >= 200 && response.statusCode < 300) {
    metrics.successfulRequests++;
  } else {
    metrics.failedRequests++;
    console.error(`Request failed: ${response.statusCode} - ${response.statusMessage}`);
  }

  // Log slow responses
  if (responseTime > 1000) {
    console.warn(`Slow response detected: ${responseTime}ms - ${requestParams.url}`);
  }

  // Emit metrics for external monitoring
  ee.emit('customMetric', {
    responseTime: responseTime,
    statusCode: response.statusCode,
    url: requestParams.url,
    timestamp: new Date().toISOString(),
  });

  return next();
};

// Custom function for login credentials
module.exports.generateLoginCredentials = function (context, ee, next) {
  context.vars.email = `user${Math.random().toString(36).substring(7)}@example.com`;
  context.vars.password = 'SecurePassword123!';
  return next();
};

// Custom function for assessment responses
module.exports.generateAssessmentResponse = function (context, ee, next) {
  const answers = ['A', 'B', 'C', 'D'];
  const questions = [
    { id: 'q1', answer: answers[Math.floor(Math.random() * answers.length)] },
    { id: 'q2', answer: answers[Math.floor(Math.random() * answers.length)] },
    { id: 'q3', answer: answers[Math.floor(Math.random() * answers.length)] },
  ];

  context.vars.assessmentResponses = {
    responses: questions,
    completionTime: Math.random() * 600 + 120, // 2-12 minutes
  };

  return next();
};
