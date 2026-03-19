// Type definitions for modules and progress tracking (Epic 4)

export type ContentType = 'video' | 'text' | 'mixed';

export type ModuleProgressStatus = 'not_started' | 'in_progress' | 'completed';

export interface Module {
  id: string;
  course_id: string;
  title: string;
  slug: string;
  description: string | null;
  sequence: number;
  content_type: ContentType;
  content_url: string | null;
  caption_url?: string | null;
  transcript?: string | null;
  estimated_duration: number | null; // minutes
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface ModuleProgress {
  id: string;
  user_id: string;
  module_id: string;
  course_id: string;
  status: ModuleProgressStatus;
  progress_percentage: number; // 0-100
  time_spent_seconds: number;
  supplementary_viewed: boolean;
  last_accessed_at: string;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface LearningSession {
  id: string;
  user_id: string;
  module_id: string;
  session_start: string;
  session_end: string | null;
  duration_seconds: number;
  created_at: string;
}

export interface ModuleWithProgress extends Module {
  progress?: ModuleProgress;
  isLocked?: boolean;
}

export interface RegionalContent {
  id: string;
  module_id: string;
  region: 'UAE' | 'India' | 'Global';
  content_type: 'case_study' | 'real_world_example' | 'cultural_context';
  title: string;
  content: string;
  sequence: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface ModuleFile {
  id: string;
  module_id: string;
  file_name: string;
  file_url: string;
  file_size: number;
  file_type: string;
  display_order: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface ModuleWithDetails extends Module {
  regional_content: RegionalContent[];
  files: ModuleFile[];
}

export interface CourseProgress {
  course_id: string;
  total_modules: number;
  completed_modules: number;
  progress_percentage: number;
  last_accessed_module_id: string | null;
  time_spent_seconds: number;
}

export interface LearningActivity {
  id: string;
  type: 'course_enrolled' | 'module_completed' | 'course_completed' | 'certificate_earned';
  course_name: string;
  module_name?: string;
  timestamp: string;
  duration_seconds?: number;
}
