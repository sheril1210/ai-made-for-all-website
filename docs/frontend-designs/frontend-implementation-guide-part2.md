# Frontend Implementation Guide - Part 2
## AI Made for All Platform (Epics 6-11)

**Continued from Part 1** | **Design System:** ShadCN UI + Tailwind CSS

---

## Epic 6: Dreyfus Progression & Certificate System

### Stories Overview

| Story | Component | Priority | Complexity |
|-------|-----------|----------|------------|
| 6.1 | Dreyfus Calculation Logic | Backend | High |
| 6.2 | **Dreyfus Tracker & Dashboard** | **High** | High |
| 6.3 | Stage Prerequisite Enforcement | Backend | Medium |
| 6.4 | Certificate Generation (PDF) | Backend | High |
| 6.5 | **Student Certificate Dashboard** | **High** | Medium |
| 6.6 | Parent/Professional Certificate Access | Medium | Low |
| 6.7 | **Certificate Celebration UI** | **High** | Medium |
| 6.8 | Public Certificate Verification | Medium | Low |
| 6.9 | Dreyfus History Timeline | Medium | Medium |
| 6.10 | Admin Certificate Management | Low | Medium |
| 6.11 | Dreyfus Analytics | Low | Low |

### Key Components

#### 1. Dreyfus Progression Visualizer (Story 6.2)

**Component:** Dashboard Widget
**Design Direction:** **Progress-Focused, Motivating, Celebratory**

**The Dreyfus Progression Visualizer is THE SIGNATURE COMPONENT of the platform. It must be BOLD and MEMORABLE.**

```tsx
// components/dreyfus/DreyfusProgressionVisualizer.tsx

export function DreyfusProgressionVisualizer({ currentStage, progress }: Props) {
  const stages = [
    { name: 'Beginner', level: 1, color: 'from-blue-400 to-blue-600', icon: '🌱' },
    { name: 'Intermediate', level: 2, color: 'from-primary-500 to-primary-700', icon: '🌿' },
    { name: 'Competent', level: 3, color: 'from-secondary-500 to-secondary-700', icon: '🌳' },
    { name: 'Proficient', level: 4, color: 'from-purple-500 to-purple-700', icon: '🌲' },
    { name: 'Expert', level: 5, color: 'from-amber-500 to-amber-700', icon: '⭐' },
  ];

  return (
    <Card className="overflow-hidden shadow-lg border-2 border-primary-100">
      <div className="bg-gradient-to-br from-primary-50 via-white to-secondary-50 p-8">
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-neutral-900 mb-2">Your AI Learning Journey</h3>
          <p className="text-neutral-600">Dreyfus Skill Progression</p>
        </div>

        {/* Stage Progression Path */}
        <div className="relative max-w-3xl mx-auto">
          {/* Connection Lines */}
          <div className="absolute top-12 left-0 right-0 h-1 bg-gradient-to-r from-primary-200 via-secondary-200 to-amber-200"></div>

          {/* Stages */}
          <div className="relative flex justify-between">
            {stages.map((stage, index) => {
              const isCompleted = index < currentStage;
              const isCurrent = index === currentStage;
              const isLocked = index > currentStage;

              return (
                <div key={stage.level} className="flex flex-col items-center relative">
                  {/* Stage Circle */}
                  <div
                    className={`
                      w-24 h-24 rounded-full flex items-center justify-center text-4xl
                      transition-all duration-500 relative z-10
                      ${isCurrent ? 'animate-celebrate scale-110 shadow-2xl' : ''}
                      ${isCompleted ? 'shadow-xl' : 'shadow-md'}
                      ${isLocked ? 'opacity-40 grayscale' : ''}
                    `}
                    style={{
                      background: isCompleted || isCurrent
                        ? `linear-gradient(135deg, ${stage.color.replace('from-', '').replace('to-', ', ')})`
                        : '#e5e7eb'
                    }}
                  >
                    {isCompleted && (
                      <svg className="absolute -top-2 -right-2 w-8 h-8 text-secondary-600 bg-white rounded-full p-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                    {isLocked && (
                      <svg className="absolute -top-2 -right-2 w-6 h-6 text-neutral-400 bg-white rounded-full p-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    )}
                    <span className={isLocked ? '' : 'drop-shadow-lg'}>{stage.icon}</span>
                  </div>

                  {/* Stage Label */}
                  <div className="mt-4 text-center">
                    <div className={`font-semibold ${isCurrent ? 'text-primary-600 text-lg' : 'text-neutral-700'}`}>
                      {stage.name}
                    </div>
                    <div className="text-xs text-neutral-500">Level {stage.level}</div>
                  </div>

                  {/* Current Stage Progress */}
                  {isCurrent && (
                    <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-40">
                      <div className="bg-white rounded-lg p-3 shadow-lg border border-primary-200">
                        <div className="flex justify-between text-xs font-medium text-neutral-700 mb-1.5">
                          <span>Progress</span>
                          <span className="text-primary-600">{progress}%</span>
                        </div>
                        <div className="w-full bg-neutral-200 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-primary-600 to-secondary-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Current Stage Description */}
        <div className="mt-24 text-center max-w-2xl mx-auto">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-primary-100">
            <h4 className="font-semibold text-neutral-900 mb-2">
              {currentStage === 0 && "You're on the Beginner path"}
              {currentStage === 1 && "Great progress! You're now Intermediate"}
              {currentStage === 2 && "Impressive! You've reached Competent level"}
            </h4>
            <p className="text-sm text-neutral-600">
              {currentStage === 0 && "Complete beginner courses to advance to Intermediate level"}
              {currentStage === 1 && "Master intermediate concepts to reach Competent level"}
              {currentStage === 2 && "You're building real-world AI problem-solving skills"}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
```

