'use client';

import React, { useMemo } from 'react';
import { useAuth } from '@/contexts/auth';
import {
  useProfessionalAnalytics,
  useProfessionalSkillProgress,
  useProfessionalCertificates,
  useProfessionalLearningTrajectory,
  useProfessionalRecommendations,
} from '@/hooks/analytics/useProfessionalAnalytics';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Briefcase,
  Award,
  BookOpen,
  Clock,
  TrendingUp,
  Share2,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { MyCoursesList } from '@/components/dashboard/MyCoursesList';
import Link from 'next/link';

export function ProfessionalDashboard() {
  const { user } = useAuth();
  const {
    data: analytics,
    isLoading: analyticsLoading,
    error: analyticsError,
  } = useProfessionalAnalytics(user?.id || '');

  const {
    data: skills,
    isLoading: skillsLoading,
  } = useProfessionalSkillProgress(user?.id || '');

  const {
    data: certificates,
    isLoading: certificatesLoading,
  } = useProfessionalCertificates(user?.id || '');

  const {
    data: trajectory,
    isLoading: trajectoryLoading,
  } = useProfessionalLearningTrajectory(user?.id || '');

  const {
    data: recommendations,
    isLoading: recommendationsLoading,
  } = useProfessionalRecommendations(user?.id || '');

  if (analyticsLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (analyticsError) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-700">Failed to load analytics dashboard</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900">Professional Development Dashboard</h1>
          <p className="text-slate-600">Track your learning journey and professional growth</p>
        </div>
        <Link href="/courses">
          <Button className="bg-indigo-600 hover:bg-indigo-700 font-bold shadow-lg shadow-indigo-100">
            <BookOpen className="w-4 h-4 mr-2" />
            Browse All Courses
          </Button>
        </Link>
      </div>

      {/* Section 1: Professional Summary */}
      <ProfessionalSummary analytics={analytics!} />

      {/* Section 2: Enrolled Courses */}
      <div className="space-y-4">
        <MyCoursesList userId={user?.id || ''} />
      </div>

      {/* Section 3: Skill Progress */}
      <SkillProgressSection skills={skills} isLoading={skillsLoading} />

      {/* Section 3: Certificate Showcase */}
      <CertificateShowcase certificates={certificates} isLoading={certificatesLoading} />

      {/* Section 4: Learning Trajectory */}
      <LearningTrajectorySection trajectory={trajectory} isLoading={trajectoryLoading} />

      {/* Section 5: Recommended Next Steps */}
      <RecommendedCoursesSection
        recommendations={recommendations}
        isLoading={recommendationsLoading}
        currentStage={analytics?.current_dreyfus_stage}
      />
    </div>
  );
}

function ProfessionalSummary({ analytics }: { analytics: any }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600">Courses Completed</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {analytics?.total_courses_completed || 0}
            </p>
          </div>
          <BookOpen className="w-8 h-8 text-blue-500" />
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600">Certificates Earned</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {analytics?.total_certificates_earned || 0}
            </p>
          </div>
          <Award className="w-8 h-8 text-amber-500" />
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600">Dreyfus Stage</p>
            <Badge variant="default" className="mt-3 bg-blue-600">
              <Briefcase className="w-3 h-3 mr-1" />
              {analytics?.current_dreyfus_stage || 'Novice'}
            </Badge>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600">Learning Hours</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {analytics?.total_learning_hours || 0}
            </p>
          </div>
          <Clock className="w-8 h-8 text-green-500" />
        </div>
      </Card>
    </div>
  );
}

