# Story 9.7: Learning Outcomes & Success Reports (FR78)

**Epic:** Epic 9 - Multi-Role Analytics & Reporting

As an **administrator or teacher**,
I want **to generate detailed reports on learning outcomes and success metrics**,
So that **I can demonstrate platform effectiveness and identify improvement areas**.

**Acceptance Criteria:**

**Given** I am logged in as an admin or teacher
**When** I navigate to `/admin/reports` or `/teacher/reports`
**Then** I see a report generation interface with options:

**Report Type Selection:**
- Learning Outcomes Summary
- Course Completion Report
- Assessment Performance Report
- Dreyfus Progression Report
- Certificate Issuance Report
- User Engagement Report

**Filters:**
- Date range (start date, end date)
- Course(s) (multi-select dropdown)
- Student/Class (for teachers)
- Dreyfus stage (multi-select)
- Age group (10-13, 14-17, 18-22)

**When** I select "Learning Outcomes Summary" and click "Generate Report"
**Then** A PDF report is generated containing:

**Page 1: Executive Summary**
- Report title and date range
- Total users analyzed
- Key metrics:
  - Average course completion rate
  - Average assessment score
  - Total certificates issued
  - Dreyfus stage distribution

**Page 2: Course Performance**
- Table of courses with:
  - Course title
  - Enrollments
  - Completion rate
  - Average assessment score
  - Certificates issued
- Bar chart visualization

**Page 3: Assessment Outcomes**
- Overall pass rate
- Average score by course
- Retry analysis (percentage of students needing retakes)
- Difficult questions (lowest success rate)

**Page 4: Skill Progression**
- Dreyfus stage advancement metrics
- Average time to advance from Beginner → Intermediate
- Student retention rate (percentage still active after 30/60/90 days)

**Page 5: Recommendations**
- AI-generated insights based on data:
  - "Course X has a 45% completion rate (below average). Consider reviewing module difficulty."
  - "Assessment Y has a 60% pass rate. Consider adding hints or review materials."
  - "Students aged 10-13 show 20% higher engagement than 18-22. Tailor content for older audiences."

**And** Report generation happens asynchronously:
- User clicks "Generate Report"
- Loading indicator appears: "Generating report... This may take a minute."
- When complete, report auto-downloads (PDF)
- Notification appears: "Report ready for download"

**And** Recent reports are cached:
- "Recent Reports" section shows last 5 generated reports
- Each report has "Download" button (re-download without regenerating)

**And** Teachers can only generate reports for their own classes (scoped access)
**And** Admins can generate platform-wide reports (full access)

---