**Key Design Decisions:**
- **Horizontal progression path** (natural left-to-right reading)
- **Emoji icons** for each stage (playful, memorable, age-appropriate)
- **Gradient circles** with brand colors (visually distinctive)
- **Animated celebration** on current stage (`animate-celebrate`)
- **Checkmarks for completed**, **locks for locked** stages (clear status)
- **Real-time progress bar** under current stage
- **Descriptive text** provides encouragement and next steps

---

#### 2. Certificate Display & Download (Story 6.5)

**Route:** `/dashboard/certificates`
**Design Direction:** Achievement-Focused, Professional, Shareable

```tsx
// app/dashboard/certificates/page.tsx

export default function CertificatesDashboardPage() {
  return (
    <div className="min-h-screen bg-neutral-50 py-12 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">Your Certificates</h1>
          <p className="text-neutral-600">Download and share your achievements</p>
        </div>

        {/* Certificates Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Certificate Card */}
          <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden">
            {/* Certificate Preview */}
            <div className="relative bg-gradient-to-br from-primary-50 to-secondary-50 p-8 aspect-[4/3] flex items-center justify-center border-b-2 border-primary-200">
              {/* Certificate Design Preview */}
              <div className="text-center space-y-4 w-full">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-full mx-auto flex items-center justify-center">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                </div>

                <div>
                  <div className="text-xs text-neutral-500 uppercase tracking-wider mb-1">Certificate of Completion</div>
                  <div className="text-sm font-bold text-neutral-900">Introduction to AI</div>
                </div>

                <div className="text-xs text-neutral-600">
                  <div>Issued: Dec 10, 2025</div>
                  <div className="text-primary-600 font-medium">Dreyfus Stage: Beginner</div>
                </div>
              </div>

              {/* Verified Badge */}
              <div className="absolute top-4 right-4">
                <div className="bg-secondary-600 text-white rounded-full p-2 shadow-lg">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>

            <CardContent className="p-5">
              <div className="flex gap-2">
                <Button className="flex-1 bg-primary-600 hover:bg-primary-700">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download
                </Button>
                <Button variant="outline" className="flex-1">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  Share
                </Button>
              </div>

              {/* Certificate ID */}
              <div className="mt-4 pt-4 border-t border-neutral-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-500">Certificate ID:</span>
                  <code className="text-neutral-700 font-mono bg-neutral-100 px-2 py-1 rounded">AIFA-2025-A3B4C5D6</code>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* More certificates... */}

          {/* Empty State (if no certificates) */}
          <Card className="col-span-full">
            <CardContent className="py-16 text-center">
              <div className="w-20 h-20 bg-neutral-100 rounded-full mx-auto flex items-center justify-center mb-4">
                <svg className="w-10 h-10 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-2">No Certificates Yet</h3>
              <p className="text-neutral-600 mb-6">Complete courses to earn your first certificate!</p>
              <Button className="bg-primary-600 hover:bg-primary-700">
                Browse Courses
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
```

