/**
 * K6 Load Testing Script
 * Alternative load testing tool for high-concurrency scenarios
 * Usage: k6 run k6-load-test.js
 * Documentation: https://k6.io/
 */

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend, Counter, Gauge } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const responseTime = new Trend('http_req_duration');
const successRate = new Rate('success');
const activeUsers = new Gauge('active_users');
const requestCount = new Counter('http_reqs');

// Load testing configuration
export const options = {
  // Scenario: Simulate 1,000 concurrent users ramping up over 1 minute
  scenarios: {
    ramp_up: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '60s', target: 100 }, // Ramp up to 100 users
        { duration: '300s', target: 1000 }, // Ramp up to 1,000 users
        { duration: '300s', target: 1500 }, // Test at 150% capacity
        { duration: '60s', target: 0 }, // Ramp down
      ],
      gracefulRampDown: '30s',
    },
  },

  // Thresholds - performance requirements (NFR25, NFR30)
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1500'], // 95% of requests < 500ms
    http_req_failed: ['rate<0.005'], // Error rate < 0.5% (NFR32)
    success: ['rate>0.995'], // Success rate > 99.5%
  },

  // Remove summary for cleaner output
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

// Base URL from environment variable
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const ADMIN_TOKEN = __ENV.ADMIN_TOKEN || 'test-token';

/**
 * Setup: Initialize test data
 */
export function setup() {
  console.log(`Starting load test against ${BASE_URL}`);
  return {
    startTime: new Date().toISOString(),
  };
}

/**
 * Main test function
 */
export default function (data) {
  // Update active users gauge
  activeUsers.add(__VU);

  // Simulate student dashboard flow
  studentDashboardFlow();

  // Simulate assessment submission flow
  assessmentSubmissionFlow();

  // Simulate teacher management flow
  teacherManagementFlow();

  sleep(1);
}

/**
 * Student Dashboard Flow Test
 */
function studentDashboardFlow() {
  group('Student Dashboard Flow', () => {
    // Login
    const loginRes = http.post(`${BASE_URL}/api/auth/login`, {
      email: `student${Math.floor(Math.random() * 1000)}@example.com`,
      password: 'password123',
    }, {
      timeout: '10s',
      tags: { name: 'Login' },
    });

    check(loginRes, {
      'login status is 200': (r) => r.status === 200,
      'login response time < 1s': (r) => r.timings.duration < 1000,
    }) || errorRate.add(1);

    if (loginRes.status !== 200) {
      return;
    }

    requestCount.add(1);
    responseTime.add(loginRes.timings.duration);
    successRate.add(loginRes.status === 200 ? 1 : 0);

    const token = loginRes.json('token');
    const headers = { Authorization: `Bearer ${token}` };

    sleep(2);

    // Get user profile
    const profileRes = http.get(`${BASE_URL}/api/user/profile`, {
      headers,
      timeout: '10s',
      tags: { name: 'Profile' },
    });

    check(profileRes, {
      'profile status is 200': (r) => r.status === 200,
      'profile response time < 500ms': (r) => r.timings.duration < 500,
    }) || errorRate.add(1);

    responseTime.add(profileRes.timings.duration);
    successRate.add(profileRes.status === 200 ? 1 : 0);

    sleep(1);

    // Get dashboard
    const dashboardRes = http.get(`${BASE_URL}/api/dashboard`, {
      headers,
      timeout: '10s',
      tags: { name: 'Dashboard' },
    });

    check(dashboardRes, {
      'dashboard status is 200': (r) => r.status === 200,
      'dashboard response time < 500ms': (r) => r.timings.duration < 500,
    }) || errorRate.add(1);

    responseTime.add(dashboardRes.timings.duration);
    successRate.add(dashboardRes.status === 200 ? 1 : 0);

    sleep(2);

    // Get analytics
    const analyticsRes = http.get(`${BASE_URL}/api/user/analytics?days=30`, {
      headers,
      timeout: '10s',
      tags: { name: 'Analytics' },
    });

    check(analyticsRes, {
      'analytics status is 200': (r) => r.status === 200,
      'analytics response time < 500ms': (r) => r.timings.duration < 500,
    }) || errorRate.add(1);

    responseTime.add(analyticsRes.timings.duration);
    successRate.add(analyticsRes.status === 200 ? 1 : 0);
  });
}

