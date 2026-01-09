'use client';

// Prevent static generation - requires admin authentication
export const dynamic = 'force-dynamic';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { courseMetadataSchema } from '@/lib/validations/course';
import { createClient } from '@/lib/supabase/client';
import { AlertCircle, Info, Trash2, Search, ArrowRight, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { AccessibleModal, AccessibleAlert } from '@/components/ui/AccessibleModal';

/**
 * Story 3.3: Course Metadata & Configuration
 * Admin interface for configuring course metadata (Dreyfus stage, age groups, regions, prerequisites)
 */

const AGE_GROUPS = [
  { value: '10-13', label: '10-13 years (Middle School)' },
  { value: '14-17', label: '14-17 years (High School)' },
  { value: '18-22', label: '18-22 years (College / Young Professional)' },
] as const;

const REGIONS = [
  { value: 'UAE', label: 'UAE (United Arab Emirates)' },
  { value: 'India', label: 'India' },
  { value: 'Global', label: 'Global (All Regions)' },
] as const;

const DREYFUS_STAGES = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'competent', label: 'Competent' },
  { value: 'proficient', label: 'Proficient' },
  { value: 'expert', label: 'Expert' },
] as const;

interface Course {
  id: string;
  title: string;
  slug: string;
  status: string;
  dreyfus_stage: string;
}

