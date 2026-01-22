# PROJECT SYNOPSIS

## INTRODUCTION
In the rapidly evolving landscape of technology, Artificial Intelligence (AI) is reshaping industries and daily life. However, quality education and training in AI are often inaccessible due to high costs, complex prerequisites, or lack of structured learning paths. This digital divide limits the potential for a diverse and skilled workforce prepared for the future.

This project, **AI Made For All**, is a comprehensive Learning Management System (LMS) designed to democratize AI education. It provides a structured, interactive platform that serves Students, Teachers, Parents, and Administrators. By integrating video content, interactive assessments, peer learning, and a unique skill progression model based on the Dreyfus scale, the system ensures that learners of all backgrounds can master AI concepts effectively.

Built with modern, scalable web technologies and following Agile methodologies, **AI Made For All** aims to bridge the gap between curiosity and competency, fostering a new generation of AI-literate individuals.

## OBJECTIVES
*   To provide an accessible, user-friendly platform for AI education.
*   To offer structured learning paths with video lessons, rich text, and interactive content.
*   To assess learner understanding through varied question types (MCQ, Short Answer, File Upload).
*   To track skill acquisition and progression using the Dreyfus model of skill acquisition.
*   To facilitate peer learning and mentorship through Q&A and community features.
*   To enable parental and teacher oversight of student progress and performance.

## MODULES

### Course Content & Delivery
**Data Used:**
Video lectures, module structures, supplementary resources (PDFs, docs), and rich text lesson content.

**Key Features:**
*   Structured course navigation with progress tracking.
*   Rich text rendering for lesson details.
*   Secure video streaming for course content.
*   Status tracking (Not Started, In Progress, Completed).

**Key Insights & Outcome:**
*   Seamless delivery of educational material.
*   Clear visualization of learning paths.
*   Engaging multimedia learning experience.

### Assessment & Grading System
**Data Used:**
Question banks, student submission data, grading rubrics, and feedback templates.

**Key Features:**
*   **Multi-format Assessments:** Support for Multiple Choice, Short Answer, and File Upload questions.
*   **Auto & Manual Grading:** Automated scoring for objective questions; teacher interface for reviewing subjective submissions.
*   **Feedback Loops:** Detailed feedback integration on student answers.

**Key Insights & Outcome:**
*   Accurate measurement of learner understanding.
*   Timely feedback to guide student improvement.
*   Secure and validated submission workflows.

### Skill Certification (Dreyfus Model)
**Data Used:**
Assessment scores, course completion rates, and practical project evaluations.

**Key Features:**
*   **Skill Tracking:** Classification of students into Novice, Advanced Beginner, Competent, Proficient, and Expert stages.
*   **Certification:** Automated certificate generation upon milestone completion.

**Key Insights & Outcome:**
*   standardized validation of AI skills.
*   Motivation for continuous learning and advancement.

### User Roles & Management
**Data Used:**
User profiles, roles (Admin, Teacher, Parent, Student), and parent-child linkage data.

**Key Features:**
*   **Role-Based Access Control (RBAC):** tailored dashboards and permissions for each user type.
*   **Parental Oversight:** dedicated view for parents to monitor child activity.
*   **Teacher Analytics:** dashboards for class performance and student needs.

## PROPOSED TECHNOLOGY
*   **Frontend Framework:** Next.js 14 (React) with TypeScript
*   **Styling:** Tailwind CSS (for responsive, modern UI)
*   **Backend & Database:** Supabase (PostgreSQL)
*   **Authentication:** Supabase Auth (with Role-Based Access Control)
*   **Storage:** Supabase Storage (for media and assessment uploads)
*   **Platform:** Web (Cross-platform browser access)

## EXPECTED OUTCOME
*   A fully functional, scalable education platform tailored for AI learning.
*   Empowered students with verifiable skills and certifications.
*   Active engagement through interactive assessments and peer support.
*   Transparent progress tracking for educators and parents.
*   A robust content management system for easy course updates.

## PROJECT PLAN

| Milestone | Key Deliverables |
| :--- | :--- |
| **Phase 1: Foundation & Auth** | Project setup, Database Schema design, Role-Based Authentication (Student, Teacher, Admin), and Profile Management. |
| **Phase 2: Course Management** | implementation of Course/Module CRUD for Admins, Course Catalog, Video Player integration, and specialized Video hosting setup. |
| **Phase 3: Assessment System** | creation of Question Bank, Quiz Interface, Auto-grading logic, File Upload capability, and Teacher Grading Dashboard. |
| **Phase 4: Skill & Certification** | Integration of Dreyfus model logic, Progress Analytics, and Certificate Generation system. |