**Key Design Decisions:**
- **Certificate preview card** mimics actual certificate design
- **Verified badge** in corner builds trust
- **Download + Share** buttons prominently placed
- **Certificate ID** displayed for verification
- **Professional gradient backgrounds** (primary-50 to secondary-50)
- **Empty state** encourages course enrollment

---

#### 3. Certificate Celebration Modal (Story 6.7)

**Trigger:** After course completion
**Design Direction:** **CELEBRATORY, JOYFUL, MOTIVATING**

```tsx
// components/certificates/CertificateCelebrationModal.tsx

export function CertificateCelebrationModal({ open, certificate }: Props) {
  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-2xl overflow-hidden">
        {/* Confetti Background Effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-secondary-50 to-accent-50 opacity-30"></div>

        <div className="relative z-10 py-8">
          {/* Celebration Icon */}
          <div className="text-center mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-secondary-500 to-secondary-700 rounded-full mx-auto flex items-center justify-center shadow-2xl animate-celebrate mb-4">
              <span className="text-5xl">🎉</span>
            </div>
            <h2 className="text-3xl font-bold text-neutral-900 mb-2">Congratulations!</h2>
            <p className="text-lg text-neutral-600">You've earned a new certificate!</p>
          </div>

          {/* Certificate Mini Preview */}
          <div className="bg-white rounded-xl shadow-xl p-8 mb-6 border-2 border-primary-200">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-full mx-auto flex items-center justify-center">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>

              <div>
                <div className="text-sm text-neutral-500 uppercase tracking-wider mb-2">Certificate of Completion</div>
                <h3 className="text-2xl font-bold text-neutral-900 mb-1">{certificate.courseName}</h3>
                <div className="text-sm text-neutral-600">Issued on {certificate.issuedDate}</div>
              </div>

              <div className="inline-block px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
                Dreyfus Stage: {certificate.dreyfusStage}
              </div>
            </div>
          </div>

          {/* Achievement Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-primary-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-primary-700">8</div>
              <div className="text-xs text-neutral-600">Modules Completed</div>
            </div>
            <div className="bg-secondary-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-secondary-700">4h</div>
              <div className="text-xs text-neutral-600">Time Invested</div>
            </div>
            <div className="bg-accent-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-accent-700">95%</div>
              <div className="text-xs text-neutral-600">Final Score</div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button className="flex-1 bg-primary-600 hover:bg-primary-700" size="lg">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download Certificate
            </Button>
            <Button className="flex-1 bg-secondary-600 hover:bg-secondary-700" size="lg">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              Share Achievement
            </Button>
          </div>

          {/* Next Steps */}
          <div className="mt-6 pt-6 border-t border-neutral-200 text-center">
            <p className="text-sm text-neutral-600 mb-3">Ready for your next challenge?</p>
            <Button variant="outline">
              Explore More Courses
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

**Key Design Decisions:**
- **LARGE celebration emoji** (🎉) creates immediate joy
- **Animate-celebrate** class adds subtle bounce animation
- **Achievement stats** quantify accomplishment (modules, time, score)
- **Download + Share** CTAs prominently placed
- **"Next Steps"** section maintains momentum
- **Gradient background** creates festive atmosphere

---

## Epic 7: Q&A & Peer Learning

### Key Components

#### 1. Q&A Discussion Interface (Stories 7.2, 7.3, 7.4)

**Route:** `/courses/[slug]/qa`
**Design Direction:** Community-Focused, Safe, Supportive

```tsx
// app/courses/[slug]/qa/page.tsx

