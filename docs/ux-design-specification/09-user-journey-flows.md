# User Journey Flows

### Journey 1: Student Learning Flow (Rohan - Core Loop)

**Goal:** Student advances AI understanding and completes an intermediate course with assessments.

**Flow Design:**
- **Entry Point:** Dashboard "Continue Learning" button
- **Key Information:** Progress, module content, assessment questions, Q&A context
- **Key Decisions:** Continue module, ask question, submit assessment, download certificate
- **Success Indicators:** Progress bars, Dreyfus level updates, module completion indicators
- **Success State:** Module completed, assessment passed, certificate earned, Dreyfus level up
- **Potential Friction Points:** Complex concepts, unclear assessment questions, navigation confusion
- **Recovery Mechanisms:** Q&A search, hints, retry assessment

**Detailed Flow Diagram:**

```mermaid
flowchart TD
    Start([Student Logs In]) --> Dashboard[Personalized Dashboard]
    Dashboard --> |See Progress| ProgressBar[Progress Bar: 0%]
    Dashboard --> |Continue Learning| ModuleList[Module List View]
    
    ModuleList --> |Select Module| ModuleView[Module Content View]
    ModuleView --> |Watch/Read| Content[Video/Text/Examples]
    Content --> |Autosave| AutosaveCheck{Autosave Active?}
    AutosaveCheck --> |Yes| ContinueContent[Continue Content]
    AutosaveCheck --> |No| ShowAutosave[Show Autosave Indicator]
    ShowAutosave --> ContinueContent
    
    ContinueContent --> |Encounter Concept| ConceptCheck{Understand Concept?}
    ConceptCheck --> |Yes| NextContent[Next Content Section]
    ConceptCheck --> |No| QandAFlow[Navigate to Q&A]
    
    QandAFlow --> SearchQandA[Search Existing Questions]
    SearchQandA --> FoundCheck{Found Helpful Answer?}
    FoundCheck --> |Yes| ReturnModule[Return to Module]
    FoundCheck --> |No| PostQuestion[Post New Question]
    PostQuestion --> WaitAnswer[Wait for Peer/Teacher Answer]
    WaitAnswer --> Notification[Receive Notification]
    Notification --> ReturnModule
    
    NextContent --> |All Content Complete| AssessmentStart[Start Assessment]
    AssessmentStart --> Question1[Question 1: MCQ]
    Question1 --> |Answer| AutosaveAnswer[Autosave Answer]
    AutosaveAnswer --> Question2[Question 2: Short Answer]
    Question2 --> |Type Answer| AutosaveText[Autosave Text Answer]
    AutosaveText --> |Continue| Question3[Question 3: MCQ]
    Question3 --> |Answer| SubmitCheck{Ready to Submit?}
    
    SubmitCheck --> |No| ReviewAnswers[Review Answers]
    ReviewAnswers --> SubmitCheck
    SubmitCheck --> |Yes| SubmitAssessment[Submit Assessment]
    
    SubmitAssessment --> Grading{Assessment Type?}
    Grading --> |MCQ| AutoGrade[Auto-Grade MCQ]
    Grading --> |Text| ManualQueue[Queue for Manual Review]
    
    AutoGrade --> ImmediateScore[Show Immediate Score]
    ImmediateScore --> ManualQueue
    ManualQueue --> |Review Complete| FinalScore[Final Score & Feedback]
    
    FinalScore --> PassCheck{Passed Assessment?}
    PassCheck --> |Yes| ModuleComplete[Module Completed]
    PassCheck --> |No| RetryOption[Show Retry Option with Hints]
    RetryOption --> AssessmentStart
    
    ModuleComplete --> ProgressUpdate[Update Progress Bar]
    ProgressUpdate --> DreyfusCheck{All Modules Complete?}
    DreyfusCheck --> |No| NextModule[Show Next Module]
    DreyfusCheck --> |Yes| CourseComplete[Course Completed]
    
    CourseComplete --> DreyfusLevelUp[Dreyfus Level Up Animation]
    DreyfusLevelUp --> CertificateReady[Certificate Ready]
    CertificateReady --> DownloadCert[Download Certificate Button]
    DownloadCert --> SuccessState[Success State: Motivated to Continue]
    
    NextModule --> ModuleView
    
    SuccessState --> Dashboard
```

