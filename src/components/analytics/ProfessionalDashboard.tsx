'use client';

import React from 'react';
import { useAuth } from '@/contexts/auth';
import {
  useProfessionalAnalytics,
  useProfessionalSkillProgress,
  useProfessionalCertificates,
  useProfessionalLearningTrajectory,
  useProfessionalRecommendations,
} from '@/hooks/analytics/useProfessionalAnalytics';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Briefcase,
  Award,
  BookOpen,
  Clock,
  TrendingUp,
  Share2,
  ChevronRight,
  Loader2,
  ExternalLink,
  Milestone,
} from 'lucide-react';
import Link from 'next/link';

/**
 * Story 9.5: Professional Skill Tracking Dashboard
 * UI Implementation using UXR28 formal, desaturated design tone.
 */

export function ProfessionalDashboard() {
  const { user } = useAuth();
  const userId = user?.id || '';

  const {
    data: analytics,
    isLoading: analyticsLoading,
    error: analyticsError,
  } = useProfessionalAnalytics(userId);

  const {
    data: skills,
    isLoading: skillsLoading,
  } = useProfessionalSkillProgress(userId);

  const {
    data: certificates,
    isLoading: certificatesLoading,
  } = useProfessionalCertificates(userId);

  const {
    data: trajectory,
    isLoading: trajectoryLoading,
  } = useProfessionalLearningTrajectory(userId);

  const {
    data: recommendations,
    isLoading: recommendationsLoading,
  } = useProfessionalRecommendations(userId);

  if (analyticsLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4" role="status">
        <Loader2 className="w-12 h-12 animate-spin text-slate-400" />
        <p className="text-slate-500 font-medium animate-pulse">Loading professional analytics...</p>
      </div>
    );
  }

  if (analyticsError) {
    return (
      <Card className="border-red-100 bg-red-50/50 p-8 text-center max-w-2xl mx-auto my-12">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <TrendingUp className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="text-xl font-bold text-red-900 mb-2">Service Unavailable</h2>
        <p className="text-red-700 mb-6">We're having trouble loading your analytics. Please try refreshing the page or check back later.</p>
        <Button onClick={() => window.location.reload()} variant="outline" className="border-red-200 text-red-700 hover:bg-red-100">
          Retry Connection
        </Button>
      </Card>
    );
  }

  // Handle empty state
  if (!analytics || (analytics.total_courses_completed === 0 && (!skills || skills.length === 0))) {
    return <ProfessionalEmptyState />;
  }

  return (
    <div className="space-y-10 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-slate-500 font-medium text-sm border border-slate-200 rounded-full px-3 py-1 w-fit bg-white">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Professional Development</span>
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Analytics Dashboard</h1>
          <p className="text-slate-500 text-lg max-w-2xl">Track your skill progression, celebrate certifications, and plan your professional growth trajectory.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/courses">
            <Button className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-6 h-auto shadow-xl transition-all hover:-translate-y-0.5 active:translate-y-0">
              <BookOpen className="w-5 h-5 mr-3" />
              Course Catalog
            </Button>
          </Link>
        </div>
      </div>

      {/* Section 1: Professional Summary */}
      <ProfessionalSummary analytics={analytics} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content (2/3) */}
        <div className="lg:col-span-2 space-y-10">
          {/* Section 2: Skill Progress */}
          <section id="skill-progress">
            <header className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Skill Progress</h2>
                <p className="text-slate-500 text-sm">Key proficiencies extracted from your course history.</p>
              </div>
              <Badge variant="outline" className="text-slate-500 font-semibold border-slate-200">
                FR75 Compliant
              </Badge>
            </header>
            <SkillGrid skills={skills || []} isLoading={skillsLoading} />
          </section>

          {/* Section 3: Certificate Showcase */}
          <section id="certificates">
            <header className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Certificate Showcase</h2>
              <p className="text-slate-500 text-sm">Share your professional credentials with your network.</p>
            </header>
            <CertificateGrid certificates={certificates || []} isLoading={certificatesLoading} />
          </section>
        </div>

        {/* Sidebar (1/3) */}
        <div className="space-y-10">
          {/* Section 4: Learning Trajectory */}
          <section id="trajectory">
            <header className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">Learning Trajectory</h2>
              <p className="text-slate-500 text-sm">Milestones and journey history.</p>
            </header>
            <Timeline trajectory={trajectory || []} isLoading={trajectoryLoading} />
          </section>

          {/* Section 5: Recommended Next Steps */}
          <section id="recommendations">
            <header className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">Next Steps</h2>
              <p className="text-slate-500 text-sm">AI-driven career development path.</p>
            </header>
            <Recommendations 
              recommendations={recommendations || []} 
              isLoading={recommendationsLoading} 
              stage={analytics.current_dreyfus_stage}
            />
          </section>
        </div>
      </div>
    </div>
  );
}

