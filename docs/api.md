# API Documentation

AI Made For All is built on a comprehensive and secure API that enables students, teachers, parents, and administrators to interact with the learning platform.

## Key API Features

- **Supabase Authentication**: Secure role-based authentication (AR21-23).
- **Zod Validation**: Strong type safety for all inputs (AR7).
- **Rate Limiting**: Distributed rate limiting for all endpoints (Upstash Redis).
- **Real-time Events**: WebSocket support for Q&A and certifications.
- **Audit Logging**: Comprehensive audit trail for data access and changes.

## API Specification

For detailed endpoint documentation, authentication guides, and code examples, please refer to the **[Full API Documentation](./api/api-documentation.md)**.

### Core Endpoints

- **[Courses & Learning](./api/api-documentation.md#courses--learning)**: List, get, and enroll in courses.
- **[User Management](./api/api-documentation.md#user-management)**: Manage profiles and roles.
- **[Q&A System](./api/api-documentation.md#qa-system)**: Participate in real-time discussion forums.
- **[Certificates](./api/api-documentation.md#certificates)**: Request and verify certificates.
- **[Parental Consent](./api/api-documentation.md#parental-consent-coppa)**: COPPA compliance workflows.
- **[Admin Endpoints](./api/api-documentation.md#admin-endpoints)**: Analytics and moderation tools.

## Testing & Security

- **Lighthouse CI**: Automated performance and accessibility audits.
- **Sentry Integration**: Real-time error monitoring and alerting.
- **Security Headers**: HSTS, CSP, and XSS protection enabled.
- **Data Privacy**: Soft delete for FERPA compliance.

## Environment URLs

| Environment | Base URL |
| :--- | :--- |
| **Production** | [https://ai-made-for-all.com/api](https://ai-made-for-all.com/api) |
| **Staging** | [https://staging-ai-made-for-all.com/api](https://staging-ai-made-for-all.com/api) |
| **Development** | [http://localhost:3000/api](http://localhost:3000/api) |
