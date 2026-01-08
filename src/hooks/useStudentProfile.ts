import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export interface StudentProfile {
    id: string;
    age_group: '10-13' | '14-17' | '18-22';
    date_of_birth?: string;
}

export function useStudentProfile(userId: string) {
    const [profile, setProfile] = useState<StudentProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!userId) {
            setLoading(false);
            return;
        }

        const fetchProfile = async () => {
            try {
                const supabase = createClient();
                const { data, error } = await supabase
                    .from('students')
                    .select('id, age_group, date_of_birth')
                    .eq('id', userId)
                    .single();

                if (error) {
                    // If no student record found (e.g. admin or teacher), defaults might be handled by consumer
                    throw error;
                }

                setProfile(data as StudentProfile);
            } catch (err) {
                // Fallback or just log error, depending on strictness. 
                // For now, we return null profile and letting UI handle default
                console.error('Error fetching student profile:', err);
                setError(err instanceof Error ? err : new Error('Failed to fetch student profile'));
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [userId]);

    return { profile, loading, error };
}