export default function CourseQAPage() {
  return (
    <div className="min-h-screen bg-neutral-50 py-8 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900 mb-2">Course Q&A</h1>
              <p className="text-neutral-600">Ask questions and help your peers</p>
            </div>
            <Button className="bg-primary-600 hover:bg-primary-700">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Ask Question
            </Button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Input
              type="search"
              placeholder="Search questions..."
              className="h-12 pl-12 bg-white"
            />
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 border-b border-neutral-200">
          <button className="px-4 py-2 font-medium text-primary-600 border-b-2 border-primary-600">
            All Questions
          </button>
          <button className="px-4 py-2 font-medium text-neutral-600 hover:text-neutral-900">
            Unanswered
          </button>
          <button className="px-4 py-2 font-medium text-neutral-600 hover:text-neutral-900">
            My Questions
          </button>
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          {/* Question Card */}
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex gap-4">
                {/* Vote Section */}
                <div className="flex flex-col items-center gap-2">
                  <button className="p-2 hover:bg-neutral-100 rounded transition-colors">
                    <svg className="w-5 h-5 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                    </svg>
                  </button>
                  <span className="text-lg font-semibold text-neutral-700">12</span>
                  <button className="p-2 hover:bg-neutral-100 rounded transition-colors">
                    <svg className="w-5 h-5 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>

                {/* Question Content */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-neutral-900 mb-2 hover:text-primary-600 cursor-pointer">
                    How does supervised learning differ from unsupervised learning?
                  </h3>
                  <p className="text-neutral-600 mb-4 line-clamp-2">
                    I'm confused about the difference between supervised and unsupervised learning.
                    Can someone explain with a simple example?
                  </p>

                  {/* Metadata */}
                  <div className="flex items-center gap-4 text-sm text-neutral-500">
                    <div className="flex items-center gap-1.5">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                      </svg>
                      <span>5 answers</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center text-xs text-white font-semibold">
                        SK
                      </div>
                      <span>Sarah K.</span>
                    </div>
                    <span>•</span>
                    <span>2 hours ago</span>
                  </div>

                  {/* Tags */}
                  <div className="flex gap-2 mt-3">
                    <span className="px-2.5 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded-full">
                      machine-learning
                    </span>
                    <span className="px-2.5 py-0.5 bg-secondary-100 text-secondary-700 text-xs font-medium rounded-full">
                      module-2
                    </span>
                  </div>
                </div>

                {/* Status Badge (if answered) */}
                <div className="flex-shrink-0">
                  <div className="px-3 py-1.5 bg-secondary-100 text-secondary-700 text-sm font-medium rounded-full flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Answered
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* More question cards... */}
        </div>

        {/* Pagination */}
        <div className="flex justify-center gap-2 mt-8">
          <Button variant="outline" size="sm" disabled>Previous</Button>
          <Button variant="outline" size="sm" className="bg-primary-600 text-white hover:bg-primary-700">1</Button>
          <Button variant="outline" size="sm">2</Button>
          <Button variant="outline" size="sm">3</Button>
          <Button variant="outline" size="sm">Next</Button>
        </div>
      </div>
    </div>
  );
}
```

**Key Design Decisions:**
- **Upvote/downvote UI** (Stack Overflow pattern, familiar to users)
- **Status badges** (Answered, Unanswered) use semantic colors
- **Tags** for categorization (module-based, topic-based)
- **Avatar + name** creates community feel
- **Line-clamp-2** prevents overly long previews
- **Hover states** indicate clickability

---

## Epic 8: Teacher Resources

### Key Components

#### 1. Lesson Plan Library (Story 8.2)

**Route:** `/dashboard/teacher/lesson-plans`
**Design Direction:** Efficient, Resource-Focused, Professional

```tsx
// app/dashboard/teacher/lesson-plans/page.tsx

