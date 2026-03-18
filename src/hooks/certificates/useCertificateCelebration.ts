'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { markCertificateCelebratedAction } from '@/lib/actions/certificates';

/**
 * Hook to handle real-time certificate celebration events (Story 6.7/9.10)
 * 
 * @param userId - Current student's ID
 * @returns Celebration state and handlers
 */
export function useCertificateCelebration(userId: string | null) {
  const [celebrationCert, setCelebrationCert] = useState<any>(null);
  const supabase = createClient();

  useEffect(() => {
    if (!userId) return;

    // 1. Initial check for un-celebrated certificates
    supabase
      .from('certificates')
      .select('id, user_id, course_title, full_name, dreyfus_stage, completion_date, certificate_number, celebration_shown_at')
      .eq('user_id', userId)
      .is('celebration_shown_at', null)
      .order('issued_date', { ascending: false })
      .limit(1)
      .then(({ data: certs }) => {
        if (certs && certs.length > 0) {
          setCelebrationCert(certs[0]);
        }
      });

    // 2. Real-time subscription for new certificates
    const channel = supabase
      .channel(`certificates-celebration-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'certificates',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          setCelebrationCert(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, supabase]);

  const handleCloseCelebration = async () => {
    if (celebrationCert) {
      try {
        await markCertificateCelebratedAction(celebrationCert.id);
      } catch (error) {
        console.error('Failed to mark certificate as celebrated:', error);
      }
      setCelebrationCert(null);
    }
  };

  return {
    celebrationCert,
    handleCloseCelebration
  };
}
