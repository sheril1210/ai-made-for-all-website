'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/auth';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Download,
  FileText,
  Loader2,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

type ReportType =
  | 'learning_outcomes'
  | 'course_completion'
  | 'assessment_performance'
  | 'dreyfus_progression'
  | 'certificate_issuance'
  | 'user_engagement';

interface GeneratedReport {
  id: string;
  name: string;
  type: ReportType;
  generatedAt: string;
  fileSize: number;
  downloadUrl: string;
}

export function ReportGenerator() {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isTeacher, setIsTeacher] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState<ReportType>('learning_outcomes');
  const [startDate, setStartDate] = useState(getDateNDaysAgo(30));
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [selectedDreyfusStages, setSelectedDreyfusStages] = useState<string[]>([]);
  const [selectedAgeGroups, setSelectedAgeGroups] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<'idle' | 'generating' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [filterOptions, setFilterOptions] = useState<{
    courses: { id: string; title: string }[];
    dreyfusStages: string[];
    ageGroups: string[];
  }>({
    courses: [],
    dreyfusStages: ['Novice', 'Beginner', 'Intermediate', 'Competent', 'Proficient'],
    ageGroups: ['10-13', '14-17', '18-22'],
  });
  const [recentReports, setRecentReports] = useState<GeneratedReport[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('recent_reports');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  React.useEffect(() => {
    const fetchFilters = async () => {
      try {
        const response = await fetch('/api/reports/generate');
        if (response.ok) {
          const data = await response.json();
          setFilterOptions({
            courses: data.courses || [],
            dreyfusStages: data.dreyfusStages || [],
            ageGroups: data.ageGroups || [],
          });
        }
      } catch (error) {
        console.error('Error fetching filter options:', error);
      }
    };

    const checkRole = async () => {
      if (user) {
        // Simple check for now, can be improved with a dedicated role hook
        const roles = (user as any).roles || [];
        setIsAdmin(roles.includes('admin') || user.email === 'sherilaimadeforall@gmail.com');
        setIsTeacher(roles.includes('teacher'));
      }
    };

    fetchFilters();
    checkRole();
  }, [user]);

  React.useEffect(() => {
    localStorage.setItem('recent_reports', JSON.stringify(recentReports));
  }, [recentReports]);

  const reportTypes: { id: ReportType; name: string; description: string }[] = [
    { id: 'learning_outcomes', name: 'Learning Outcomes Summary', description: 'Overall learning outcomes and success metrics' },
    { id: 'course_completion', name: 'Course Completion Report', description: 'Course enrollments and completion rates' },
    { id: 'assessment_performance', name: 'Assessment Performance Report', description: 'Assessment scores and pass rates' },
    { id: 'dreyfus_progression', name: 'Dreyfus Progression Report', description: 'Skill level advancement metrics' },
    { id: 'certificate_issuance', name: 'Certificate Issuance Report', description: 'Certificate distribution analysis' },
    { id: 'user_engagement', name: 'User Engagement Report', description: 'Platform engagement metrics' },
  ];

  const ageGroups = ['10-13', '14-17', '18-22'];

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    setGenerationStatus('generating');

    try {
      const response = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportType: selectedReportType,
          startDate,
          endDate,
          courseIds: selectedCourses,
          dreyfusStages: selectedDreyfusStages,
          ageGroups: selectedAgeGroups,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to generate report');
      }

      const data = await response.json();

      // Add to recent reports
      setRecentReports(prev => [
        {
          id: data.id,
          name: `${reportTypes.find(t => t.id === selectedReportType)?.name || 'Report'} - ${new Date().toLocaleDateString()}`,
          type: selectedReportType,
          generatedAt: new Date().toISOString(),
          fileSize: data.fileSize,
          downloadUrl: data.downloadUrl,
        },
        ...prev.slice(0, 4),
      ]);

      setGenerationStatus('success');

      // Reset after 3 seconds
      setTimeout(() => setGenerationStatus('idle'), 3000);
    } catch (error) {
      console.error('Report generation error:', error);
      setErrorMessage(error instanceof Error ? error.message : 'An unexpected error occurred');
      setGenerationStatus('error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadReport = (report: GeneratedReport) => {
    // Create a temporary link and trigger download
    const link = document.createElement('a');
    link.href = report.downloadUrl;
    link.download = `${report.name}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">Learning Outcomes & Success Reports</h1>
        <p className="text-slate-600">Generate comprehensive reports on learning outcomes and success metrics</p>
      </div>

      {/* Report Generator */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-6">Generate Report</h2>

        <div className="space-y-6">
          {/* Report Type Selection */}
          <div>
            <label className="text-sm font-medium text-slate-900 block mb-3">
              Report Type
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {reportTypes.map(type => (
                <div
                  key={type.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedReportType === type.id
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                    }`}
                  onClick={() => setSelectedReportType(type.id)}
                >
                  <p className="font-medium text-slate-900">{type.name}</p>
                  <p className="text-sm text-slate-600 mt-1">{type.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-slate-900 block mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-900 block mb-2">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              />
            </div>
          </div>

          {/* Course Selection (Multi-select) */}
          <div>
            <label className="text-sm font-medium text-slate-900 block mb-3">
              Courses (Optional)
            </label>
            <div className="flex flex-wrap gap-2">
              {filterOptions.courses.map(course => (
                <button
                  key={course.id}
                  onClick={() => {
                    setSelectedCourses(prev =>
                      prev.includes(course.id)
                        ? prev.filter(id => id !== course.id)
                        : [...prev, course.id]
                    );
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${selectedCourses.includes(course.id)
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                >
                  {course.title}
                </button>
              ))}
              {filterOptions.courses.length === 0 && (
                <p className="text-sm text-slate-400 italic">Loading courses...</p>
              )}
            </div>
          </div>

          {/* Dreyfus Stages (Multi-select) */}
          <div>
            <label className="text-sm font-medium text-slate-900 block mb-3">
              Dreyfus Stages (Optional)
            </label>
            <div className="flex flex-wrap gap-2">
              {filterOptions.dreyfusStages.map(stage => (
                <button
                  key={stage}
                  onClick={() => {
                    setSelectedDreyfusStages(prev =>
                      prev.includes(stage)
                        ? prev.filter(s => s !== stage)
                        : [...prev, stage]
                    );
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${selectedDreyfusStages.includes(stage)
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                >
                  {stage}
                </button>
              ))}
            </div>
          </div>

          {/* Age Groups (Multi-select) */}
          <div>
            <label className="text-sm font-medium text-slate-900 block mb-3">
              Age Groups (Optional)
            </label>
            <div className="flex flex-wrap gap-2">
              {filterOptions.ageGroups.map(group => (
                <button
                  key={group}
                  onClick={() => {
                    setSelectedAgeGroups(prev =>
                      prev.includes(group)
                        ? prev.filter(g => g !== group)
                        : [...prev, group]
                    );
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${selectedAgeGroups.includes(group)
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                    }`}
                >
                  {group}
                </button>
              ))}
            </div>
          </div>

          {/* Status Messages */}
          {generationStatus === 'generating' && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <p className="text-blue-900">Generating report... This may take a minute.</p>
            </div>
          )}

          {generationStatus === 'success' && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-green-900">Report ready for download</p>
            </div>
          )}

          {generationStatus === 'error' && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-red-900">{errorMessage || 'Failed to generate report. Please try again.'}</p>
            </div>
          )}

          {/* Generate Button */}
          <Button
            onClick={handleGenerateReport}
            disabled={isGenerating}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Generate Report
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Recent Reports */}
      {recentReports.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Recent Reports</h2>
          <div className="space-y-3">
            {recentReports.map(report => (
              <div
                key={report.id}
                className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                <div className="flex items-center gap-3 flex-1">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-slate-900">{report.name}</p>
                    <p className="text-sm text-slate-600">
                      {new Date(report.generatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => handleDownloadReport(report)}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function getDateNDaysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
}