**Flow Optimizations:**
- **Minimize Steps to Value:** Direct "Continue Learning" button on dashboard eliminates navigation hunting
- **Reduce Cognitive Load:** Autosave removes worry about losing work; clear progress indicators show advancement
- **Clear Feedback:** Immediate MCQ scores, clear pass/fail states, Dreyfus level up animation
- **Delight Moments:** Dreyfus level up animation, certificate celebration, progress bar fills
- **Error Recovery:** Q&A search for confusion, retry with hints for failed assessments, autosave prevents data loss

---

### Journey 2: Teacher Resource Access Flow (Ms. Fatima)

**Goal:** Teacher integrates AI lesson into classroom using beginner-friendly resources.

**Flow Design:**
- **Entry Point:** Teacher Dashboard
- **Key Information:** Lesson plans, student progress, course recommendations
- **Key Decisions:** Filter resources, share courses, review progress, moderate Q&A
- **Success Indicators:** Students enrolled, progress visible, resources downloaded
- **Success State:** Resources accessed, students engaged, progress monitored
- **Potential Friction Points:** Finding age-appropriate resources, understanding analytics
- **Recovery Mechanisms:** Clear filtering, simple visualizations, guided workflows

**Detailed Flow Diagram:**

```mermaid
flowchart TD
    Start([Teacher Logs In]) --> TeacherDashboard[Teacher Dashboard]
    TeacherDashboard --> |Access Lesson Plans| LessonPlanFlow[Lesson Plan Library]
    TeacherDashboard --> |View Class Progress| ProgressFlow[Class Progress Dashboard]
    TeacherDashboard --> |Share Course| ShareFlow[Course Sharing Flow]
    TeacherDashboard --> |Moderate Q&A| ModerationFlow[Q&A Moderation]
    
    LessonPlanFlow --> FilterOptions[Filter by Age Group: 10-13]
    FilterOptions --> LessonList[Filtered Lesson Plans]
    LessonList --> |Select Plan| PlanPreview[Lesson Plan Preview]
    PlanPreview --> |Download| DownloadPlan[Download PDF]
    DownloadPlan --> Success1[Resource Downloaded]
    
    ShareFlow --> SelectCourse[Select Course to Share]
    SelectCourse --> GenerateLink[Generate Shareable Link]
    GenerateLink --> CopyLink[Copy Link Button]
    CopyLink --> ShareLink[Share with Students]
    ShareLink --> EnrollmentTrack[Track Student Enrollment]
    EnrollmentTrack --> Success2[Students Enrolled]
    
    ProgressFlow --> ClassOverview[Class Overview Dashboard]
    ClassOverview --> |View Individual| StudentList[Student List]
    ClassOverview --> |View Aggregated| ClassStats[Class Statistics]
    
    StudentList --> |Select Student| StudentDetail[Individual Student Progress]
    StudentDetail --> |View Details| ModuleProgress[Module Completion Status]
    StudentDetail --> |View Scores| QuizScores[Quiz Score Breakdown]
    
    ClassStats --> |Analytics| VisualCharts[Progress Charts & Graphs]
    VisualCharts --> |Identify Needs| SupportStudents[Students Needing Support]
    
    ModerationFlow --> ModerationQueue[Moderation Queue]
    ModerationQueue --> |Review Flagged| FlaggedContent[Flagged Content Review]
    FlaggedContent --> Decision{Appropriate?}
    Decision --> |Yes| ApproveContent[Approve Content]
    Decision --> |No| RemoveContent[Remove Content]
    Decision --> |Needs Clarification| AnswerQuestion[Answer Question Directly]
    
    ApproveContent --> Success3[Content Approved]
    RemoveContent --> Success4[Content Removed]
    AnswerQuestion --> Success5[Question Answered]
    
    Success1 --> TeacherDashboard
    Success2 --> TeacherDashboard
    Success3 --> TeacherDashboard
    Success4 --> TeacherDashboard
    Success5 --> TeacherDashboard
```

