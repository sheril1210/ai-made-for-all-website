/**
 * useUser hook - Returns current user profile with role (Story 2.1)
 * Fetches profile data from database including roles
 */

'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from './useAuth';

export interface UserProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  roles: string[];
}

export interface UserState {
  profile: UserProfile | null;
  loading: boolean;
  error: Error | null;
}

export function useUser() {
  const { user, loading: authLoading } = useAuth();
  const [state, setState] = useState<UserState>({
    profile: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      setState({
        profile: null,
        loading: false,
        error: null,
      });
      return;
    }

    const fetchProfile = async () => {
      try {
        const supabase = createClient();

        // Fetch profile with roles
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select(
            `
            id,
            full_name,
            avatar_url,
            created_at,
            updated_at,
            deleted_at
          `
          )
          .eq('id', user.id)
          .is('deleted_at', null)
          .maybeSingle();

        if (profileError) {
          throw new Error(profileError.message);
        }

        // Fetch user roles
        const { data: roleData, error: roleError } = await supabase
          .from('profile_roles')
          .select(
            `
            roles (
              name
            )
          `
          )
          .eq('user_id', user.id)
          .is('deleted_at', null);

        if (roleError) {
          throw new Error(roleError.message);
        }

        if (!profile) {
          setState({
            profile: null,
            loading: false,
            error: new Error('User profile not found'),
          });
          return;
        }

        const roles = roleData?.map((item: any) => item.roles.name) || [];

        setState({
          profile: {
            ...profile,
            roles,
          },
          loading: false,
          error: null,
        });
      } catch (error) {
        setState({
          profile: null,
          loading: false,
          error: error instanceof Error ? error : new Error('Failed to fetch profile'),
        });
      }
    };

    fetchProfile();
  }, [user, authLoading]);

  return state;
}
