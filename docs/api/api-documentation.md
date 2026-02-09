# AI Made For All - API Documentation

**Project:** AI Made For All - Educational Platform
**Version:** 1.0.0
**Last Updated:** December 12, 2025
**Status:** Production Ready (Story 11.12)

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Base URL & Environment](#base-url--environment)
4. [API Endpoints](#api-endpoints)
5. [Data Models](#data-models)
6. [Error Handling](#error-handling)
7. [Rate Limiting](#rate-limiting)
8. [Security](#security)
9. [WebSocket Events](#websocket-events)
10. [Code Examples](#code-examples)

---

## Overview

The AI Made For All API provides comprehensive educational platform functionality for students, teachers, parents, and administrators. The platform implements the Dreyfus Model for skill-based learning with multiple course delivery methods.

**Key Features:**
- Role-based access control (4 roles: student, teacher, parent, admin)
- Real-time Q&A and discussion boards
- Parental consent management (COPPA compliance)
- Certificate generation and verification
- Content moderation and profanity filtering
- Performance monitoring and analytics
- Soft delete for data retention compliance

---

## Authentication

### Authentication Method
The API uses **Supabase Authentication** with JWT tokens carried in the `Authorization` header.

### Sign Up
```
POST /auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secure_password_123",
  "email_confirm_redirect_url": "https://your-domain.com/auth/callback"
}

Response:
Authentication is handled via Supabase Auth. Client-side authentication uses the Supabase Client SDK, while server-side validation is performed via Middleware and Server Actions.

### User Authentication
Authentication and authorization are managed through `@supabase/auth-js` and `@supabase/ssr`.

- **Login Path:** `/login`
- **Signup Path:** `/signup`
- **Reset Password:** `/reset-password`

### API Authentication
Authenticated API routes expect a session cookie or a Bearer token in the `Authorization` header.

#### [DEPRECATED] Sign In
> [!NOTE]
> The following API endpoints are documented for reference but authentication should primarily be handled via the Supabase Client SDK.

- **POST** `/login` (Managed by Next.js)
- **POST** `/signup` (Managed by Next.js)

### Token Usage
Include the access token in all subsequent requests:
```
Authorization: Bearer <access_token>
```

### Token Refresh
```
POST /auth/refresh
Content-Type: application/json

{
  "refresh_token": "<refresh_token>"
}
```

---

## Base URL & Environment

### Production
```
Base URL: https://ai-made-for-all.com/api
WebSocket: wss://ai-made-for-all.com/api/socket
```

### Staging
```
Base URL: https://staging-ai-made-for-all.com/api
WebSocket: wss://staging-ai-made-for-all.com/api/socket
```

### Local Development
```
Base URL: http://localhost:3000/api
WebSocket: ws://localhost:3000/api/socket
```

---

## API Endpoints

### User Management

#### Get Current User Profile
```
GET /users/profile
Authorization: Bearer <token>

Response (200):
{
  "id": "user-id",
  "email": "user@example.com",
  "role": "student",
  "display_name": "John Doe",
  "avatar_url": "https://...",
  "deleted_at": null,
  "created_at": "2025-01-01T00:00:00Z",
  "updated_at": "2025-01-01T00:00:00Z"
}
```

#### Update Profile
```
PUT /users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "display_name": "Jane Doe",
  "avatar_url": "https://..."
}

Response (200):
{
  "id": "user-id",
  "display_name": "Jane Doe",
  "avatar_url": "https://...",
  "updated_at": "2025-01-02T00:00:00Z"
}
```

#### Get User Roles
```
GET /users/roles
Authorization: Bearer <token>

Response (200):
{
  "roles": ["student", "teacher"]
}
```

### Courses & Learning

#### List Courses
```
GET /courses?page=1&limit=10&search=python
Authorization: Bearer <token>

Response (200):
{
  "courses": [
    {
      "id": "course-id",
      "title": "Introduction to Python",
      "description": "Learn Python basics",
      "skill_level": "beginner",
      "dreyfus_level": 1,
      "modules_count": 5,
      "enrolled": true,
      "progress": 45,
      "created_at": "2025-01-01T00:00:00Z"
    }
  ],
  "total": 100,
  "page": 1,
  "limit": 10
}
```

#### Get Course Details
```
GET /courses/{courseId}
Authorization: Bearer <token>

Response (200):
{
  "id": "course-id",
  "title": "Introduction to Python",
  "description": "Learn Python basics",
  "skill_level": "beginner",
  "dreyfus_level": 1,
  "instructor": {
    "id": "instructor-id",
    "display_name": "Sarah Smith"
  },
  "modules": [
    {
      "id": "module-id",
      "title": "Module 1",
      "order": 1
    }
  ],
  "enrolled": true,
  "progress": 45,
  "created_at": "2025-01-01T00:00:00Z"
}
```

#### Enroll in Course
```
POST /courses/{courseId}/enroll
Authorization: Bearer <token>

Response (201):
{
  "enrollment_id": "enrollment-id",
  "course_id": "course-id",
  "user_id": "user-id",
  "enrolled_at": "2025-01-02T00:00:00Z",
  "progress": 0
}
```

### Q&A System

#### Post Question
```
POST /qa/questions
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "How do I sort a list in Python?",
  "content": "I want to sort a list of numbers in ascending order...",
  "course_id": "course-id",
  "module_id": "module-id",
  "tags": ["python", "sorting"]
}

Response (201):
{
  "id": "question-id",
  "title": "How do I sort a list in Python?",
  "content": "I want to sort a list of numbers in ascending order...",
  "author": {
    "id": "user-id",
    "display_name": "John Doe"
  },
  "views": 0,
  "replies_count": 0,
  "upvotes": 0,
  "created_at": "2025-01-02T00:00:00Z"
}
```

#### Get Questions
```
GET /qa/questions?course_id=course-id&page=1&limit=20&sort=recent
Authorization: Bearer <token>

Response (200):
{
  "questions": [
    {
      "id": "question-id",
      "title": "How do I sort a list in Python?",
      "author": {
        "id": "user-id",
        "display_name": "John Doe"
      },
      "views": 42,
      "replies_count": 3,
      "upvotes": 5,
      "created_at": "2025-01-02T00:00:00Z"
    }
  ],
  "total": 156,
  "page": 1,
  "limit": 20
}
```

#### Post Reply
```
POST /qa/questions/{questionId}/replies
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "You can use the sort() method or sorted() function..."
}

Response (201):
{
  "id": "reply-id",
  "question_id": "question-id",
  "content": "You can use the sort() method or sorted() function...",
  "author": {
    "id": "user-id",
    "display_name": "Sarah Smith"
  },
  "upvotes": 0,
  "created_at": "2025-01-02T10:00:00Z"
}
```

### Certificates

#### Request Certificate
```
POST /certificates/generate
Authorization: Bearer <token>
Content-Type: application/json

{
  "course_id": "course-id"
}

Response (201):
{
  "certificate_id": "cert-id",
  "course_id": "course-id",
  "user_id": "user-id",
  "certificate_number": "CERT-2025-ABC123",
  "status": "issued",
  "issued_at": "2025-01-02T00:00:00Z"
}
```

#### Verify Certificate
```
GET /certificates/verify/{certificateNumber}

Response (200):
{
  "certificate_id": "cert-id",
  "certificate_number": "CERT-2025-ABC123",
  "user_name": "John Doe",
  "course_title": "Introduction to Python",
  "issued_at": "2025-01-02T00:00:00Z",
  "valid": true
}
```

### Parental Consent (COPPA)

#### Generate Consent Token
```
POST /parental-consent/generate-token
Content-Type: application/json

{
  "student_email": "student@example.com",
  "parent_email": "parent@example.com"
}

Response (201):
{
  "consent_token": "token-abc123",
  "expires_at": "2025-01-09T00:00:00Z"
}
```

#### Submit Parental Consent
```
POST /parental-consent/submit
Content-Type: application/json

{
  "consent_token": "token-abc123",
  "parent_email": "parent@example.com",
  "consent_given": true
}

Response (201):
{
  "consent_id": "consent-id",
  "student_id": "student-id",
  "consent_given_at": "2025-01-02T00:00:00Z"
}
```

### Admin Endpoints

#### Analytics Dashboard
```
GET /admin/analytics?period=month
Authorization: Bearer <admin-token>

Response (200):
{
  "total_users": 5000,
  "active_users_30d": 2500,
  "new_users_30d": 150,
  "total_courses": 45,
  "total_enrollments": 12500,
  "completion_rate": 68.5,
  "average_satisfaction": 4.3,
  "engagement_metrics": {
    "questions_posted": 1250,
    "replies_posted": 3400,
    "certificates_issued": 450
  }
}
```

#### Content Moderation
```
GET /admin/moderation/pending?limit=20
Authorization: Bearer <admin-token>

Response (200):
{
  "pending_items": [
    {
      "id": "item-id",
      "type": "question",
      "content": "User-generated question...",
      "author": {
        "id": "user-id",
        "display_name": "John Doe"
      },
      "flagged_at": "2025-01-02T00:00:00Z",
      "flags": ["profanity", "spam"]
    }
  ],
  "total": 42
}
```

#### Approve/Reject Content
```
POST /admin/moderation/{itemId}/review
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "action": "approve",
  "notes": "Content is acceptable"
}

Response (200):
{
  "id": "item-id",
  "status": "approved",
  "reviewed_at": "2025-01-02T12:00:00Z"
}
```

---

## Data Models

### User
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "display_name": "John Doe",
  "avatar_url": "https://...",
  "deleted_at": null,
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

### Course
```json
{
  "id": "uuid",
  "title": "String",
  "description": "String",
  "skill_level": "beginner|intermediate|advanced",
  "dreyfus_level": 1-5,
  "instructor_id": "uuid",
  "modules": ["Module[]"],
  "deleted_at": null,
  "created_at": "timestamp"
}
```

### Question
```json
{
  "id": "uuid",
  "title": "String",
  "content": "String (sanitized HTML)",
  "author_id": "uuid",
  "course_id": "uuid",
  "module_id": "uuid",
  "tags": ["String[]"],
  "views": "number",
  "upvotes": "number",
  "deleted_at": null,
  "created_at": "timestamp"
}
```

### Certificate
```json
{
  "id": "uuid",
  "certificate_number": "CERT-YYYY-ABC123",
  "user_id": "uuid",
  "course_id": "uuid",
  "status": "issued|revoked",
  "issued_at": "timestamp",
  "revoked_at": null
}
```

---

## Error Handling

### Error Response Format
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      "field": "validation details"
    }
  }
}
```

### Common Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `INVALID_CREDENTIALS` | 401 | Email or password is incorrect |
| `UNAUTHORIZED` | 401 | Missing or invalid authentication token |
| `FORBIDDEN` | 403 | User doesn't have permission for this resource |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `DUPLICATE_ENTRY` | 409 | Resource already exists |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

### Example Error Response
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": {
      "title": "Title is required and must be at least 5 characters",
      "content": "Content is required and must be at least 10 characters"
    }
  }
}
```

---

## Rate Limiting

### Rate Limits (Story 11.3)
- **API Endpoints:** 100 requests per minute per user
- **Authentication Endpoints:** 5 requests per minute per IP
- **File Uploads:** 10 requests per minute per user
- **Q&A Posts:** 30 requests per hour per user

### Rate Limit Headers
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1704220800
```

### Rate Limit Exceeded Response
```
HTTP 429 Too Many Requests

{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Rate limit exceeded. Try again in 60 seconds."
  }
}
```

---

## Security

### HTTPS/TLS
- **Required:** All API endpoints require HTTPS
- **Minimum TLS Version:** 1.2+
- **Certificates:** Valid SSL/TLS certificates on all domains

### Content Security Policy
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://vercel.live; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https:; connect-src 'self' https://*.supabase.co https://*.sentry.io wss:; frame-ancestors 'none'
```

### Headers
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: origin-when-cross-origin`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`

### Input Validation
- All user inputs are sanitized for XSS protection
- Profanity filtering on Q&A content
- SQL injection prevention through parameterized queries
- CSRF protection on state-changing operations

### Data Privacy (Story 3.1)
- Soft deletes preserve user data for compliance
- No secrets in code (checked via npm audit)
- Environment variables for sensitive configuration
- Audit logs for data access

---

## WebSocket Events

### Connection
```javascript
const socket = new WebSocket('wss://api.ai-made-for-all.com/socket');

socket.onopen = () => {
  socket.send(JSON.stringify({
    type: 'authenticate',
    token: '<access_token>'
  }));
};
```

### Available Events

#### New Question Posted
```json
{
  "type": "question.created",
  "data": {
    "id": "question-id",
    "title": "Question title",
    "author_id": "user-id",
    "course_id": "course-id",
    "created_at": "2025-01-02T00:00:00Z"
  }
}
```

#### Question Answered
```json
{
  "type": "question.answered",
  "data": {
    "question_id": "question-id",
    "reply_id": "reply-id",
    "reply_count": 5
  }
}
```

#### Certification Issued
```json
{
  "type": "certificate.issued",
  "data": {
    "certificate_id": "cert-id",
    "certificate_number": "CERT-2025-ABC123",
    "course_id": "course-id"
  }
}
```

---

## Code Examples

### Python Example
```python
import requests
import json

# Authentication
login_response = requests.post(
    'https://api.ai-made-for-all.com/auth/login',
    json={
        'email': 'user@example.com',
        'password': 'secure_password_123'
    }
)

token = login_response.json()['session']['access_token']
headers = {'Authorization': f'Bearer {token}'}

# Get courses
courses_response = requests.get(
    'https://api.ai-made-for-all.com/courses',
    headers=headers
)

courses = courses_response.json()['courses']
print(f"Found {len(courses)} courses")

# Enroll in course
enroll_response = requests.post(
    f'https://api.ai-made-for-all.com/courses/{courses[0]["id"]}/enroll',
    headers=headers
)

print(f"Enrolled in course: {courses[0]['title']}")
```

### JavaScript Example
```javascript
// Authentication
const loginResponse = await fetch(
  'https://api.ai-made-for-all.com/auth/login',
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'user@example.com',
      password: 'secure_password_123'
    })
  }
);