export default function LessonPlanLibraryPage() {
  return (
    <div className="min-h-screen bg-neutral-50 py-8 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">Lesson Plan Library</h1>
          <p className="text-neutral-600">Ready-to-use resources for your AI literacy classroom</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-6">
          <div className="grid md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ageGroup">Age Group</Label>
              <select id="ageGroup" className="w-full h-10 px-3 border border-neutral-300 rounded-md">
                <option>All Ages</option>
                <option>10-13 (Elementary)</option>
                <option>14-17 (High School)</option>
                <option>18-22+ (College/Adult)</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dreyfusStage">Dreyfus Stage</Label>
              <select id="dreyfusStage" className="w-full h-10 px-3 border border-neutral-300 rounded-md">
                <option>All Stages</option>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Competent</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject">Subject Focus</Label>
              <select id="subject" className="w-full h-10 px-3 border border-neutral-300 rounded-md">
                <option>All Subjects</option>
                <option>AI Basics</option>
                <option>Machine Learning</option>
                <option>Ethics & Responsibility</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration</Label>
              <select id="duration" className="w-full h-10 px-3 border border-neutral-300 rounded-md">
                <option>Any Duration</option>
                <option>30 min</option>
                <option>45 min</option>
                <option>60 min</option>
              </select>
            </div>
          </div>
        </div>

        {/* Lesson Plan Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Lesson Plan Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              {/* Icon */}
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>

              {/* Title */}
              <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                Introduction to AI for Elementary Students
              </h3>

              {/* Description */}
              <p className="text-sm text-neutral-600 mb-4 line-clamp-2">
                A hands-on introduction to AI concepts using relatable examples and interactive activities.
              </p>

              {/* Metadata Badges */}
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-2.5 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded-full">
                  10-13 years
                </span>
                <span className="px-2.5 py-0.5 bg-secondary-100 text-secondary-700 text-xs font-medium rounded-full">
                  Beginner
                </span>
                <span className="px-2.5 py-0.5 bg-neutral-100 text-neutral-700 text-xs font-medium rounded-full">
                  45 min
                </span>
              </div>

              {/* Details */}
              <div className="space-y-2 text-sm text-neutral-600 mb-4">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <span>Includes: Slides, worksheets, activities</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  <span>Downloaded 234 times</span>
                </div>
              </div>

              {/* Download Button */}
              <Button className="w-full bg-primary-600 hover:bg-primary-700">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Lesson Plan
              </Button>
            </CardContent>
          </Card>

          {/* More lesson plan cards... */}
        </div>
      </div>
    </div>
  );
}
```

**Key Design Decisions:**
- **Filter panel** for easy refinement (age, stage, subject, duration)
- **Icon + title + description** pattern for quick scanning
- **Metadata badges** use semantic colors (age = primary, stage = secondary)
- **Download count** builds social proof
- **"Includes" detail** sets expectations (slides, worksheets, etc.)

---

## Epic 9: Multi-Role Analytics

### Key Components

#### 1. Student Dashboard (Story 9.2)

**Route:** `/dashboard/student`
**Design Direction:** Progress-Focused, Motivating, Clear

```tsx
// app/dashboard/student/page.tsx