/**
 * Assessment Submission Flow Test
 */
function assessmentSubmissionFlow() {
  group('Assessment Submission Flow', () => {
    // Login
    const loginRes = http.post(`${BASE_URL}/api/auth/login`, {
      email: `student${Math.floor(Math.random() * 1000 + 1000)}@example.com`,
      password: 'password123',
    }, {
      timeout: '10s',
      tags: { name: 'Assessment Login' },
    });

    if (loginRes.status !== 200) {
      errorRate.add(1);
      return;
    }

    const token = loginRes.json('token');
    const headers = { Authorization: `Bearer ${token}` };

    sleep(1);

    // Get active assessments
    const assessmentsRes = http.get(`${BASE_URL}/api/assessments/active`, {
      headers,
      timeout: '10s',
      tags: { name: 'Get Assessments' },
    });

    check(assessmentsRes, {
      'assessments status is 200': (r) => r.status === 200,
    }) || errorRate.add(1);

    responseTime.add(assessmentsRes.timings.duration);

    if (assessmentsRes.status !== 200) {
      return;
    }

    const assessmentId = assessmentsRes.json('[0].id');

    sleep(3);

    // Submit assessment
    const submitRes = http.post(
      `${BASE_URL}/api/assessments/${assessmentId}/submit`,
      {
        responses: [
          { questionId: 'q1', answer: 'B' },
          { questionId: 'q2', answer: 'C' },
          { questionId: 'q3', answer: 'A' },
        ],
        completionTime: 300,
      },
      {
        headers,
        timeout: '10s',
        tags: { name: 'Submit Assessment' },
      }
    );

    check(submitRes, {
      'submit status is 201': (r) => r.status === 201,
      'submit response time < 1.5s': (r) => r.timings.duration < 1500,
    }) || errorRate.add(1);

    responseTime.add(submitRes.timings.duration);
    successRate.add(submitRes.status === 201 ? 1 : 0);
  });
}

/**
 * Teacher Management Flow Test
 */
function teacherManagementFlow() {
  group('Teacher Management Flow', () => {
    // Login as teacher
    const loginRes = http.post(`${BASE_URL}/api/auth/login`, {
      email: `teacher${Math.floor(Math.random() * 100)}@example.com`,
      password: 'password123',
      role: 'teacher',
    }, {
      timeout: '10s',
      tags: { name: 'Teacher Login' },
    });

    if (loginRes.status !== 200) {
      errorRate.add(1);
      return;
    }

    const token = loginRes.json('token');
    const headers = { Authorization: `Bearer ${token}` };

    sleep(1);

    // Get teacher dashboard
    const dashboardRes = http.get(`${BASE_URL}/api/teacher/dashboard`, {
      headers,
      timeout: '10s',
      tags: { name: 'Teacher Dashboard' },
    });

    check(dashboardRes, {
      'teacher dashboard status is 200': (r) => r.status === 200,
    }) || errorRate.add(1);

    responseTime.add(dashboardRes.timings.duration);

    sleep(2);

    // Get classes
    const classesRes = http.get(`${BASE_URL}/api/teacher/classes`, {
      headers,
      timeout: '10s',
      tags: { name: 'Get Classes' },
    });

    check(classesRes, {
      'classes status is 200': (r) => r.status === 200,
    }) || errorRate.add(1);

    responseTime.add(classesRes.timings.duration);

    if (classesRes.status === 200) {
      const classId = classesRes.json('[0].id');

      sleep(1);

      // Get class students
      const studentsRes = http.get(
        `${BASE_URL}/api/teacher/classes/${classId}/students`,
        {
          headers,
          timeout: '10s',
          tags: { name: 'Get Students' },
        }
      );

      check(studentsRes, {
        'students status is 200': (r) => r.status === 200,
        'students response time < 1.5s': (r) => r.timings.duration < 1500,
      }) || errorRate.add(1);

      responseTime.add(studentsRes.timings.duration);
      successRate.add(studentsRes.status === 200 ? 1 : 0);
    }
  });
}

/**
 * Teardown: Final report
 */
export function teardown(data) {
  console.log(`Load test completed at ${new Date().toISOString()}`);
  console.log(`Test started: ${data.startTime}`);
}
