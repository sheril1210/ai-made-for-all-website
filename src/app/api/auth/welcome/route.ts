export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { emailService } from '@/lib/email-service';
const welcomeSchema = z.object({
    email: z.string().email(),
    name: z.string().min(1),
    role: z.string().min(1),
});
/**
 * POST /api/auth/welcome
 * Sends a welcome email to a new user after signup
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, name, role } = welcomeSchema.parse(body);
        const success = await emailService.sendWelcomeEmail(email, name, role);
        if (!success) {
            throw new Error('Failed to send welcome email');
        }
        return NextResponse.json({ success: true, message: 'Welcome email sent' });
    } catch (error) {
        console.error('Error sending welcome email:', error);
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Invalid request data', details: error.errors },
                { status: 400 }
            );
        }
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