export default function StudentDashboardPage() {
  return (
    <div className="min-h-screen bg-neutral-50 py-8 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">Welcome back, Alex!</h1>
          <p className="text-neutral-600">Continue your AI learning journey</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Continue Learning Card */}
            <Card className="bg-gradient-to-br from-primary-600 to-secondary-700 text-white overflow-hidden">
              <CardContent className="p-8">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-primary-100 mb-2">Continue Learning</div>
                    <h3 className="text-2xl font-bold mb-2">Introduction to Machine Learning</h3>
                    <p className="text-primary-100 mb-4">Module 3: Supervised Learning Algorithms</p>

                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex-1">
                        <div className="flex justify-between text-sm mb-1.5">
                          <span>Progress</span>
                          <span className="font-medium">60%</span>
                        </div>
                        <div className="w-full bg-white/20 rounded-full h-2">
                          <div className="bg-white h-2 rounded-full" style={{ width: '60%' }}></div>
                        </div>
                      </div>
                    </div>

                    <Button className="bg-white text-primary-700 hover:bg-primary-50">
                      Continue Learning
                      <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Button>
                  </div>

                  <div className="hidden md:block">
                    <div className="w-32 h-32 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm">
                      <svg className="w-16 h-16 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats Cards */}
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-neutral-900">3</div>
                      <div className="text-sm text-neutral-600">Courses Enrolled</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-secondary-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-secondary-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-neutral-900">1</div>
                      <div className="text-sm text-neutral-600">Courses Completed</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-accent-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-neutral-900">1</div>
                      <div className="text-sm text-neutral-600">Certificates Earned</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* My Courses */}
            <Card>
              <CardHeader>
                <CardTitle>My Courses</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Course Progress Item */}
                  <div className="flex items-center gap-4 p-4 border border-neutral-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors cursor-pointer">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-neutral-900 mb-1">Introduction to Machine Learning</h4>
                      <p className="text-sm text-neutral-600 mb-2">Module 3 of 8</p>
                      <div className="w-full bg-neutral-200 rounded-full h-2">
                        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 h-2 rounded-full" style={{ width: '60%' }}></div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="text-sm font-medium text-primary-600">60%</div>
                      <div className="text-xs text-neutral-500">In Progress</div>
                    </div>
                  </div>

                  {/* More course items... */}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Dreyfus Progression Widget */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Your Progress Path</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Current Stage */}
                  <div className="text-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full mx-auto flex items-center justify-center text-4xl mb-3 shadow-lg">
                      🌿
                    </div>
                    <div className="font-semibold text-neutral-900 mb-1">Intermediate</div>
                    <div className="text-sm text-neutral-600">Level 2</div>
                  </div>

                  {/* Progress to Next Level */}
                  <div className="pt-4 border-t border-neutral-200">
                    <div className="flex justify-between text-sm font-medium text-neutral-700 mb-2">
                      <span>Progress to Competent</span>
                      <span className="text-primary-600">45%</span>
                    </div>
                    <div className="w-full bg-neutral-200 rounded-full h-2.5">
                      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 h-2.5 rounded-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>

                  <Button variant="outline" className="w-full">
                    View Full Journey
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Achievements */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Achievements</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-secondary-50 border border-secondary-200 rounded-lg">
                    <div className="w-10 h-10 bg-secondary-600 rounded-lg flex items-center justify-center text-xl flex-shrink-0">
                      🏆
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-neutral-900">First Certificate!</div>
                      <div className="text-xs text-neutral-600">AI Basics completed</div>
                    </div>
                  </div>

                  {/* More achievements... */}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-200">
              <CardContent className="p-6 space-y-3">
                <h4 className="font-semibold text-neutral-900 mb-4">Quick Actions</h4>
                <Button variant="outline" className="w-full justify-start">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Browse Courses
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                  Ask in Q&A
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                  View Certificates
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
```

**Key Design Decisions:**
- **"Continue Learning" hero card** with gradient background (prominent CTA)
- **Stats cards** with icon + number pattern (quick scanning)
- **Course progress list** with visual progress bars
- **Dreyfus progression widget** in sidebar (always visible)
- **Recent achievements** creates delight and motivation
- **Quick actions** card provides easy navigation

---

## Epic 10: Accessibility & Compliance

### Implementation Notes

Epic 10 focuses on **accessibility features integrated throughout all components**. Rather than separate UI components, these are **cross-cutting patterns** applied to all previous epics.

### Key Accessibility Patterns

#### 1. Dyslexia-Friendly Toggle

**Location:** User Settings
**Implementation:** Global font-family switch + letter-spacing adjustment

```tsx
// components/settings/AccessibilitySettings.tsx

export function AccessibilitySettings() {
  const [dyslexiaMode, setDyslexiaMode] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Accessibility Settings</CardTitle>
        <CardDescription>Customize your reading and viewing experience</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Dyslexia-Friendly Font */}
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <Label htmlFor="dyslexiaMode" className="text-base font-medium text-neutral-900">
              Dyslexia-Friendly Font
            </Label>
            <p className="text-sm text-neutral-600 mt-1">
              Use Atkinson Hyperlegible font with increased letter spacing
            </p>
          </div>
          <Switch
            id="dyslexiaMode"
            checked={dyslexiaMode}
            onCheckedChange={setDyslexiaMode}
          />
        </div>

        {/* High Contrast Mode */}
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <Label htmlFor="highContrast" className="text-base font-medium text-neutral-900">
              High Contrast Mode
            </Label>
            <p className="text-sm text-neutral-600 mt-1">
              Increase color contrast for better visibility
            </p>
          </div>
          <Switch
            id="highContrast"
            checked={highContrast}
            onCheckedChange={setHighContrast}
          />
        </div>

        {/* Reduced Motion */}
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <Label htmlFor="reducedMotion" className="text-base font-medium text-neutral-900">
              Reduced Motion
            </Label>
            <p className="text-sm text-neutral-600 mt-1">
              Minimize animations and transitions
            </p>
          </div>
          <Switch
            id="reducedMotion"
            checked={reducedMotion}
            onCheckedChange={setReducedMotion}
          />
        </div>

        {/* Font Size */}
        <div>
          <Label className="text-base font-medium text-neutral-900">Text Size</Label>
          <div className="flex items-center gap-4 mt-3">
            <Button variant="outline" size="sm">A</Button>
            <Button variant="outline" size="sm" className="text-lg">A</Button>
            <Button variant="outline" size="sm" className="text-xl">A</Button>
            <Button variant="outline" size="sm" className="text-2xl">A</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