export default function CourseMetadataPage() {
  const router = useRouter();
  const params = useParams();
  const courseId = params.courseId as string;
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [course, setCourse] = useState<Course | null>(null);

  const [dreyfusStage, setDreyfusStage] = useState<string>('beginner');
  const [selectedAgeGroups, setSelectedAgeGroups] = useState<string[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [selectedPrerequisites, setSelectedPrerequisites] = useState<string[]>([]);
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Circular Dependency State
  const [circularDepModalOpen, setCircularDepModalOpen] = useState(false);
  const [circularDepPath, setCircularDepPath] = useState<string[]>([]);
  const [pendingPrereqId, setPendingPrereqId] = useState<string | null>(null);

  useEffect(() => {
    loadCourseData();
    loadAvailableCourses();
  }, [courseId]);

  async function loadCourseData() {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .is('deleted_at', null)
        .single();

      if (error) throw error;

      setCourse(data);
      setDreyfusStage(data.dreyfus_stage || 'beginner');
      setSelectedAgeGroups(data.age_group || []);
      setSelectedRegions(data.region || []);

      // Load prerequisites
      const { data: prereqData, error: prereqError } = await supabase
        .from('course_prerequisites')
        .select('prerequisite_course_id')
        .eq('course_id', courseId);

      if (!prereqError && prereqData) {
        setSelectedPrerequisites(prereqData.map((p: { prerequisite_course_id: string }) => p.prerequisite_course_id));
      }
    } catch (error) {
      console.error('Error loading course:', error);
      setErrors(['Failed to load course data']);
    } finally {
      setLoading(false);
    }
  }

  async function loadAvailableCourses() {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('id, title, slug, status, dreyfus_stage')
        .eq('status', 'published')
        .is('deleted_at', null)
        .neq('id', courseId)
        .order('title');

      if (error) throw error;
      setAvailableCourses(data || []);
    } catch (error) {
      console.error('Error loading courses:', error);
    }
  }

  const filteredAvailableCourses = useMemo(() => {
    return availableCourses.filter(c =>
      !selectedPrerequisites.includes(c.id) &&
      (c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.slug.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [availableCourses, selectedPrerequisites, searchQuery]);

  function toggleAgeGroup(value: string) {
    setSelectedAgeGroups((prev) =>
      prev.includes(value) ? prev.filter((g) => g !== value) : [...prev, value]
    );
  }

  function toggleRegion(value: string) {
    setSelectedRegions((prev) =>
      prev.includes(value) ? prev.filter((r) => r !== value) : [...prev, value]
    );
  }

  async function checkCircularDependency(targetCourseId: string, currentCourseId: string, visited: string[] = []): Promise<string[] | null> {
    if (visited.includes(currentCourseId)) return null;

    // Get prerequisites of currentCourseId
    const { data: prereqs, error } = await supabase
      .from('course_prerequisites')
      .select('prerequisite_course_id')
      .eq('course_id', currentCourseId);

    if (error || !prereqs) return null;

    const prereqIds = prereqs.map((p: { prerequisite_course_id: string }) => p.prerequisite_course_id);

    if (prereqIds.includes(targetCourseId)) {
      return [...visited, currentCourseId, targetCourseId];
    }

    for (const pId of prereqIds) {
      const path = await checkCircularDependency(targetCourseId, pId, [...visited, currentCourseId]);
      if (path) return path;
    }

    return null;
  }

  async function handleAddPrerequisite(prerequisiteId: string) {
    setLoading(true);
    // Logic: If we add Course B as prereq for Course A, we must ensure Course A is NOT 
    // already a prerequisite for Course B (directly or indirectly).
    const path = await checkCircularDependency(courseId, prerequisiteId);
    setLoading(false);

    if (path) {
      setCircularDepPath(path);
      setPendingPrereqId(prerequisiteId);
      setCircularDepModalOpen(true);
      return;
    }

    setSelectedPrerequisites(prev => [...prev, prerequisiteId]);
    setSearchQuery('');
  }

  function handleRemovePrerequisite(prerequisiteId: string) {
    setSelectedPrerequisites(prev => prev.filter(id => id !== prerequisiteId));
  }

  async function handleSave() {
    setErrors([]);

    // Validate
    const result = courseMetadataSchema.safeParse({
      dreyfus_stage: dreyfusStage,
      age_group: selectedAgeGroups,
      region: selectedRegions,
      prerequisites: selectedPrerequisites,
    });

    if (!result.success) {
      setErrors(result.error.errors.map((e) => e.message));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('courses')
        .update({
          dreyfus_stage: dreyfusStage,
          age_group: selectedAgeGroups,
          region: selectedRegions,
          updated_at: new Date().toISOString(),
        })
        .eq('id', courseId);

      if (error) throw error;

      // Update prerequisites
      // Delete existing
      await supabase
        .from('course_prerequisites')
        .delete()
        .eq('course_id', courseId);

      // Insert new
      if (selectedPrerequisites.length > 0) {
        const prereqs = selectedPrerequisites.map(pId => ({
          course_id: courseId,
          prerequisite_course_id: pId
        }));
        const { error: pError } = await supabase
          .from('course_prerequisites')
          .insert(prereqs);
        if (pError) throw pError;
      }

      router.push(`/admin/courses`);
    } catch (error) {
      console.error('Error saving metadata:', error);
      setErrors(['Failed to save course metadata']);
    } finally {
      setSaving(false);
    }
  }

  if (loading && !course) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-indigo-600" />
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Loading course data...</p>
      </div>
    );
  }

  if (!course) {
    return <div className="p-8 text-center text-rose-600 font-bold uppercase tracking-widest">Course not found</div>;
  }

  const selectedPrereqDetails = selectedPrerequisites.map(id => availableCourses.find(c => c.id === id)).filter(Boolean) as Course[];

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl">
      {/* Header & Tabs */}
      <div className="mb-8 space-y-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic flex items-center gap-3">
            <span className="text-indigo-600">Admin:</span> Course Builder
          </h1>
          <p className="text-slate-500 font-medium">Course: "{course.title}"</p>
        </div>

        <div className="flex gap-1 border-b border-slate-200 overflow-x-auto">
          <button onClick={() => router.push(`/admin/courses/${courseId}/edit`)} className="px-6 py-3 text-slate-500 font-bold uppercase tracking-widest text-[10px] border-b-2 border-transparent hover:text-indigo-600 hover:border-slate-300 transition-all">Basic Info</button>
          <button className="px-6 py-3 text-indigo-600 font-bold uppercase tracking-widest text-[10px] border-b-2 border-indigo-600">Metadata</button>
          <button onClick={() => router.push(`/admin/courses/${courseId}/modules`)} className="px-6 py-3 text-slate-500 font-bold uppercase tracking-widest text-[10px] border-b-2 border-transparent hover:text-indigo-600 hover:border-slate-300 transition-all">Modules</button>
        </div>
      </div>

      {errors.length > 0 && (
        <div className="mb-8">
          <AccessibleAlert
            type="error"
            message={`Please fix the following errors before saving: ${errors.join(', ')}`}
            onClose={() => setErrors([])}
          />
        </div>
      )}

      <div className="space-y-8">
        <Card className="border-slate-200 shadow-sm overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-6 bg-indigo-600 rounded-full" />
              Course Metadata & Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-10">

            {/* Dreyfus Stage */}
            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                Dreyfus Stage <span className="text-rose-500">*</span>
              </Label>
              <div className="max-w-md">
                <Select value={dreyfusStage} onValueChange={setDreyfusStage}>
                  <SelectTrigger className="h-12 border-2 border-slate-200 focus:ring-indigo-500 rounded-xl font-bold uppercase tracking-widest text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-2 border-slate-200">
                    {DREYFUS_STAGES.map((stage) => (
                      <SelectItem key={stage.value} value={stage.value} className="font-bold uppercase tracking-widest text-[10px]">
                        {stage.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="mt-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                  Options: Beginner, Intermediate, Competent, Proficient, Expert
                </p>
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

            {/* Age Groups */}
            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                Target Age Groups <span className="text-rose-500">*</span> (required, multi-select)
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {AGE_GROUPS.map((group) => (
                  <label
                    key={group.value}
                    className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${selectedAgeGroups.includes(group.value)
                      ? 'border-indigo-600 bg-indigo-50/50 shadow-md shadow-indigo-100'
                      : 'border-slate-100 bg-slate-50/50 hover:bg-slate-100/80 hover:border-slate-200'
                      }`}
                  >
                    <Checkbox
                      checked={selectedAgeGroups.includes(group.value)}
                      onCheckedChange={() => toggleAgeGroup(group.value)}
                      className="mt-0.5"
                    />
                    <div className="space-y-1">
                      <span className="text-xs font-black uppercase tracking-widest block text-slate-900 leading-tight">
                        {group.label}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                <Info size={14} className="text-indigo-400" />
                <span>Select all age groups this course is appropriate for</span>
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

            {/* Regions */}
            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                Target Regions <span className="text-rose-500">*</span> (required, multi-select)
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {REGIONS.map((region) => (
                  <label
                    key={region.value}
                    className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${selectedRegions.includes(region.value)
                      ? 'border-indigo-600 bg-indigo-50/50 shadow-md shadow-indigo-100'
                      : 'border-slate-100 bg-slate-50/50 hover:bg-slate-100/80 hover:border-slate-200'
                      }`}
                  >
                    <Checkbox
                      checked={selectedRegions.includes(region.value)}
                      onCheckedChange={() => toggleRegion(region.value)}
                    />
                    <span className="text-xs font-black uppercase tracking-widest text-slate-900">
                      {region.label}
                    </span>
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                <Info size={14} className="text-indigo-400" />
                <span>Select all regions where this course will be available</span>
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

            {/* Prerequisites */}
            <div className="space-y-6">
              <div className="space-y-1">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                  Prerequisites (optional)
                </Label>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                  Students must complete these courses before enrolling
                </p>
              </div>

              <div className="relative max-w-md">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <Search size={16} className="text-slate-400" />
                </div>
                <Input
                  placeholder="Search or select courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-12 pl-12 border-2 border-slate-200 focus:ring-indigo-500 rounded-xl font-bold uppercase tracking-widest text-xs"
                />

                {searchQuery && filteredAvailableCourses.length > 0 && (
                  <div className="absolute z-10 w-full mt-2 bg-white border-2 border-slate-200 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="max-h-60 overflow-y-auto">
                      {filteredAvailableCourses.map(c => (
                        <button
                          key={c.id}
                          onClick={() => handleAddPrerequisite(c.id)}
                          className="w-full text-left px-4 py-3 hover:bg-indigo-50 transition-colors flex flex-col gap-0.5 border-b border-slate-100 last:border-0"
                        >
                          <span className="text-xs font-black uppercase tracking-widest text-slate-900">{c.title}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                            {c.dreyfus_stage} • {c.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {selectedPrereqDetails.length > 0 && (
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-900">
                    Selected Prerequisites:
                  </p>
                  <div className="space-y-3">
                    {selectedPrereqDetails.map((prereq, index) => (
                      <div key={prereq.id} className="flex items-center justify-between p-4 rounded-2xl border-2 border-slate-100 bg-white shadow-sm">
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-xs">
                            {index + 1}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs font-black uppercase tracking-widest text-slate-900">{prereq.title}</span>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                              Status: <span className="text-indigo-600">{prereq.status}</span> • Dreyfus: <span className="text-indigo-600">{prereq.dreyfus_stage}</span>
                            </span>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemovePrerequisite(prereq.id)}
                          className="h-10 border-slate-200 text-rose-600 hover:bg-rose-50 hover:border-rose-200 font-black uppercase tracking-widest text-[10px] rounded-xl px-4"
                        >
                          <Trash2 size={14} className="mr-2" />
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                  <Info size={14} className="text-indigo-400" />
                  <span>Circular dependencies are automatically prevented</span>
                </div>
              </div>
            </div>

          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="h-14 bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-3 transition-all border-b-4 border-slate-700 active:border-b-0 active:translate-y-1 min-w-[200px]"
          >
            {saving ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push(`/admin/courses`)}
            className="h-14 border-2 border-slate-200 hover:border-indigo-600 hover:text-indigo-600 bg-white text-slate-900 font-black uppercase tracking-widest rounded-2xl px-10 transition-all"
          >
            Cancel
          </Button>
        </div>
      </div>

      {/* Circular Dependency Modal */}
      <AccessibleModal
        isOpen={circularDepModalOpen}
        onClose={() => setCircularDepModalOpen(false)}
        title="Circular Dependency Detected"
        className="max-w-md"
      >
        <div className="space-y-6 py-2">
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-700">
            <AlertCircle size={24} className="shrink-0" />
            <p className="text-sm font-bold uppercase tracking-tight">
              Cannot add "{availableCourses.find(c => c.id === pendingPrereqId)?.title}" as a prerequisite
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col items-center gap-2">
              <div className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-center font-bold text-[10px] uppercase tracking-widest">
                Current Course: {course.title}
              </div>
              <ArrowRight className="text-slate-300 rotate-90" size={16} />

              {circularDepPath.map((item, i) => {
                const c = availableCourses.find(course => course.id === item);
                if (!c && item !== courseId) return null;
                const title = item === courseId ? course.title : c?.title;

                return (
                  <React.Fragment key={item}>
                    <div className={`w-full p-3 rounded-xl border-2 text-center font-bold text-[10px] uppercase tracking-widest ${item === courseId ? 'border-rose-300 bg-rose-50 text-rose-700 shadow-lg shadow-rose-100 animate-pulse' : 'border-slate-200 bg-white text-slate-600'
                      }`}>
                      {title} {item === courseId && '⚠ LOOP DETECTED'}
                    </div>
                    <ArrowRight className="text-slate-300 rotate-90" size={16} />
                  </React.Fragment>
                );
              })}

              <div className="w-full p-3 rounded-xl border-2 border-rose-300 bg-rose-50 text-rose-700 text-center font-black text-[10px] uppercase tracking-widest shadow-lg shadow-rose-100">
                {course.title} (LOOP)
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 font-medium text-center px-4">
            This creates a circular dependency where students could never enroll.
          </p>

          <Button
            onClick={() => setCircularDepModalOpen(false)}
            className="w-full h-12 bg-slate-900 border-b-4 border-slate-700 text-white font-black uppercase tracking-widest rounded-xl"
          >
            OK
          </Button>
        </div>
      </AccessibleModal>
    </div>
  );
}
