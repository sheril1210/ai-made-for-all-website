'use client';

import { useState, useEffect } from 'react';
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
import { courseMetadataSchema, type CourseMetadata } from '@/lib/validations/course';
import { createClient } from '@/lib/supabase/client';
import { AlertCircle, Info } from 'lucide-react';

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
  { value: 'Beginner', label: 'Beginner' },
  { value: 'Intermediate', label: 'Intermediate' },
  { value: 'Competent', label: 'Competent' },
  { value: 'Proficient', label: 'Proficient' },
  { value: 'Expert', label: 'Expert' },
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

  const [dreyfusStage, setDreyfusStage] = useState<string>('Beginner');
  const [selectedAgeGroups, setSelectedAgeGroups] = useState<string[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [selectedPrerequisites, setSelectedPrerequisites] = useState<string[]>([]);
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [circularDependencyError, setCircularDependencyError] = useState<string | null>(null);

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
      setDreyfusStage(data.dreyfus_stage || 'Beginner');
      setSelectedAgeGroups(data.age_groups || []);
      setSelectedRegions(data.regions || []);
      setSelectedPrerequisites(data.prerequisites || []);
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

  async function checkCircularDependency(prerequisiteId: string): Promise<boolean> {
    // Check if adding this prerequisite would create a circular dependency
    const visited = new Set<string>();
    const queue: string[] = [prerequisiteId];

    while (queue.length > 0) {
      const current = queue.shift()!;

      if (current === courseId) {
        return true; // Circular dependency detected
      }

      if (visited.has(current)) continue;
      visited.add(current);

      // Get prerequisites of current course
      const { data, error } = await supabase
        .from('courses')
        .select('prerequisites')
        .eq('id', current)
        .single();

      if (!error && data?.prerequisites) {
        queue.push(...data.prerequisites);
      }
    }

    return false;
  }

  async function handlePrerequisiteChange(prerequisiteId: string) {
    // Check for circular dependency before adding
    if (!selectedPrerequisites.includes(prerequisiteId)) {
      const hasCircularDep = await checkCircularDependency(prerequisiteId);
      if (hasCircularDep) {
        setCircularDependencyError(
          'Cannot add this prerequisite: it would create a circular dependency'
        );
        return;
      }
    }

    setCircularDependencyError(null);
    setSelectedPrerequisites((prev) =>
      prev.includes(prerequisiteId)
        ? prev.filter((p) => p !== prerequisiteId)
        : [...prev, prerequisiteId]
    );
  }

  async function handleSave() {
    setErrors([]);
    setCircularDependencyError(null);

    // Validate
    const result = courseMetadataSchema.safeParse({
      dreyfus_stage: dreyfusStage,
      age_groups: selectedAgeGroups,
      regions: selectedRegions,
      prerequisites: selectedPrerequisites,
    });

    if (!result.success) {
      setErrors(result.error.errors.map((e) => e.message));
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('courses')
        .update({
          dreyfus_stage: dreyfusStage,
          age_groups: selectedAgeGroups,
          regions: selectedRegions,
          prerequisites: selectedPrerequisites,
          updated_at: new Date().toISOString(),
        })
        .eq('id', courseId);

      if (error) throw error;

      router.push(`/admin/courses/${courseId}`);
    } catch (error) {
      console.error('Error saving metadata:', error);
      setErrors(['Failed to save course metadata']);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="p-8">Loading course data...</div>;
  }

  if (!course) {
    return <div className="p-8">Course not found</div>;
  }

  return (
    <div className="container mx-auto p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Course Metadata & Configuration</h1>
        <p className="text-muted-foreground">Course: {course.title}</p>
      </div>

      {errors.length > 0 && (
        <Card className="mb-6 border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Validation Errors
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1">
              {errors.map((error, index) => (
                <li key={index} className="text-destructive">
                  {error}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {circularDependencyError && (
        <Card className="mb-6 border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Circular Dependency Detected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive">{circularDependencyError}</p>
            <p className="text-sm text-muted-foreground mt-2">
              This creates a circular dependency where students could never enroll.
            </p>
          </CardContent>
        </Card>
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Dreyfus Stage</CardTitle>
          <CardDescription>Select the expertise level for this course (required)</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={dreyfusStage} onValueChange={setDreyfusStage}>
            <SelectTrigger className="w-full max-w-md">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DREYFUS_STAGES.map((stage) => (
                <SelectItem key={stage.value} value={stage.value}>
                  {stage.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Target Age Groups</CardTitle>
          <CardDescription>
            Select all age groups this course is appropriate for (required, multi-select)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {AGE_GROUPS.map((group) => (
              <div key={group.value} className="flex items-center space-x-2">
                <Checkbox
                  id={`age-${group.value}`}
                  checked={selectedAgeGroups.includes(group.value)}
                  onCheckedChange={() => toggleAgeGroup(group.value)}
                />
                <Label htmlFor={`age-${group.value}`} className="cursor-pointer">
                  {group.label}
                </Label>
              </div>
            ))}
          </div>
          <div className="flex items-start gap-2 mt-4 text-sm text-muted-foreground">
            <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <p>Select all age groups this course is appropriate for</p>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Target Regions</CardTitle>
          <CardDescription>
            Select all regions where this course will be available (required, multi-select)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {REGIONS.map((region) => (
              <div key={region.value} className="flex items-center space-x-2">
                <Checkbox
                  id={`region-${region.value}`}
                  checked={selectedRegions.includes(region.value)}
                  onCheckedChange={() => toggleRegion(region.value)}
                />
                <Label htmlFor={`region-${region.value}`} className="cursor-pointer">
                  {region.label}
                </Label>
              </div>
            ))}
          </div>
          <div className="flex items-start gap-2 mt-4 text-sm text-muted-foreground">
            <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <p>Select all regions where this course will be available</p>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Prerequisites</CardTitle>
          <CardDescription>
            Students must complete these courses before enrolling (optional)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {availableCourses.map((prereqCourse) => (
              <div key={prereqCourse.id} className="flex items-start space-x-2">
                <Checkbox
                  id={`prereq-${prereqCourse.id}`}
                  checked={selectedPrerequisites.includes(prereqCourse.id)}
                  onCheckedChange={() => handlePrerequisiteChange(prereqCourse.id)}
                />
                <div className="flex flex-col">
                  <Label htmlFor={`prereq-${prereqCourse.id}`} className="cursor-pointer">
                    {prereqCourse.title}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Status: {prereqCourse.status} • Dreyfus: {prereqCourse.dreyfus_stage}
                  </p>
                </div>
              </div>
            ))}
            {availableCourses.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No published courses available as prerequisites
              </p>
            )}
          </div>
          <div className="flex items-start gap-2 mt-4 text-sm text-muted-foreground">
            <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <p>Circular dependencies are automatically prevented</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
        <Button variant="outline" onClick={() => router.push(`/admin/courses/${courseId}`)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
