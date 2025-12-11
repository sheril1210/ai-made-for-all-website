# Story 9.2: Student Personal Analytics Dashboard

**Epic:** Epic 9 - Multi-Role Analytics & Reporting

As a **student**,
I want **to view my personal learning analytics and progress metrics**,
So that **I can track my accomplishments and identify areas for improvement**.

**Acceptance Criteria:**

**Given** I am logged in as a student
**When** I navigate to `/my-learning/analytics` or the "Analytics" section of my dashboard
**Then** I see:

**Section 1: Overview Metrics (Top Cards)**
- Total courses enrolled
- Courses completed
- Certificates earned
- Current Dreyfus stage badge

**Section 2: Progress Visualization**
- Course completion rate (e.g., "3 of 5 courses completed - 60%")
- Circular progress chart or progress bar
- Average assessment score (e.g., "Your average: 87%")

**Section 3: Learning Activity Chart**
- Line chart showing learning hours per week (last 8 weeks)
- X-axis: Weeks
- Y-axis: Hours spent learning
- Hover tooltip shows exact hours

**Section 4: Assessment Performance**
- Bar chart showing assessment scores by course
- X-axis: Course titles (truncated)
- Y-axis: Score percentage
- Color-coded: Green (passed), Red (failed), Orange (retake)

**Section 5: Recent Activity Timeline**
- Last 5 activities with timestamps:
  - "Completed Module: Introduction to AI" (2 days ago)
  - "Passed Assessment: AI Basics Quiz" (3 days ago)
  - "Earned Certificate: AI Fundamentals" (1 week ago)
- Link to full learning history (Story 6.9)

**Section 6: Dreyfus Progression Summary**
- Current stage with visual badge
- Progress toward next stage (progress bar)
- Requirements checklist (courses, assessments)
- Link to full Dreyfus progression tracker (Story 6.2)

**And** All data is fetched from **Layer 1 (`real_time_aggregates`)** for near-instant updates:
```typescript
// React Query hook for student progress (15s polling, UXR32 compliance)
export function useStudentProgress(userId: string) {
  return useQuery({
    queryKey: ['student-progress', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('real_time_aggregates')
        .select('*')
        .eq('user_id', userId);
      if (error) throw error;
      return data;
    },
    staleTime: 15 * 1000, // 15 seconds (UXR32: ≤20s latency)
    refetchInterval: 15 * 1000, // Poll every 15 seconds
  });
}
```

**And** **React Query polls data every 15 seconds** (not 60s) for real-time feedback (UXR32, AR37)
**And** Target latency: ≤20 seconds from student action to dashboard update
**And** Optional: Supabase Realtime subscription for instant updates (advanced approach):
```typescript
// Optional: Real-time subscription (no polling needed)
useEffect(() => {
  const subscription = supabase
    .channel('realtime-aggregates')
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'real_time_aggregates',
      filter: `user_id=eq.${userId}`,
    }, (payload) => {
      queryClient.setQueryData(['student-progress', userId], payload.new);
    })
    .subscribe();
  return () => subscription.unsubscribe();
}, [userId]);
```

**And** Loading states show skeleton loaders (consistent pattern, UXR31)
**And** Charts use warm, supportive color palette (blues, greens, UXR22)
**And** Charts respect `prefers-reduced-motion` (disable animations if needed)

**And** **Enforcement layer is configured** to prevent stale dashboard UX:
- ✅ ESLint rules prevent direct `supabase.from()` queries in dashboard components
- ✅ Typed analytics hooks enforce correct data source (`useStudentAnalytics`)
- ✅ Hook automatically uses Layer 1 (`real_time_aggregates`) with 15s polling
- ✅ Direct queries to materialized views **blocked by linter**
- ✅ Component developers MUST use `@/hooks/analytics/useStudentAnalytics`

🔒 **Enforcement documentation:** See [`docs/architecture/enforcement/analytics-hook-enforcement.md`](../../architecture/enforcement/analytics-hook-enforcement.md)

## UI Wireframe

