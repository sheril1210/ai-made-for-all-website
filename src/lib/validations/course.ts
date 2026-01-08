import { z } from 'zod';

/**
 * Course Metadata Validation Schema
 * Story 3.3: Course Metadata & Configuration
 */

export const ageGroupEnum = z.enum(['10-13', '14-17', '18-22']);
export const regionEnum = z.enum(['UAE', 'India', 'Global']);
export const dreyfusStageEnum = z.enum([
  'Beginner',
  'Intermediate',
  'Competent',
  'Proficient',
  'Expert',
  'beginner',
  'intermediate',
  'competent',
  'proficient',
  'expert',
]);
export const contentTypeEnum = z.enum(['video', 'text', 'mixed']);
export const courseStatusEnum = z.enum(['draft', 'published', 'archived']);

/**
 * Course Metadata Schema
 */
export const courseMetadataSchema = z.object({
  dreyfus_stage: dreyfusStageEnum,
  age_group: z
    .array(ageGroupEnum)
    .min(1, 'At least one age group must be selected')
    .max(3, 'Cannot select more than 3 age groups'),
  region: z
    .array(regionEnum)
    .min(1, 'At least one region must be selected')
    .max(3, 'Cannot select more than 3 regions'),
  prerequisites: z.array(z.string().uuid()).optional().default([]),
});

export type CourseMetadata = z.infer<typeof courseMetadataSchema>;

/**
 * Module Creation Schema
 * Story 3.4: Module Creation & Organization
 */
export const moduleSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title must be less than 200 characters'),
  slug: z
    .string()
    .min(3, 'Slug must be at least 3 characters')
    .max(100, 'Slug must be less than 100 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  description: z.string().optional(),
  content_type: contentTypeEnum,
  estimated_duration: z
    .number()
    .int('Duration must be a whole number')
    .min(1, 'Duration must be at least 1 minute')
    .max(180, 'Duration must be less than 180 minutes'),
  sequence: z.number().int().min(1).optional(),
  course_id: z.string().uuid(),
});

export type ModuleFormData = z.infer<typeof moduleSchema>;

/**
 * Course Creation Schema (Basic Info)
 */
export const courseBasicInfoSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title must be less than 200 characters'),
  slug: z
    .string()
    .min(3, 'Slug must be at least 3 characters')
    .max(100, 'Slug must be less than 100 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description must be less than 2000 characters'),
});

export type CourseBasicInfo = z.infer<typeof courseBasicInfoSchema>;
