export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            dreyfus_progression: {
                Row: {
                    user_id: string
                    current_stage: 'beginner' | 'intermediate' | 'competent' | 'proficient' | 'expert'
                    beginner_courses_completed: number
                    intermediate_courses_completed: number
                    competent_courses_completed: number
                    proficient_courses_completed: number
                    expert_courses_completed: number
                    total_assessments_passed: number
                    total_learning_hours: number
                    last_progression_date: string | null
                    created_at: string
                    updated_at: string
                    deleted_at: string | null
                }
                Insert: {
                    user_id: string
                    current_stage?: 'beginner' | 'intermediate' | 'competent' | 'proficient' | 'expert'
                    beginner_courses_completed?: number
                    intermediate_courses_completed?: number
                    competent_courses_completed?: number
                    proficient_courses_completed?: number
                    expert_courses_completed?: number
                    total_assessments_passed?: number
                    total_learning_hours?: number
                    last_progression_date?: string | null
                    created_at?: string
                    updated_at?: string
                    deleted_at?: string | null
                }
                Update: Partial<Database['public']['Tables']['dreyfus_progression']['Insert']>
            }
            certificates: {
                Row: {
                    id: string
                    certificate_number: string
                    user_id: string
                    course_id: string
                    full_name: string
                    course_title: string
                    dreyfus_stage: string
                    completion_date: string
                    pdf_url: string | null
                    verification_url: string
                    issued_date: string
                    is_revoked: boolean
                    revoked_at: string | null
                    created_at: string
                    updated_at: string
                    deleted_at: string | null
                }
                Insert: {
                    id?: string
                    certificate_number: string
                    user_id: string
                    course_id: string
                    full_name: string
                    course_title: string
                    dreyfus_stage: string
                    completion_date: string
                    pdf_url?: string | null
                    verification_url: string
                    issued_date?: string
                    is_revoked?: boolean
                    created_at?: string
                    updated_at?: string
                    deleted_at?: string | null
                }
                Update: Partial<Database['public']['Tables']['certificates']['Insert']>
            }
            // Add other tables as needed by the codebase, using 'any' to unblock if schema is unknown
            [key: string]: any
        }
        Views: {
            [key: string]: {
                Row: Record<string, any>
            }
        }
        Functions: {
            calculate_dreyfus_stage: {
                Args: { p_user_id: string }
                Returns: string
            }
            increment_progression_counter: {
                Args: { p_user_id: string; p_field: string }
                Returns: number
            }
        }
        Enums: {
            [key: string]: any
        }
    }
}
