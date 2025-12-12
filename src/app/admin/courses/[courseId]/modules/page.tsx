'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { moduleSchema, type ModuleFormData } from '@/lib/validations/course';
import { createClient } from '@/lib/supabase/client';
import { GripVertical, Edit, Trash2, Plus, AlertCircle } from 'lucide-react';

/**
 * Story 3.4: Module Creation & Organization
 * Admin interface for creating and organizing modules within a course
 */

interface Module {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  content_type: 'Video' | 'Text' | 'Mixed';
  estimated_duration: number;
  sequence: number;
  course_id: string;
  created_at: string;
  deleted_at: string | null;
}

interface Course {
  id: string;
  title: string;
}

export default function CourseModulesPage() {
  const router = useRouter();
  const params = useParams();
  const courseId = params.courseId as string;
  const supabase = createClient();

  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [moduleToDelete, setModuleToDelete] = useState<Module | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form state
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [contentType, setContentType] = useState<'Video' | 'Text' | 'Mixed'>('Video');
  const [estimatedDuration, setEstimatedDuration] = useState('15');

  useEffect(() => {
    loadCourseAndModules();
  }, [courseId]);

  // Auto-generate slug from title
  useEffect(() => {
    if (!editingModule && title) {
      const generatedSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
      setSlug(generatedSlug);
    }
  }, [title, editingModule]);

  async function loadCourseAndModules() {
    try {
      // Load course
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select('id, title')
        .eq('id', courseId)
        .is('deleted_at', null)
        .single();

      if (courseError) throw courseError;
      setCourse(courseData);

      // Load modules
      const { data: modulesData, error: modulesError } = await supabase
        .from('modules')
        .select('*')
        .eq('course_id', courseId)
        .is('deleted_at', null)
        .order('sequence');

      if (modulesError) throw modulesError;
      setModules(modulesData || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  function openCreateDialog() {
    setEditingModule(null);
    setTitle('');
    setSlug('');
    setDescription('');
    setContentType('Video');
    setEstimatedDuration('15');
    setErrors({});
    setIsDialogOpen(true);
  }

  function openEditDialog(module: Module) {
    setEditingModule(module);
    setTitle(module.title);
    setSlug(module.slug);
    setDescription(module.description || '');
    setContentType(module.content_type);
    setEstimatedDuration(module.estimated_duration.toString());
    setErrors({});
    setIsDialogOpen(true);
  }

  async function handleSaveModule() {
    setErrors({});

    const formData: Partial<ModuleFormData> = {
      title,
      slug,
      description: description || undefined,
      content_type: contentType,
      estimated_duration: parseInt(estimatedDuration),
      course_id: courseId,
    };

    // Validate
    const result = moduleSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0].toString()] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    try {
      if (editingModule) {
        // Update existing module
        const { error } = await supabase
          .from('modules')
          .update({
            title,
            slug,
            description,
            content_type: contentType,
            estimated_duration: parseInt(estimatedDuration),
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingModule.id);

        if (error) throw error;
      } else {
        // Create new module
        const nextSequence = modules.length > 0 ? Math.max(...modules.map((m) => m.sequence)) + 1 : 1;

        const { error } = await supabase.from('modules').insert({
          title,
          slug,
          description,
          content_type: contentType,
          estimated_duration: parseInt(estimatedDuration),
          sequence: nextSequence,
          course_id: courseId,
        });

        if (error) {
          if (error.code === '23505') {
            // Unique constraint violation
            setErrors({ slug: 'This slug is already used in another module' });
            return;
          }
          throw error;
        }
      }

      setIsDialogOpen(false);
      loadCourseAndModules();
    } catch (error) {
      console.error('Error saving module:', error);
      setErrors({ general: 'Failed to save module' });
    }
  }

  async function handleDeleteModule() {
    if (!moduleToDelete) return;

    try {
      // Soft delete
      const { error } = await supabase
        .from('modules')
        .update({
          deleted_at: new Date().toISOString(),
        })
        .eq('id', moduleToDelete.id);

      if (error) throw error;

      // Recalculate sequences
      const remainingModules = modules.filter((m) => m.id !== moduleToDelete.id);
      for (let i = 0; i < remainingModules.length; i++) {
        await supabase
          .from('modules')
          .update({ sequence: i + 1 })
          .eq('id', remainingModules[i].id);
      }

      setIsDeleteDialogOpen(false);
      setModuleToDelete(null);
      loadCourseAndModules();
    } catch (error) {
      console.error('Error deleting module:', error);
    }
  }

  async function handleReorder(moduleId: string, newSequence: number) {
    // Drag-and-drop reordering logic
    const moduleToMove = modules.find((m) => m.id === moduleId);
    if (!moduleToMove) return;

    const updatedModules = [...modules];
    const oldIndex = updatedModules.findIndex((m) => m.id === moduleId);
    const newIndex = newSequence - 1;

    // Remove from old position
    updatedModules.splice(oldIndex, 1);
    // Insert at new position
    updatedModules.splice(newIndex, 0, moduleToMove);

    // Update sequences
    for (let i = 0; i < updatedModules.length; i++) {
      await supabase
        .from('modules')
        .update({ sequence: i + 1 })
        .eq('id', updatedModules[i].id);
    }

    loadCourseAndModules();
  }

  const totalDuration = modules.reduce((sum, m) => sum + m.estimated_duration, 0);

  if (loading) {
    return <div className="p-8">Loading modules...</div>;
  }

  if (!course) {
    return <div className="p-8">Course not found</div>;
  }

  return (
    <div className="container mx-auto p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Course Modules</h1>
          <p className="text-muted-foreground">Course: {course.title}</p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Add Module
        </Button>
      </div>

      <div className="space-y-3 mb-6">
        {modules.map((module) => (
          <Card key={module.id} className="p-4">
            <div className="flex items-start gap-4">
              <div className="flex items-center gap-2">
                <GripVertical className="h-5 w-5 text-muted-foreground cursor-move" />
                <span className="text-lg font-semibold">{module.sequence}.</span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{module.title}</h3>
                <p className="text-sm text-muted-foreground">
                  Type: {module.content_type} • Duration: {module.estimated_duration} min • Slug:{' '}
                  {module.slug}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => openEditDialog(module)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setModuleToDelete(module);
                    setIsDeleteDialogOpen(true);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}

        {modules.length === 0 && (
          <Card className="p-8 text-center text-muted-foreground">
            No modules yet. Click &quot;Add Module&quot; to create your first module.
          </Card>
        )}
      </div>

      <div className="text-sm text-muted-foreground">
        Total Duration: {totalDuration} minutes • {modules.length} modules
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingModule ? 'Edit Module' : 'Add New Module'}</DialogTitle>
            <DialogDescription>
              {editingModule
                ? 'Update module details'
                : 'Create a new module for this course'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {errors.general && (
              <div className="flex items-center gap-2 text-destructive text-sm">
                <AlertCircle className="h-4 w-4" />
                {errors.general}
              </div>
            )}

            <div>
              <Label htmlFor="title">Module Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Understanding Machine Learning Basics"
              />
              {errors.title && <p className="text-sm text-destructive mt-1">{errors.title}</p>}
            </div>

            <div>
              <Label htmlFor="slug">Slug (URL-friendly identifier) *</Label>
              <Input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} />
              <p className="text-xs text-muted-foreground mt-1">
                Auto-generated from title. Must be unique within course.
              </p>
              {errors.slug && <p className="text-sm text-destructive mt-1">{errors.slug}</p>}
            </div>

            <div>
              <Label htmlFor="contentType">Content Type *</Label>
              <Select value={contentType} onValueChange={(v: any) => setContentType(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Video">Video</SelectItem>
                  <SelectItem value="Text">Text</SelectItem>
                  <SelectItem value="Mixed">Mixed (Video + Text)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="duration">Estimated Duration (minutes) *</Label>
              <Input
                id="duration"
                type="number"
                value={estimatedDuration}
                onChange={(e) => setEstimatedDuration(e.target.value)}
                min="1"
                max="180"
              />
              {errors.estimated_duration && (
                <p className="text-sm text-destructive mt-1">{errors.estimated_duration}</p>
              )}
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Learn the fundamental concepts of machine learning..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveModule}>
              {editingModule ? 'Update Module' : 'Create Module'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Delete Module?
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this module?
            </DialogDescription>
          </DialogHeader>

          {moduleToDelete && (
            <div className="space-y-2">
              <p className="font-semibold">Module: &quot;{moduleToDelete.title}&quot;</p>
              <p className="text-sm text-muted-foreground">
                Duration: {moduleToDelete.estimated_duration} minutes
              </p>
              <div className="mt-4 p-3 bg-muted rounded-md text-sm space-y-1">
                <p>⚠ This will soft-delete the module (deleted_at = now())</p>
                <p>⚠ Module sequences will be automatically recalculated</p>
                <p>⚠ Student progress data will be retained</p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteModule}>
              Delete Module
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