**Flow Optimizations:**
- **Minimize Steps:** Clear dashboard with three primary actions (Lesson Plans, Progress, Share)
- **Reduce Cognitive Load:** Simple filtering (age group), clear visualizations, non-technical language
- **Clear Feedback:** Enrollment tracking, progress visibility, moderation confirmations
- **Delight Moments:** Success confirmations, clear progress visibility, easy resource access
- **Error Recovery:** Simple navigation back to dashboard, clear filtering options, guided workflows

---

### Journey 3: Parent Progress Monitoring Flow (Mrs. Al-Rashid)

**Goal:** Parent understands child's learning progress and supports them effectively.

**Flow Design:**
- **Entry Point:** Parent Dashboard linked to child account
- **Key Information:** Progress overview, certificates, activity summary, tips
- **Key Decisions:** View progress, download certificates, access tips
- **Success Indicators:** Clear understanding of child's progress, actionable tips
- **Success State:** Informed about progress, able to support child, certificates downloaded
- **Potential Friction Points:** Technical jargon, complex visualizations
- **Recovery Mechanisms:** Simple language, clear visualizations, non-technical guidance

**Detailed Flow Diagram:**

```mermaid
flowchart TD
    Start([Parent Logs In]) --> ParentDashboard[Parent Dashboard]
    ParentDashboard --> |View Progress| ProgressOverview[Progress Overview]
    ParentDashboard --> |View Certificates| CertificatesView[Certificates View]
    ParentDashboard --> |View Activity| ActivityFeed[Activity Feed]
    ParentDashboard --> |Get Tips| TipsSection[Support Tips Section]
    
    ProgressOverview --> WeeklyProgress[Weekly Progress Summary]
    WeeklyProgress --> |Module Status| ModuleStatus[Module Completion Status]
    WeeklyProgress --> |Quiz Scores| QuizScores[Quiz Score Indicators]
    WeeklyProgress --> |Dreyfus Level| DreyfusIndicator[Dreyfus Level Indicator]
    
    ModuleStatus --> |Visual Progress| ProgressBar[Progress Bar Visualization]
    QuizScores --> |Simple Icons| ScoreIcons[Score Icons: ✓/✗]
    DreyfusIndicator --> |Level Display| LevelBadge[Current Level Badge]
    
    ActivityFeed --> |Recent Activity| ActivityList[Activity List]
    ActivityList --> |Q&A Activity| QandANotification[Q&A Notification: 'Maya asked a question']
    ActivityList --> |Module Complete| ModuleNotification[Module Complete Notification]
    ActivityList --> |Certificate Earned| CertNotification[Certificate Earned Notification]
    
    CertificatesView --> |View Certificate| CertPreview[Certificate Preview]
    CertPreview --> |Download| DownloadCert[Download Certificate]
    DownloadCert --> Success1[Certificate Downloaded]
    
    TipsSection --> |Conversation Starters| ConversationTips[Conversation Starters]
    ConversationTips --> |Example| TipExample['Talk to your child about today's lesson']
    TipExample --> |Action| EncourageAction[Encourage Next Module]
    
    ProgressOverview --> |Identify Needs| SupportCheck{Child Needs Support?}
    SupportCheck --> |Yes| SupportTips[Show Support Tips]
    SupportCheck --> |No| EncouragementTips[Show Encouragement Tips]
    
    SupportTips --> Success2[Parent Informed]
    EncouragementTips --> Success2
    
    Success1 --> ParentDashboard
    Success2 --> ParentDashboard
```

