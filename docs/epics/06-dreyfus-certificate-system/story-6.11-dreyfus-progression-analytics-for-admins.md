# Story 6.11: Dreyfus Progression Analytics for Admins

**Epic:** Epic 6 - Dreyfus Progression & Certificate System

As an **administrator**,
I want **to view platform-wide Dreyfus progression analytics**,
So that **I can understand user skill advancement patterns and course effectiveness**.

**Acceptance Criteria:**

**Given** I am logged in as an admin
**When** I navigate to `/admin/analytics/dreyfus`
**Then** I see:

**Section 1: Stage Distribution**
- Pie chart showing user count by stage:
  - Beginner: X users (Y%)
  - Intermediate: X users (Y%)
  - Competent: X users (Y%)
  - etc.

**Section 2: Progression Trends**
- Line chart showing stage advancements over time (last 30/90/180 days)
- Metric: Number of users advancing from Beginner → Intermediate per month

**Section 3: Course Completion by Stage**
- Bar chart showing average courses completed per stage
- Identifies which stages users are most active in

**Section 4: Certificate Issuance**
- Total certificates issued
- Certificates issued this month
- Most popular courses (by certificate count)
- List of recent certificates with links to student profiles

**Section 5: Stage Advancement Rate**
- Average time to advance from Beginner → Intermediate
- Percentage of users who advance beyond Beginner
- Dropout stage analysis (which stage do users stop progressing?)