const { session } = await loginResponse.json();
const token = session.access_token;

// Get courses
const coursesResponse = await fetch(
  'https://api.ai-made-for-all.com/courses',
  {
    headers: { 'Authorization': `Bearer ${token}` }
  }
);

const { courses } = await coursesResponse.json();
console.log(`Found ${courses.length} courses`);

// Post question
const questionResponse = await fetch(
  'https://api.ai-made-for-all.com/qa/questions',
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      title: 'How do I sort a list?',
      content: 'I want to sort numbers...',
      course_id: courses[0].id,
      tags: ['python', 'sorting']
    })
  }
);

const question = await questionResponse.json();
console.log(`Question posted: ${question.id}`);
```

### cURL Example
```bash
# Login
curl -X POST https://api.ai-made-for-all.com/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "secure_password_123"
  }'

# Get courses
curl -X GET https://api.ai-made-for-all.com/courses \
  -H "Authorization: Bearer <token>"

# Post question
curl -X POST https://api.ai-made-for-all.com/qa/questions \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "How do I sort a list?",
    "content": "I want to sort numbers...",
    "course_id": "course-id",
    "tags": ["python", "sorting"]
  }'
```

---

## Support

For API support and issues:
- **Documentation:** https://docs.ai-made-for-all.com
- **Status Page:** https://status.ai-made-for-all.com
- **Support Email:** api-support@ai-made-for-all.com

---

**Story 11.12 Implementation Status:** COMPLETE
**Last Verified:** December 12, 2025
