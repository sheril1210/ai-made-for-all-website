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
import { Award, TrendingUp, BookOpen, Calendar, ArrowUpDown } from 'lucide-react';
import { formatDreyfusStage } from '@/lib/dreyfus';
import { TimelineView } from './history/timeline-view';
import { HistoryEvent, LearningStats } from '@/lib/db/history';

export function LearningHistoryTimeline() {
  const [events, setEvents] = useState<HistoryEvent[]>([]);
  const [statistics, setStatistics] = useState<LearningStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch learning history
        const historyRes = await fetch(`/api/learning/history?dateRange=all`);
        if (!historyRes.ok) throw new Error('Failed to fetch learning history');
        const historyData = await historyRes.json();
        setEvents(historyData);

        // Fetch statistics
        const statsRes = await fetch(`/api/learning/stats`);
        if (!statsRes.ok) throw new Error('Failed to fetch statistics');
        const statsData = await statsRes.json();
        setStatistics(statsData);

        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load learning history. Please try again.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const sortedEvents = [...events].sort((a, b) => {
    const dateA = new Date(a.timestamp).getTime();
    const dateB = new Date(b.timestamp).getTime();

    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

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
        <Button
          className="mt-4"
          variant="outline"
          onClick={() => window.location.reload()}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Statistics Summary */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-50 rounded-lg">
                <BookOpen className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-sm font-medium text-slate-500">Courses</p>
            </div>
            <p className="text-3xl font-black text-slate-900">
              {statistics.total_courses_completed}
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-purple-50 rounded-lg">
                <Award className="w-5 h-5 text-purple-600" />
              </div>
              <p className="text-sm font-medium text-slate-500">Certificates</p>
            </div>
            <p className="text-3xl font-black text-slate-900">
              {statistics.total_certificates_earned}
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-green-50 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-sm font-medium text-slate-500">Hours</p>
            </div>
            <p className="text-3xl font-black text-slate-900">
              {Math.round((statistics.total_time_seconds || 0) / 3600)}
            </p>
          </div>

          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-lg shadow-indigo-200">
            <div className="flex items-center gap-2 mb-2 opacity-90">
              <Award className="w-5 h-5" />
              <p className="text-sm font-medium">Current Stage</p>
            </div>
            <p className="text-2xl font-black capitalize mb-1">
              {formatDreyfusStage(statistics.current_dreyfus_stage)}
            </p>
            {statistics.last_learning_date && (
              <p className="text-xs opacity-75">
                Last active: {new Date(statistics.last_learning_date).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Learning History</h2>
          <p className="text-slate-500">Your journey through AI mastery</p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortOrder(prev => prev === 'newest' ? 'oldest' : 'newest')}
            className="gap-2"
          >
            <ArrowUpDown className="w-4 h-4" />
            {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
          </Button>
        </div>
      </div>

      {/* Timeline */}
      <TimelineView events={sortedEvents} />

      {/* Empty State Action */}
      {sortedEvents.length === 0 && (
        <div className="flex justify-center mt-6">
          <Link href="/courses">
            <Button size="lg" className="gap-2">
              <BookOpen className="w-4 h-4" />
              Browse Courses
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

export default LearningHistoryTimeline;