// --- Sub-components ---

function ProfessionalSummary({ analytics }: { analytics: any }) {
  return (
    <div>
      <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Professional Overview</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          label="Courses Completed" 
          value={analytics.total_courses_completed} 
          icon={<BookOpen className="w-5 h-5" />}
          color="blue"
        />
        <MetricCard 
          label="Certificates Earned" 
          value={analytics.total_certificates_earned} 
          icon={<Award className="w-5 h-5" />}
          color="indigo"
        />
        <MetricCard 
          label="Dreyfus Stage" 
          value={analytics.current_dreyfus_stage} 
          icon={<Milestone className="w-5 h-5" />}
          color="slate"
          isBadge
        />
        <MetricCard 
          label="Learning Hours" 
          value={analytics.total_learning_hours} 
          icon={<Clock className="w-5 h-5" />}
          color="emerald"
        />
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon, color, isBadge }: { label: string, value: any, icon: React.ReactNode, color: string, isBadge?: boolean }) {
  const colorMap: Record<string, string> = {
    blue: 'text-blue-600 bg-blue-50 border-blue-100',
    indigo: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    slate: 'text-slate-600 bg-slate-50 border-slate-100',
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
  };

  return (
    <Card className="border-none shadow-sm bg-white overflow-hidden group hover:shadow-md transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
            {isBadge ? (
              <div className="flex items-center gap-2 mt-3">
                <Badge className="bg-slate-900 text-white font-bold py-1 px-3 rounded-md text-sm">
                  {value}
                </Badge>
              </div>
            ) : (
              <p className="text-4xl font-black text-slate-900">{value}</p>
            )}
          </div>
          <div className={`p-3 rounded-xl border ${colorMap[color] || colorMap.slate} transition-transform group-hover:scale-110 duration-500`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SkillGrid({ skills, isLoading }: { skills: any[], isLoading: boolean }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map(i => (
          <Card key={i} className="animate-pulse bg-slate-50 border-none h-32" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {skills.length > 0 ? (
        skills.map((skill, idx) => (
          <Card key={idx} className="border-none shadow-sm bg-white overflow-hidden hover:ring-1 hover:ring-slate-200 transition-all">
            <CardContent className="p-5 space-y-4">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-800 tracking-tight">{skill.skill_name}</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{skill.skill_category}</p>
                </div>
                <Badge variant="secondary" className="bg-slate-100 text-slate-600 font-bold text-[10px] uppercase tracking-wider">
                  {skill.proficiency_level}
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-500">Proficiency</span>
                  <span className="text-slate-900">{skill.percentage_complete}%</span>
                </div>
                <Progress value={skill.percentage_complete} className="h-1.5 bg-slate-100" />
              </div>
            </CardContent>
          </Card>
        ))
      ) : (
        <p className="text-slate-400 italic py-4">No skills identified yet. Complete course modules to see your progress.</p>
      )}
    </div>
  );
}

function CertificateGrid({ certificates, isLoading }: { certificates: any[], isLoading: boolean }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map(i => (
          <Card key={i} className="animate-pulse bg-slate-50 border-none h-48" />
        ))}
      </div>
    );
  }

  const handleShare = (cert: any) => {
    const postText = `I'm proud to have completed ${cert.course_title} with AI Made For All! 🎓 #ProfessionalDevelopment #AI`;
    const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.origin)}&text=${encodeURIComponent(postText)}`;
    window.open(shareUrl, '_blank', 'width=600,height=600');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {certificates.length > 0 ? (
          certificates.slice(0, 4).map((cert, idx) => (
            <Card key={idx} className="border-none shadow-sm bg-white overflow-hidden group">
              <CardContent className="p-0">
                <div className="bg-slate-50 p-6 flex items-center justify-center border-b border-slate-100">
                  <div className="relative">
                    <div className="absolute -inset-1 bg-slate-200 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                    <div className="relative w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-200">
                      <Award className="w-8 h-8 text-amber-500" />
                    </div>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-800 leading-tight">{cert.course_title}</h3>
                    <p className="text-xs text-slate-500">Issued: {new Date(cert.earned_date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button 
                      variant="outline" 
                      className="text-xs font-bold border-slate-200 text-slate-600 hover:bg-slate-50 h-9"
                      asChild
                    >
                      <a href={cert.certificate_url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-3.5 h-3.5 mr-2" />
                        View
                      </a>
                    </Button>
                    <Button 
                      className="text-xs font-bold bg-[#0077b5] hover:bg-[#00669c] text-white border-none h-9"
                      onClick={() => handleShare(cert)}
                    >
                      <Share2 className="w-3.5 h-3.5 mr-2" />
                      Share
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="col-span-full border-dashed border-2 border-slate-200 bg-slate-50/50 p-12 text-center">
            <p className="text-slate-400 font-medium">Professional certificates will appear here once earned.</p>
          </Card>
        )}
      </div>
      {certificates.length > 4 && (
        <Button variant="ghost" className="w-full text-slate-500 font-bold hover:text-slate-800 hover:bg-slate-100 py-6">
          View All {certificates.length} Certificates
          <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      )}
    </div>
  );
}

function Timeline({ trajectory, isLoading }: { trajectory: any[], isLoading: boolean }) {
  if (isLoading) {
    return <div className="space-y-4 py-4">{[1, 2, 3].map(i => <div key={i} className="h-16 bg-slate-50 animate-pulse rounded-lg" />)}</div>;
  }

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'course_completion': return <BookOpen className="w-3.5 h-3.5" />;
      case 'certificate_earned': return <Award className="w-3.5 h-3.5" />;
      case 'stage_advancement': return <TrendingUp className="w-3.5 h-3.5" />;
      default: return <Milestone className="w-3.5 h-3.5" />;
    }
  };

  return (
    <Card className="border-none shadow-sm bg-white">
      <CardContent className="p-6">
        <div className="relative space-y-8 before:absolute before:inset-0 before:ml-4 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-slate-200 before:via-slate-200 before:to-transparent">
          {trajectory.length > 0 ? (
            trajectory.map((event, idx) => (
              <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                <div className="flex items-center justify-center w-8 h-8 rounded-full border border-white bg-slate-100 group-hover:bg-slate-900 group-hover:text-white text-slate-500 shadow transition-all duration-300 z-10">
                  {getEventIcon(event.event_type)}
                </div>
                <div className="w-[calc(100%-2.5rem)] ml-4 p-4 rounded-xl border border-slate-100 bg-slate-50/30 group-hover:bg-white group-hover:shadow-md transition-all duration-300">
                  <div className="flex items-center justify-between mb-1">
                    <time className="font-bold text-[10px] text-slate-400 uppercase tracking-widest">{new Date(event.event_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</time>
                  </div>
                  <div className="text-sm font-bold text-slate-800">{event.description}</div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-slate-400 text-xs text-center py-4 italic">No timeline events recorded yet.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function Recommendations({ recommendations, isLoading, stage }: { recommendations: any[], isLoading: boolean, stage: string }) {
  if (isLoading) {
    return <div className="space-y-4 py-4">{[1, 2].map(i => <div key={i} className="h-24 bg-slate-50 animate-pulse rounded-lg" />)}</div>;
  }

  return (
    <Card className="border-none shadow-sm bg-slate-900 text-white overflow-hidden">
      <CardHeader className="bg-slate-800/50 pb-4">
        <CardDescription className="text-slate-400 text-xs font-bold uppercase tracking-widest leading-relaxed">
          Based on your {stage} stage and completed courses:
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {recommendations.length > 0 ? (
          recommendations.map((rec, idx) => (
            <div key={idx} className="space-y-3 group">
              <div className="space-y-1">
                <h4 className="font-bold text-slate-100 group-hover:text-blue-400 transition-colors">{rec.course_title}</h4>
                <p className="text-xs text-slate-400 line-clamp-2">{rec.course_description}</p>
              </div>
              <Button asChild className="w-full bg-white text-slate-900 hover:bg-slate-200 font-bold h-9 text-xs">
                <Link href={`/courses/${rec.course_slug || '#'}`}>
                  Enroll Now
                  <ChevronRight className="w-3.5 h-3.5 ml-2" />
                </Link>
              </Button>
              {idx < recommendations.length - 1 && <div className="border-b border-slate-800 pt-3" />}
            </div>
          ))
        ) : (
          <p className="text-slate-500 text-xs italic text-center">No recommendations available.</p>
        )}
      </CardContent>
    </Card>
  );
}

function ProfessionalEmptyState() {
  return (
    <div className="max-w-4xl mx-auto py-20 px-4 text-center space-y-10 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/30">
      <div className="space-y-4">
        <div className="w-20 h-20 bg-white rounded-3xl shadow-xl border border-slate-100 flex items-center justify-center mx-auto mb-6 transform -rotate-6">
          <TrendingUp className="w-10 h-10 text-slate-900" />
        </div>
        <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">Professional Growth Tracker</h2>
        <p className="text-slate-500 text-lg max-w-lg mx-auto leading-relaxed">
          Welcome to your professional development center. Start your journey by enrolling in AI courses to see your skill tree and achievements here.
        </p>
      </div>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Button asChild size="lg" className="bg-slate-900 text-white hover:bg-slate-800 px-8 py-7 h-auto text-lg rounded-2xl shadow-xl shadow-slate-200 transition-all hover:-translate-y-1">
          <Link href="/courses">
            <BookOpen className="w-6 h-6 mr-3" />
            Browse Course Catalog
          </Link>
        </Button>
      </div>
    </div>
  );
}