**And** Data is refreshed every 5 minutes (cached, not real-time)
**And** Export functionality: "Export to CSV" button for each section

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Dreyfus Progression Analytics                [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Platform-Wide Skill Advancement Dashboard                                 │
│  Last updated: 5 minutes ago  •  [Refresh]                                 │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  STAGE DISTRIBUTION                                                    ││
│  │                                                                         ││
│  │          Beginner                                                       ││
│  │            1,245 users (45%)                                            ││
│  │         ████████████████████                                            ││
│  │                                                                         ││
│  │       Intermediate                                                      ││
│  │            892 users (32%)                                              ││
│  │         ██████████████                                                  ││
│  │                                                                         ││
│  │        Competent                                                        ││
│  │            456 users (16%)                                              ││
│  │         ███████                                                         ││
│  │                                                                         ││
│  │       Proficient                                                        ││
│  │            145 users (5%)                                               ││
│  │         ██                                                              ││
│  │                                                                         ││
│  │         Expert                                                          ││
│  │            52 users (2%)                                                ││
│  │         █                                                               ││
│  │                                                                         ││
│  │  Total Active Users: 2,790                                             ││
│  │                                                                         ││
│  │  ┌──────────────────┐                                                  ││
│  │  │  Export to CSV   │                                                  ││
│  │  └──────────────────┘                                                  ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  PROGRESSION TRENDS (Last 90 Days)                                     ││
│  │                                                                         ││
│  │  Users Advancing Per Month                                             ││
│  │                                                                         ││
│  │  Users                                                                  ││
│  │  250 |                                      ●                           ││
│  │  200 |                  ●                   ●                           ││
│  │  150 |          ●       ●       ●           ●       ●                   ││
│  │  100 |  ●       ●       ●       ●           ●       ●       ●           ││
│  │   50 |  ●       ●       ●       ●           ●       ●       ●           ││
│  │    0 |__________________________________________________________        ││
│  │       Sept   Oct    Nov    Dec    Jan    Feb    Mar                    ││
│  │                                                                         ││
│  │  Key Insights:                                                         ││
│  │  • Peak advancement in February (238 users)                            ││
│  │  • Beginner → Intermediate most common transition (182 last month)    ││
│  │  • 23% overall advancement rate (last 90 days)                         ││
│  │                                                                         ││
│  │  ┌──────────────────┐                                                  ││
│  │  │  Export to CSV   │                                                  ││
│  │  └──────────────────┘                                                  ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

(Scrolling down...)

┌────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  COURSE COMPLETION BY STAGE                                            ││
│  │                                                                         ││
│  │  Average Courses Completed Per User                                    ││
│  │                                                                         ││
│  │  Courses                                                                ││
│  │   12 |                                                                  ││
│  │   10 |                                          ████                    ││
│  │    8 |                          ████  ████  ████████                    ││
│  │    6 |              ████  ████████████████████████████                  ││
│  │    4 |      ████████████████████████████████████████████                ││
│  │    2 |  ████████████████████████████████████████████████                ││
│  │    0 |______________________________________________________            ││
│  │       Begin  Inter  Compet Profic Expert                               ││
│  │         2.3   4.7    7.2   9.1   11.4                                  ││
│  │                                                                         ││
│  │  Insights:                                                             ││
│  │  • Expert users complete 5x more courses than Beginners               ││
│  │  • Average completion time: 6.5 weeks per course                       ││
│  │  • Highest activity in Intermediate stage                             ││
│  │                                                                         ││
│  │  ┌──────────────────┐                                                  ││
│  │  │  Export to CSV   │                                                  ││
│  │  └──────────────────┘                                                  ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  CERTIFICATE ISSUANCE                                                  ││
│  │                                                                         ││
│  │  ┌───────────────────┐  ┌───────────────────┐  ┌──────────────────┐  ││
│  │  │ Total Certificates│  │ This Month        │  │ Average Per Day  │  ││
│  │  │                   │  │                   │  │                  │  ││
│  │  │      2,134        │  │       87          │  │       2.9        │  ││
│  │  └───────────────────┘  └───────────────────┘  └──────────────────┘  ││
│  │                                                                         ││
│  │  Most Popular Courses (By Certificate Count):                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  1. AI Fundamentals           524 certificates                  │  ││
│  │  │  2. Machine Learning Basics   412 certificates                  │  ││
│  │  │  3. Neural Networks            298 certificates                  │  ││
│  │  │  4. Data Science Intro         267 certificates                  │  ││
│  │  │  5. AI Ethics                  198 certificates                  │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  Recent Certificates (Last 5):                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Sarah Johnson  •  AI Fundamentals  •  Dec 11, 2025            │  ││
│  │  │  [View Certificate] [View Student Profile]                      │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Ahmed Hassan  •  Machine Learning  •  Dec 10, 2025            │  ││
│  │  │  [View Certificate] [View Student Profile]                      │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌──────────────────┐  ┌──────────────────┐                          ││
│  │  │  Export to CSV   │  │  View All Certs  │                          ││
│  │  └──────────────────┘  └──────────────────┘                          ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  STAGE ADVANCEMENT RATE                                                ││
│  │                                                                         ││
│  │  Average Time to Advance (in weeks):                                  ││
│  │                                                                         ││
│  │  Beginner → Intermediate:       8.2 weeks                              ││
│  │  Intermediate → Competent:     12.5 weeks                              ││
│  │  Competent → Proficient:       18.3 weeks                              ││
│  │  Proficient → Expert:          24.7 weeks                              ││
│  │                                                                         ││
│  │  Progression Success Rate:                                             ││
│  │  • 68% of Beginners advance to Intermediate within 6 months           ││
│  │  • 45% of Intermediate users reach Competent                          ││
│  │  • 28% dropout rate at Intermediate stage (most common)               ││
│  │                                                                         ││
│  │  ⚠ Insights & Recommendations:                                        ││
│  │  • Intermediate stage shows highest dropout (28%)                     ││
│  │  • 💡 Consider: Additional support resources for Intermediate users   ││
│  │  • 💡 Identify: Top 10% fastest advancers for case studies           ││
│  │                                                                         ││
│  │  ┌──────────────────┐                                                  ││
│  │  │  Export to CSV   │                                                  ││
│  │  └──────────────────┘                                                  ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Dreyfus Progression Analytics dashboard for admins showing platform-wide skill advancement
- Last updated timestamp with manual Refresh button (5-minute cached data)
- Section 1: Stage Distribution
  - Horizontal bar chart showing user count and percentage by stage
  - Visual bars proportional to user count
  - Five stages: Beginner (45%), Intermediate (32%), Competent (16%), Proficient (5%), Expert (2%)
  - Total active users count
  - Export to CSV button
- Section 2: Progression Trends
  - Line chart showing users advancing per month (last 90 days)
  - X-axis: months (Sept through Mar)
  - Y-axis: number of users advancing
  - Key insights callout:
    - Peak advancement month identified
    - Most common stage transition
    - Overall advancement rate percentage
  - Export to CSV button
- Section 3: Course Completion by Stage
  - Bar chart showing average courses completed per user by stage
  - X-axis: Dreyfus stages
  - Y-axis: number of courses
  - Numeric values displayed under each bar
  - Insights:
    - Comparison of expert vs beginner completion rates
    - Average completion time metric
    - Stage with highest activity
  - Export to CSV button
- Section 4: Certificate Issuance
  - Three metric cards: Total certificates, This month, Average per day
  - Most Popular Courses list with certificate counts (top 5)
  - Recent Certificates list showing:
    - Student name, course title, date
    - View Certificate and View Student Profile action links
  - Export to CSV and View All Certs buttons
- Section 5: Stage Advancement Rate
  - Average time to advance between stages (in weeks):
    - Beginner → Intermediate: 8.2 weeks
    - Intermediate → Competent: 12.5 weeks
    - Competent → Proficient: 18.3 weeks
    - Proficient → Expert: 24.7 weeks
  - Progression success rate metrics:
    - Percentage advancing within timeframes
    - Dropout rate by stage
  - Insights & Recommendations section with:
    - Warning flag for high dropout stage
    - Actionable recommendations
    - Data-driven suggestions for support
  - Export to CSV button
- All sections have individual Export to CSV buttons for granular data export
- Data refresh: 5-minute cache interval (not real-time for performance)
- Scrollable single-page layout with multiple analytics sections
- Visual hierarchy: charts, metrics, insights clearly separated
- Accessible: keyboard navigation, ARIA labels for charts, clear focus states

---
