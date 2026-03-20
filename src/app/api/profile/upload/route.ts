export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerClient, createAdminClient } from '@/lib/supabase/server';
export async function POST(request: NextRequest) {
    try {
        const supabase = await createServerClient(cookies());
        // 1. Authenticate user
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        // 2. Parse FormData
        const formData = await request.formData();
        const file = formData.get('file') as File;
        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }
        // 3. Validation (Server-side safety)
        const MAX_SIZE = 2 * 1024 * 1024; // 2MB
        const ALLOWED_TYPES = ['image/jpeg', 'image/png'];
        if (file.size > MAX_SIZE) {
            return NextResponse.json({ error: 'File size exceeds 2MB limit' }, { status: 400 });
        }
        if (!ALLOWED_TYPES.includes(file.type)) {
            return NextResponse.json({ error: 'Only JPG and PNG formats are allowed' }, { status: 400 });
        }
        // 4. Use Admin Client to bypass RLS
        const adminSupabase = createAdminClient();
        const fileExt = file.name.split('.').pop() || 'jpg';
        const filePath = `${user.id}/${Date.now()}.${fileExt}`;
        // Upload to 'avatars' bucket
        const { data: uploadData, error: uploadError } = await adminSupabase.storage
            .from('avatars')
            .upload(filePath, file, {
                upsert: true,
                contentType: file.type
            });
        if (uploadError) {
            console.error('Storage upload error:', uploadError);
            return NextResponse.json({ error: `Upload failed: ${uploadError.message}` }, { status: 500 });
        }
        // Get Public URL
        const { data: { publicUrl } } = adminSupabase.storage
            .from('avatars')
            .getPublicUrl(filePath);
        // 5. Update Profile Record
        const { error: updateError } = await adminSupabase
            .from('profiles')
            .update({
                avatar_url: publicUrl,
                updated_at: new Date().toISOString()
            })
            .eq('id', user.id);
        if (updateError) {
            console.error('Profile update error:', updateError);
            return NextResponse.json({ error: `Failed to update profile: ${updateError.message}` }, { status: 500 });
        }
        return NextResponse.json({
            success: true,
            avatarUrl: publicUrl
        });
    } catch (error: any) {
        console.error('Profile upload API error:', error);
        return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
    }
}