**Flow Optimizations:**
- **Minimize Steps:** Single dashboard with all key information visible
- **Reduce Cognitive Load:** Simple visualizations (progress bars, icons), non-technical language, clear indicators
- **Clear Feedback:** Activity notifications, progress updates, certificate availability
- **Delight Moments:** Certificate downloads, progress celebrations, supportive tips
- **Error Recovery:** Simple navigation, clear visualizations, non-technical guidance

---

### Journey 4: Professional Learning Flow (James)

**Goal:** Professional gains foundational AI literacy for workplace impact and career advancement.

**Flow Design:**
- **Entry Point:** Course selection with preview
- **Key Information:** Course objectives, prerequisites, case studies, review timeline
- **Key Decisions:** Select course, submit project, provide feedback
- **Success Indicators:** Certificate earned, feedback received, career impact
- **Success State:** Course completed, certificate earned, career impact tracked
- **Potential Friction Points:** Unclear prerequisites, project submission process
- **Recovery Mechanisms:** Clear course preview, structured submission, clear review timeline

**Detailed Flow Diagram:**

```mermaid
flowchart TD
    Start([Professional Logs In]) --> ProfessionalDashboard[Professional Dashboard]
    ProfessionalDashboard --> |Browse Courses| CourseCatalog[Course Catalog]
    CourseCatalog --> |Select Course| CoursePreview[Course Preview]
    
    CoursePreview --> |View Objectives| Objectives[Course Objectives]
    CoursePreview --> |Check Prerequisites| Prerequisites[Prerequisites Check]
    Prerequisites --> ReadyCheck{Ready for Course?}
    
    ReadyCheck --> |Yes| EnrollCourse[Enroll in Course]
    ReadyCheck --> |No| PrereqCourses[Show Prerequisite Courses]
    PrereqCourses --> CourseCatalog
    
    EnrollCourse --> CourseContent[Course Content View]
    CourseContent --> |Video Lessons| VideoLessons[Expert Video Content]
    CourseContent --> |Case Studies| CaseStudies[Business Case Studies]
    CourseContent --> |Reading Modules| ReadingModules[Reading Content]
    
    VideoLessons --> Assessment1[Scenario-Based Assessment]
    CaseStudies --> Assessment1
    ReadingModules --> Assessment1
    
    Assessment1 --> |Answer| ScenarioQuestions[Scenario-Based MCQ]
    ScenarioQuestions --> |Submit| AutoGrade1[Auto-Grade Assessment]
    AutoGrade1 --> |Pass| NextModule[Next Module]
    AutoGrade1 --> |Fail| ReviewContent[Review Content with Hints]
    ReviewContent --> Assessment1
    
    NextModule --> |All Modules Complete| CapstoneProject[Capstone Project]
    CapstoneProject --> |Requirements| ProjectRequirements[Project Requirements Display]
    ProjectRequirements --> |Upload Document| FileUpload[File Upload Interface]
    FileUpload --> |Submit| SubmitProject[Submit Project]
    
    SubmitProject --> Confirmation[Submission Confirmation]
    Confirmation --> |Review Timeline| ReviewTimeline[Estimated Review Time Display]
    ReviewTimeline --> WaitReview[Wait for Review]
    
    WaitReview --> |Review Complete| ReviewerFeedback[Reviewer Feedback]
    ReviewerFeedback --> |Approved| ProjectApproved[Project Approved]
    ReviewerFeedback --> |Needs Revision| RevisionRequest[Revision Request]
    RevisionRequest --> FileUpload
    
    ProjectApproved --> CertificateReady[Certificate Ready]
    CertificateReady --> DownloadCert[Download Certificate]
    
    DownloadCert --> FeedbackSurvey[Post-Course Feedback Survey]
    FeedbackSurvey --> |Questions| SurveyQuestions['Did this improve job readiness?']
    SurveyQuestions --> |Submit| SubmitFeedback[Submit Feedback]
    SubmitFeedback --> SuccessState[Success: Career Impact Tracked]
    
    SuccessState --> ProfessionalDashboard
```

