/**
 * Learning History Timeline Component
 * Story 6.9: Dreyfus Progression History & Timeline
 *
 * Displays chronological learning history with Dreyfus stage milestones
 */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Award, TrendingUp, BookOpen } from 'lucide-react';
import { formatDreyfusStage, DREYFUS_STAGES } from '@/lib/dreyfus';

interface LearningHistoryProps {
  userId: string;
}

interface Certificate {
  id: string;
  certificate_number: string;
  course_title: string;
  completion_date: string;
  issued_date: string;
  dreyfus_stage: string;
}

interface Statistics {
  totalCoursesCompleted: number;
  totalAssessmentsPassed: number;
  totalLearningHours: number;
  currentDreyfusStage: string;
  lastProgressionDate: string | null;
  totalCertificatesEarned: number;
}

export function LearningHistoryTimeline({ userId }: LearningHistoryProps) {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLearningHistory = async () => {
      try {
        // Fetch learning history
        const historyRes = await fetch(`/api/users/${userId}/learning-history`);
        if (!historyRes.ok) throw new Error('Failed to fetch learning history');
        const historyData = await historyRes.json();
        setCertificates(historyData.certificates || []);

        // Fetch statistics
        const statsRes = await fetch(`/api/users/${userId}/learning-statistics`);
        if (!statsRes.ok) throw new Error('Failed to fetch statistics');
        const statsData = await statsRes.json();
        setStatistics(statsData);

        setLoading(false);
      } catch (err) {
        console.error('Error fetching learning history:', err);
        setError('Failed to load learning history. Please try again.');
        setLoading(false);
      }
    };

    fetchLearningHistory();
  }, [userId]);

  const sortedCertificates = [...certificates].sort((a, b) => {
    const dateA = new Date(a.completion_date).getTime();
    const dateB = new Date(b.completion_date).getTime();

    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  const groupedByCourse = sortedCertificates.reduce(
    (acc, cert) => {
      if (!acc[cert.dreyfus_stage]) {
        acc[cert.dreyfus_stage] = [];
      }
      acc[cert.dreyfus_stage].push(cert);
      return acc;
    },
    {} as Record<string, Certificate[]>
  );

  const stageOrder = ['beginner', 'intermediate', 'competent', 'proficient', 'expert'];
  const orderedStages = stageOrder.filter((stage) => groupedByCourse[stage]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-800">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Statistics Summary */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-6 shadow">
            <div className="flex items-center gap-3 mb-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <p className="text-sm text-gray-600">Courses Completed</p>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {statistics.totalCoursesCompleted}
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <div className="flex items-center gap-3 mb-2">
              <Award className="w-5 h-5 text-amber-600" />
              <p className="text-sm text-gray-600">Certificates Earned</p>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {statistics.totalCertificatesEarned}
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <p className="text-sm text-gray-600">Learning Hours</p>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {statistics.totalLearningHours}
            </p>
          </div>
        </div>
      )}

      {/* Current Stage and Progress */}
      {statistics && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-200">
          <p className="text-sm text-gray-600 mb-2">Current Dreyfus Stage</p>
          <p className="text-2xl font-bold text-gray-900 mb-2">
            {formatDreyfusStage(statistics.currentDreyfusStage)}
          </p>
          {statistics.lastProgressionDate && (
            <p className="text-sm text-gray-600">
              Last advancement:{' '}
              {new Date(statistics.lastProgressionDate).toLocaleDateString()}
            </p>
          )}
        </div>
      )}

      {/* Sort Controls */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Learning History</h2>
        <div className="flex gap-2">
          <Button
            variant={sortOrder === 'newest' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSortOrder('newest')}
          >
            Newest First
          </Button>
          <Button
            variant={sortOrder === 'oldest' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSortOrder('oldest')}
          >
            Oldest First
          </Button>
        </div>
      </div>

      {/* Empty State */}
      {sortedCertificates.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-600 mb-4">
            Your learning journey starts here! Enroll in your first course to begin.
          </p>
          <Link href="/courses">
            <Button>Browse Courses</Button>
          </Link>
        </div>
      ) : (
        /* Timeline */
        <div className="space-y-12">
          {orderedStages.map((stage) => (
            <div key={stage}>
              {/* Stage Milestone */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100">
                  <span className="text-lg">{DREYFUS_STAGES[stage].emoji}</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {DREYFUS_STAGES[stage].name} Stage
                  </h3>
                  <p className="text-sm text-gray-600">
                    {DREYFUS_STAGES[stage].description}
                  </p>
                </div>
              </div>

              {/* Certificates for this stage */}
              <div className="space-y-3 ml-6 border-l-2 border-blue-200 pl-6">
                {groupedByCourse[stage]?.map((cert, idx) => (
                  <div
                    key={cert.id}
                    className="relative pb-6"
                  >
                    {/* Timeline dot */}
                    <div className="absolute left-0 top-2 w-4 h-4 bg-blue-600 rounded-full -ml-8 border-4 border-white"></div>

                    {/* Certificate card */}
                    <div className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-1">
                            {cert.course_title}
                          </h4>
                          <p className="text-sm text-gray-600 mb-2">
                            Completed:{' '}
                            {new Date(cert.completion_date).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-gray-500 font-mono">
                            {cert.certificate_number}
                          </p>
                        </div>
                        <Link href={`/my-learning/certificates/${cert.id}`}>
                          <Button size="sm" variant="outline">
                            View Certificate
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default LearningHistoryTimeline;