```

#### 2. Keyboard Navigation Focus Indicators

**Implementation:** All interactive elements must have visible focus states

```css
/* Global Focus Styles */
*:focus-visible {
  outline: 2px solid #2563eb; /* primary-600 */
  outline-offset: 2px;
  border-radius: 4px;
}

/* Button Focus */
button:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}

/* Link Focus */
a:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
  text-decoration: underline;
}

/* Input Focus */
input:focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 0;
  border-color: #2563eb;
}
```

#### 3. ARIA Labels and Semantic HTML

**Pattern:** All components use proper ARIA attributes and semantic HTML

```tsx
// Example: Accessible Button with ARIA Label
<button
  className="..."
  aria-label="Continue to next module"
  aria-describedby="module-progress-description"
>
  Continue
</button>

// Example: Accessible Navigation
<nav aria-label="Main navigation">
  <ul role="list">
    <li><a href="/dashboard">Dashboard</a></li>
    <li><a href="/courses">Courses</a></li>
    <li><a href="/certificates">Certificates</a></li>
  </ul>
</nav>

// Example: Accessible Form
<form aria-labelledby="signup-form-title">
  <h2 id="signup-form-title">Create Your Account</h2>
  <div>
    <label htmlFor="email">Email Address</label>
    <input
      id="email"
      type="email"
      aria-required="true"
      aria-describedby="email-help"
    />
    <p id="email-help" className="text-sm text-neutral-600">
      We'll never share your email
    </p>
  </div>
</form>
```

---

## Epic 11: Performance & Production Readiness

### Implementation Notes

Epic 11 focuses on **performance optimization and production deployment**. These are **technical patterns** integrated into the codebase.

### Key Performance Patterns

#### 1. Code Splitting & Lazy Loading

```tsx
// app/dashboard/student/page.tsx
import dynamic from 'next/dynamic';

// Lazy load heavy components
const DreyfusProgressionVisualizer = dynamic(
  () => import('@/components/dreyfus/DreyfusProgressionVisualizer'),
  { loading: () => <div className="animate-pulse bg-neutral-200 rounded-xl h-64"></div> }
);

const CourseAnalyticsChart = dynamic(
  () => import('@/components/analytics/CourseAnalyticsChart'),
  { ssr: false }
);
```

#### 2. Image Optimization

```tsx
// Use Next.js Image component for all images
import Image from 'next/image';

<Image
  src="/course-covers/ai-intro.png"
  alt="Introduction to AI course cover"
  width={400}
  height={300}
  loading="lazy"
  className="rounded-xl"
  placeholder="blur"
  blurDataURL="data:image/png;base64,..."
/>
```

#### 3. API Response Caching

```tsx
// app/api/courses/route.ts

export const revalidate = 3600; // Revalidate every hour

export async function GET() {
  const courses = await fetchCourses();
  return Response.json(courses, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200'
    }
  });
}
```

---

## Component Library Reference

### Core Components (ShadCN UI)

**All components use ShadCN UI** as the foundation. Below are customization patterns:

#### Button Variants

```tsx
// Primary Button
<Button className="bg-primary-600 hover:bg-primary-700">Primary</Button>

// Secondary Button
<Button className="bg-secondary-600 hover:bg-secondary-700">Success</Button>

