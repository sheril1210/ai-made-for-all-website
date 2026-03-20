export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
export async function POST() {
    try {
        const supabase = createAdminClient();
        // 1. Create the 'avatars' bucket if it doesn't exist
        const { data: buckets, error: listError } = await supabase.storage.listBuckets();
        if (listError) throw listError;
        const avatarsBucket = buckets.find(b => b.name === 'avatars');
        if (!avatarsBucket) {
            const { error: createError } = await supabase.storage.createBucket('avatars', {
                public: true,
                fileSizeLimit: 2097152, // 2MB
                allowedMimeTypes: ['image/jpeg', 'image/png']
            });
            if (createError) throw createError;
        }
        // 2. Simple check to see if we can access storage
        // Note: RLS policies for storage are usually handled in SQL migrations.
        // However, since we're using Service Role, we've successfully created the bucket.
        // The user should still run migrations for proper RLS, but this allows creation.
        return NextResponse.json({
            success: true,
            message: 'Storage bucket "avatars" initialized successfully. Note: To use direct client-side uploads, please ensure you have run the RLS migrations found in "supabase/migrations/20251229000001_create_avatars_bucket.sql".'
        });
    } catch (error: any) {
        console.error('Error initializing storage:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Failed to initialize storage' },
            { status: 500 }
        );
    }
}