function SkillProgressSection({ skills, isLoading }: { skills?: any[]; isLoading: boolean }) {
  if (isLoading && !skills) {
    return (
      <Card className="p-6">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </Card>
    );
  }

  if (!skills || skills.length === 0) {
    return (
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Skill Progress</h2>
        <p className="text-slate-600">Start a course to track your skill development</p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold text-slate-900 mb-6">Skill Progress</h2>
      <div className="space-y-6">
        {skills.slice(0, 6).map((skill, index) => (
          <div key={index} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-900">{skill.skill_name}</span>
              <Badge variant="secondary">{skill.proficiency_level}</Badge>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${skill.percentage_complete}%` }}
              />
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <span>{skill.percentage_complete}% Complete</span>
              <span>{skill.courses_related_count} course(s)</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function CertificateShowcase({ certificates, isLoading }: { certificates?: any[]; isLoading: boolean }) {
  if (isLoading && !certificates) {
    return (
      <Card className="p-6">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </Card>
    );
  }

  if (!certificates || certificates.length === 0) {
    return (
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Certificate Showcase</h2>
        <p className="text-slate-600">Complete courses to earn professional certificates</p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold text-slate-900 mb-6">Certificate Showcase</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {certificates.slice(0, 4).map((cert, index) => (
          <div key={index} className="border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">{cert.course_title}</h3>
              <Award className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-sm text-slate-600">Earned: {new Date(cert.earned_date).toLocaleDateString()}</p>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => shareOnLinkedIn(cert)}
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share on LinkedIn
            </Button>
          </div>
        ))}
      </div>
      {certificates.length > 4 && (
        <Button variant="ghost" className="w-full mt-4">
          View All Certificates ({certificates.length})
        </Button>
      )}
    </Card>
  );
}

function LearningTrajectorySection({ trajectory, isLoading }: { trajectory?: any[]; isLoading: boolean }) {
  if (isLoading && !trajectory) {
    return (
      <Card className="p-6">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </Card>
    );
  }

  if (!trajectory || trajectory.length === 0) {
    return (
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Learning Trajectory</h2>
        <p className="text-slate-600">Your learning journey will appear here</p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold text-slate-900 mb-6">Learning Trajectory</h2>
      <div className="space-y-4">
        {trajectory.slice(0, 5).map((event, index) => (
          <div key={index} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 bg-blue-600 rounded-full mt-2" />
              {index < trajectory.length - 1 && <div className="w-0.5 h-12 bg-slate-200 my-2" />}
            </div>
            <div className="pb-4">
              <p className="font-medium text-slate-900">{event.description}</p>
              <p className="text-sm text-slate-600">{new Date(event.event_date).toLocaleDateString()}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function RecommendedCoursesSection({
  recommendations,
  isLoading,
  currentStage,
}: {
  recommendations?: any[];
  isLoading: boolean;
  currentStage?: string;
}) {
  if (isLoading && !recommendations) {
    return (
      <Card className="p-6">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </Card>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return (
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Recommended Next Steps</h2>
        <p className="text-slate-600">No recommendations available at this time</p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold text-slate-900 mb-2">Recommended Next Steps</h2>
      <p className="text-sm text-slate-600 mb-6">
        Based on your {currentStage} stage and completed courses:
      </p>
      <div className="space-y-4">
        {recommendations.map((rec, index) => (
          <div key={index} className="border border-slate-200 rounded-lg p-4 space-y-3">
            <h3 className="font-semibold text-slate-900">{rec.course_title}</h3>
            <p className="text-sm text-slate-600">{rec.course_description}</p>
            <p className="text-xs text-slate-500 italic">{rec.recommendation_reason}</p>
            <Link href={`/courses/${rec.course_slug}`}>
              <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700">
                Enroll Now
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        ))}
      </div>
    </Card>
  );
}

/**
 * Helper: Share certificate on LinkedIn
 */
function shareOnLinkedIn(certificate: any) {
  const linkedInUrl = `https://www.linkedin.com/feed/?feed_type=news`;
  const postText = `I'm proud to have completed ${certificate.course_title} with AI Made For All! 🎓 #ProfessionalDevelopment #AI`;

  // Open LinkedIn share dialog or redirect
  const encodedText = encodeURIComponent(postText);
  window.open(
    `${linkedInUrl}&s=29`,
    '_blank',
    'width=600,height=400'
  );
}