```
+------------------------------------------------------------------+
|  MY LEARNING ANALYTICS                                           |
+------------------------------------------------------------------+
|                                                                  |
|  OVERVIEW                                                        |
|                                                                  |
| +-------------+ +-------------+ +-------------+ +---------------+|
| | Courses     | | Courses     | | Certificates| | Dreyfus      ||
| | Enrolled    | | Completed   | | Earned      | | Stage        ||
| |             | |             | |             | |              ||
| |      5      | |      3      | |      2      | | Intermediate ||
| +-------------+ +-------------+ +-------------+ +---------------+|
|                                                                  |
+==================================================================+
|                                                                  |
|  PROGRESS OVERVIEW                                               |
|                                                                  |
|  Course Completion: 3 of 5 courses completed (60%)              |
|  +------------------------------------------------------------+  |
|  |████████████████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░|  |
|  +------------------------------------------------------------+  |
|                                                                  |
|  Average Assessment Score: 87%                                   |
|                                                                  |
+==================================================================+
|                                                                  |
|  LEARNING ACTIVITY (Last 8 Weeks)                                |
|                                                                  |
|  Hours                                                           |
|   20 |                                                           |
|   15 |        ▄▄                                                 |
|   10 |    ▄▄  ██  ▄▄      ▄▄                                    |
|    5 |  ▄▄██  ██▄▄██  ▄▄  ██  ▄▄                                |
|    0 |__██████████████████████████______________________________|
|       Week1 Week2 Week3 Week4 Week5 Week6 Week7 Week8           |
|                                                                  |
+==================================================================+
|                                                                  |
|  ASSESSMENT PERFORMANCE                                          |
|                                                                  |
|  Score %                                                         |
|  100 |                                                           |
|   80 |  ████        ████  ████  ████                            |
|   60 |  ████  ████  ████  ████  ████                            |
|   40 |  ████  ████  ████  ████  ████                            |
|   20 |  ████  ████  ████  ████  ████                            |
|    0 |__████__████__████__████__████___________________________|
|       AI    ML   Neural Data   Ethics                           |
|       Fund  Bas  Netwrk Sci    AI                               |
|                                                                  |
+==================================================================+
|                                                                  |
|  RECENT ACTIVITY                                                 |
|                                                                  |
|  • Completed Module: Introduction to AI (2 days ago)            |
|  • Passed Assessment: AI Basics Quiz - Score: 92% (3 days ago)  |
|  • Earned Certificate: AI Fundamentals (1 week ago)             |
|  • Started Course: Machine Learning Basics (1 week ago)         |
|  • Completed Module: Neural Networks Overview (2 weeks ago)     |
|                                                                  |
|  [View Full Learning History]                                    |
|                                                                  |
+==================================================================+
|                                                                  |
|  DREYFUS PROGRESSION                                             |
|                                                                  |
|  Current Stage: 🎯 INTERMEDIATE                                  |
|                                                                  |
|  Progress to Competent:                                          |
|  +------------------------------------------------------------+  |
|  |████████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░|  |
|  +------------------------------------------------------------+  |
|  60% Complete                                                    |
|                                                                  |
|  Requirements:                                                   |
|  ✓ Complete 3 courses (3/3)                                     |
|  ✓ Pass 5 assessments (5/5)                                     |
|  ⏳ Complete 2 more courses (1/2)                               |
|  ⏳ Pass 3 more advanced assessments (0/3)                      |
|                                                                  |
|  [View Full Dreyfus Tracker]                                     |
|                                                                  |
+==================================================================+
|                                                                  |
|  CONTINUE LEARNING                                               |
|                                                                  |
|  [Resume: Machine Learning Basics - Module 4]                   |
|                                                                  |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Overview section with 4 metric cards:
  - Courses Enrolled count
  - Courses Completed count
  - Certificates Earned count
  - Current Dreyfus Stage badge
- Progress Overview showing:
  - Course completion rate with visual progress bar
  - Average assessment score percentage
- Learning Activity chart:
  - Line/bar chart showing hours per week (last 8 weeks)
  - Visual representation of learning patterns
  - Hover tooltips with exact hours
- Assessment Performance chart:
  - Bar chart showing scores by course
  - Color-coded (green for passed)
  - Truncated course names
- Recent Activity timeline:
  - Last 5 activities with icons
  - Activity type, title, and relative timestamp
  - Link to full learning history
- Dreyfus Progression widget:
  - Current stage with visual badge
  - Progress bar to next stage
  - Requirements checklist with completion status
  - Link to full tracker
- Continue Learning CTA:
  - Resume button for current course/module
- Real-time data refresh (15s polling per UXR32)
- Warm, supportive color palette (blues, greens)
- Skeleton loaders during data fetch
- Mobile-responsive layout

### Mobile Layout (375px)

```
+----------------------------------+
| My Learning Dashboard            |
+----------------------------------+
| Enrolled: 4  Completed: 2        |
| Certificates: 1                  |
| Stage: 🌿 Intermediate           |
+==================================+
| PROGRESS OVERVIEW                |
| Completion: 68%                  |
| ███████████░░░░░░                |
| Avg Score: 82%                   |
+==================================+
| CONTINUE LEARNING                |
| +------------------------------+ |
| | AI Fundamentals              | |
| | Module 5: Neural Networks    | |
| | 67% complete                 | |
| |                              | |
| | [Resume Learning →]          | |
| +------------------------------+ |
+==================================+
| RECENT ACTIVITY                  |
|                                  |
| ✓ Completed Module 4             |
|   AI Fundamentals • 2h ago       |
|                                  |
| 📝 Passed Assessment             |
|   ML Basics Quiz • 1d ago        |
|                                  |
| [View All Activity]              |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Dashboard Container:** `<div className="container mx-auto p-4">`
- **Metric Cards:** `<Card className="grid grid-cols-2 md:grid-cols-4">`
- **Dreyfus Badge:** `<Badge variant="default" className="text-lg">` with emoji icon
- **Progress Bar:** `<Progress value={68} className="h-2">`
- **Continue Learning Card:** `<Card className="bg-gradient-to-r from-blue-500 to-blue-600">`
- **Resume Button:** `<Button variant="secondary" size="lg">`
- **Activity Timeline:** `<div className="space-y-3">` with icon components
- **Charts:** Recharts library (`<LineChart>`, `<BarChart>`)

