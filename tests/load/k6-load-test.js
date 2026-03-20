/**
 * K6 Load Testing Script for AI Made For All
 * Story 11.8: Scalability & Load Testing
 * 
 * Performance Targets:
 * - API response time < 500ms (P95)
 * - Database query time < 200ms (P95)
 * - Error rate < 0.5% (NFR32)
 * - Assessment submission < 1.5s (NFR9)
 */

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Trend, Rate } from 'k6/metrics';

// Custom metrics for thresholds
const assessmentTrend = new Trend('assessment_submission_duration');
const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '1m', target: 500 },  // Ramp up to 500 users
    { duration: '3m', target: 1000 }, // Sustained load at 1,000 concurrent users (NFR25)
    { duration: '2m', target: 1500 }, // Test at peak capacity 150% (NFR30)
    { duration: '1m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // API response time < 500ms (P95)
    assessment_submission_duration: ['p(95)<1500'], // Assessment submission < 1.5s (NFR9)
    http_req_failed: ['rate<0.005'], // Error rate < 0.5% (NFR32)
  },
};

const BASE_URL = __ENV.BASE_URL || 'https://ai-made-for-all.com';

export default function () {
  const scenarioType = Math.random();

  if (scenarioType < 0.6) {
    // Scenario 1: Student Dashboard Load
    studentDashboardFlow();
  } else if (scenarioType < 0.9) {
    // Scenario 2: Assessment Submission
    assessmentSubmissionFlow();
  } else {
    // Scenario 3: Teacher Management
    teacherManagementFlow();
  }

  sleep(1);
}

function studentDashboardFlow() {
  group('Student Dashboard Flow', () => {
    const res = http.post(`${BASE_URL}/api/auth/login`, JSON.stringify({
      email: `student${Math.floor(Math.random() * 1000)}@example.com`,
      password: 'password123',
    }), { headers: { 
      'Content-Type': 'application/json',
      'X-Load-Test-Secret': __ENV.LOAD_TEST_BYPASS_SECRET || ''
    } });

    const success = check(res, {
      'login is 200': (r) => r.status === 200,
      'has token': (r) => r.json().session && r.json().session.access_token,
    });

    if (!success) {
      errorRate.add(1);
      return;
    }

    const token = res.json().session.access_token;
    const authHeaders = { Authorization: `Bearer ${token}` };

    const dashboardRes = http.get(`${BASE_URL}/dashboard`, { headers: authHeaders });
    check(dashboardRes, { 'dashboard is 200': (r) => r.status === 200 });

    const analyticsRes = http.get(`${BASE_URL}/api/user/analytics`, { headers: authHeaders });
    check(analyticsRes, { 'analytics is 200': (r) => r.status === 200 });
  });
}

function assessmentSubmissionFlow() {
  group('Assessment Submission Flow', () => {
    const res = http.post(`${BASE_URL}/api/auth/login`, JSON.stringify({
      email: `student${Math.floor(Math.random() * 1000 + 1000)}@example.com`,
      password: 'password123',
    }), { headers: { 
      'Content-Type': 'application/json',
      'X-Load-Test-Secret': __ENV.LOAD_TEST_BYPASS_SECRET || ''
    } });

    if (res.status !== 200) {
      errorRate.add(1);
      return;
    }

    const token = res.json().session.access_token;
    const authHeaders = { Authorization: `Bearer ${token}` };

    const activeRes = http.get(`${BASE_URL}/api/assessments/active`, { headers: authHeaders });
    const assessments = activeRes.json();
    
    if (assessments && assessments.length > 0) {
      const assessmentId = assessments[0].id;
      
      sleep(2); // Simulate user answering

      const submitRes = http.post(`${BASE_URL}/api/assessments/${assessmentId}/submit`, JSON.stringify({
        responses: [
          { questionId: 'q1', answer: 'B' },
          { questionId: 'q2', answer: 'C' },
          { questionId: 'q3', answer: 'A' },
        ],
        completionTime: 300,
      }), { headers: { ...authHeaders, 'Content-Type': 'application/json' } });

      check(submitRes, {
        'submission is 201': (r) => r.status === 201,
      });
      
      assessmentTrend.add(submitRes.timings.duration);
    }
  });
}

function teacherManagementFlow() {
  group('Teacher Management Flow', () => {
    const res = http.post(`${BASE_URL}/api/auth/login`, JSON.stringify({
      email: `teacher${Math.floor(Math.random() * 100)}@example.com`,
      password: 'password123',
    }), { headers: { 
      'Content-Type': 'application/json',
      'X-Load-Test-Secret': __ENV.LOAD_TEST_BYPASS_SECRET || ''
    } });

    if (res.status !== 200) {
      errorRate.add(1);
      return;
    }

    const token = res.json().session.access_token;
    const authHeaders = { Authorization: `Bearer ${token}` };

    const dashboardRes = http.get(`${BASE_URL}/api/teacher/dashboard`, { headers: authHeaders });
    check(dashboardRes, { 'teacher dashboard is 200': (r) => r.status === 200 });
  });
}