**Flow Optimizations:**
- **Minimize Steps:** Clear course preview eliminates wrong enrollments; structured submission process
- **Reduce Cognitive Load:** Prerequisites check, clear objectives, structured project requirements
- **Clear Feedback:** Review timeline, reviewer feedback, certificate availability
- **Delight Moments:** Certificate earned, career impact tracking, professional achievement
- **Error Recovery:** Prerequisite courses suggested, revision requests with feedback, clear review process

---

### Journey Patterns

**Navigation Patterns:**
- **Dashboard-First:** All journeys start with role-specific dashboard as central hub
- **Continue Learning:** Primary CTA for students (eliminates navigation hunting)
- **Progressive Disclosure:** Information revealed as needed (module content → assessment → certificate)
- **Breadcrumb Navigation:** Clear path indicators for complex flows (Course → Module → Assessment)

**Decision Patterns:**
- **Prerequisites Check:** Professionals check readiness before enrollment (reduces frustration)
- **Autosave Confirmation:** Students see autosave indicators (reduces anxiety)
- **Pass/Fail Branching:** Clear success/failure paths with recovery options (retry with hints)
- **Moderation Decision Tree:** Teachers make approve/remove/answer decisions (clear workflow)

**Feedback Patterns:**
- **Immediate Feedback:** MCQ auto-grading provides instant results (reduces waiting anxiety)
- **Progress Visualization:** Progress bars, Dreyfus levels, completion indicators (motivational)
- **Activity Notifications:** Parents see child activity, teachers see student progress (engagement)
- **Celebration Moments:** Dreyfus level up, certificate earned, module complete (delight)

**Error Recovery Patterns:**
- **Q&A Search:** Students search for help when confused (self-service support)
- **Retry with Hints:** Failed assessments offer retry with guidance (learning opportunity)
- **Prerequisite Suggestions:** Professionals directed to prerequisite courses (prevent frustration)
- **Revision Workflow:** Project submissions can be revised based on feedback (iterative improvement)

---

### Flow Optimization Principles

**1. Minimize Steps to Value:**
- **Dashboard "Continue Learning" Button:** Students reach content in one click
- **Direct Course Sharing:** Teachers share courses with single link generation
- **Parent Progress Overview:** All key information visible on single dashboard
- **Course Preview:** Professionals assess readiness before enrollment

**2. Reduce Cognitive Load:**
- **Autosave Everywhere:** Eliminates worry about losing work (assessments, text answers)
- **Clear Progress Indicators:** Users always know where they are (progress bars, Dreyfus levels)
- **Simple Visualizations:** Parents see progress without technical knowledge (icons, bars)
- **Structured Content:** Professionals see clear objectives and prerequisites

**3. Provide Clear Feedback:**
- **Immediate MCQ Scores:** Students know results instantly (reduces anxiety)
- **Review Timeline:** Professionals know when to expect feedback (manages expectations)
- **Enrollment Tracking:** Teachers see student participation (engagement visibility)
- **Activity Notifications:** Parents see child engagement (transparency)

**4. Create Moments of Delight:**
- **Dreyfus Level Up Animation:** Visual celebration of progress (motivational hook)
- **Certificate Celebration:** Achievement recognition (shareable moment)
- **Progress Bar Fills:** Visual progress feedback (satisfying)
- **Success Confirmations:** Clear completion states (sense of accomplishment)

**5. Handle Edge Cases Gracefully:**
- **Q&A Search for Confusion:** Students find help when stuck (self-service)
- **Retry with Hints:** Failed assessments offer learning opportunity (not punishment)
- **Prerequisite Courses:** Professionals guided to appropriate content (prevent frustration)
- **Revision Workflow:** Projects can be improved iteratively (learning process)

---