### State Variants

**New User Empty State:**
```
+------------------------------------------------------------------+
|  My Learning Dashboard                                           |
+------------------------------------------------------------------+
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|  | Enrolled    | | Completed   | | Certificates| | Dreyfus     | |
|  |      0      | |      0      | |      0      | | 🌱 Beginner | |
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|                                                                  |
+==================================================================+
|                                                                  |
|             🎓 Welcome to Your Learning Journey!                 |
|                                                                  |
|         Ready to start learning AI? Explore our courses         |
|                  and begin your adventure!                       |
|                                                                  |
|                   [Browse Courses]                               |
|                                                                  |
+------------------------------------------------------------------+
```

**Loading State:**
```
+------------------------------------------------------------------+
|  My Learning Dashboard - Loading...                              |
+------------------------------------------------------------------+
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|  | ░░░░░░░░░░  | | ░░░░░░░░░░  | | ░░░░░░░░░░  | | ░░░░░░░░░░  | |
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|                                                                  |
|  ████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░           |
|  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░           |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Student login → Dashboard (landing page)
  - Top navigation → "Dashboard" link
  - Course completion → "View Dashboard" CTA

- **Exit Points:**
  - "Resume Learning" → Story 4.2 (Module Viewer)
  - "Browse Courses" → Story 3.6 (Course Catalog)
  - "View All Activity" → Learning history page
  - Dreyfus widget → Story 6.2 (Dreyfus Tracker)
  - Certificate card → Story 6.5 (Certificate Dashboard)

- **Related Screens:**
  - Story 4.6: Continue Learning Widget (embedded component)
  - Story 6.2: Dreyfus Progression Tracker
  - Story 6.5: Student Certificate Dashboard
  - Story 3.6: Course Catalog

### Accessibility Notes

- Dashboard uses semantic landmarks (`<main>`, `<section>`, `<aside>`)
- Metric cards have descriptive `aria-label` attributes
- Progress bars have `aria-valuenow` and `aria-valuemax`
- Dreyfus stage badge has `aria-label="Current stage: Intermediate"`
- Charts have accessible data tables as fallback
- Activity timeline has `role="feed"` with proper aria-live updates
- "Resume Learning" button is prominently sized for easy access
- Skeleton loaders have `aria-busy="true"` during loading
- Color-blind safe palette for charts and indicators

---