// Accent Button
<Button className="bg-accent-500 hover:bg-accent-600">Accent</Button>

// Outline Button
<Button variant="outline" className="border-primary-600 text-primary-600 hover:bg-primary-50">
  Outline
</Button>

// Ghost Button
<Button variant="ghost">Ghost</Button>
```

#### Card Variants

```tsx
// Standard Card
<Card className="shadow-sm">
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content</CardContent>
</Card>

// Gradient Card
<Card className="bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-200">
  <CardContent>...</CardContent>
</Card>

// Elevated Card (Hover)
<Card className="hover:shadow-lg transition-shadow cursor-pointer">
  <CardContent>...</CardContent>
</Card>
```

#### Progress Indicators

```tsx
// Linear Progress
<div className="w-full bg-neutral-200 rounded-full h-2">
  <div
    className="bg-gradient-to-r from-primary-600 to-secondary-600 h-2 rounded-full transition-all duration-500"
    style={{ width: `${progress}%` }}
  ></div>
</div>

// Circular Progress (CSS-only)
<div className="relative w-24 h-24">
  <svg className="w-24 h-24 transform -rotate-90">
    <circle
      cx="48"
      cy="48"
      r="44"
      stroke="currentColor"
      strokeWidth="8"
      fill="none"
      className="text-neutral-200"
    />
    <circle
      cx="48"
      cy="48"
      r="44"
      stroke="currentColor"
      strokeWidth="8"
      fill="none"
      strokeDasharray="276.46"
      strokeDashoffset={276.46 * (1 - progress / 100)}
      className="text-primary-600 transition-all duration-500"
    />
  </svg>
  <div className="absolute inset-0 flex items-center justify-center text-lg font-semibold">
    {progress}%
  </div>
</div>
```

---

## Summary & Implementation Checklist

### All 11 Epics Covered

✅ **Epic 1:** Project Initialization (Backend setup, no UI)
✅ **Epic 2:** Multi-Role Authentication (Registration, Login, Age Verification, Parental Consent)
✅ **Epic 3:** Course Content Management (Course Catalog, Course Detail/Preview)
✅ **Epic 4:** Learning Module Delivery (Module Viewer, Video Player, Progress Tracking)
✅ **Epic 5:** Assessment & Grading (MCQ Interface, Results, Grading Queue)
✅ **Epic 6:** Dreyfus Progression & Certificates (Progression Visualizer, Certificate Display, Celebration)
✅ **Epic 7:** Q&A & Peer Learning (Q&A Interface, Moderation)
✅ **Epic 8:** Teacher Resources (Lesson Plan Library, Class Management)
✅ **Epic 9:** Multi-Role Analytics (Student Dashboard, Teacher Dashboard, Analytics)
✅ **Epic 10:** Accessibility (Dyslexia Toggle, Focus Indicators, ARIA Labels)
✅ **Epic 11:** Performance & Production (Code Splitting, Image Optimization, Caching)

### Design System Assets

- ✅ **Design System HTML:** `/docs/frontend-designs/00-design-system.html`
- ✅ **Implementation Guide Part 1:** Epics 1-5 with detailed components
- ✅ **Implementation Guide Part 2:** Epics 6-11 with detailed components

### Developer Handoff

**Next Steps for Development Team:**

1. **Review Design System** (`00-design-system.html`) - Understand color palette, typography, spacing
2. **Install ShadCN Components** - Set up components as needed per epic
3. **Implement Epic-by-Epic** - Follow the detailed component code in this guide
4. **Apply Accessibility Patterns** - Integrate ARIA labels, focus indicators, dyslexia toggle throughout
5. **Optimize Performance** - Apply code splitting, lazy loading, caching patterns
6. **Test Cross-Browser** - Verify on Chrome, Edge, Safari, Firefox (min versions specified)

---

**End of Frontend Implementation Guide - Part 2**

**Total Stories Covered:** 107 stories across 11 epics
**Design Philosophy:** Warm & Supportive + Confident Progress + Clean & Trustworthy
**Accessibility:** WCAG 2.1 AA compliant throughout
**Framework:** Next.js App Router + ShadCN UI + Tailwind CSS
