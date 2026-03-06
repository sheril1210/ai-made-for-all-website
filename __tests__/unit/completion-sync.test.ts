import { syncCompletionState } from '@/lib/actions/completion-logic';
import { createAdminClient } from '@/lib/supabase/server';
import { checkCourseAssessmentsPassed } from '@/lib/db/assessments';
import { triggerCertificateGeneration } from '@/lib/services/certificate-generation-service';
import { revalidatePath } from 'next/cache';

jest.mock('@/lib/supabase/server', () => ({
    createAdminClient: jest.fn()
}));
jest.mock('@/lib/db/assessments', () => ({
    checkCourseAssessmentsPassed: jest.fn()
}));
jest.mock('@/lib/services/certificate-generation-service', () => ({
    triggerCertificateGeneration: jest.fn()
}));
jest.mock('next/cache', () => ({
    revalidatePath: jest.fn()
}));

describe('syncCompletionState', () => {
    const userId = 'user-123';
    const courseId = 'course-456';
    let mockSupabase: any;
    let mockQuery: any;

    beforeEach(() => {
        jest.clearAllMocks();

        mockQuery = {
            eq: jest.fn().mockReturnThis(),
            // Mock then to make it awaitable
            then: jest.fn().mockImplementation((resolve) => {
                resolve({ data: null, error: null });
            })
        };

        mockSupabase = {
            rpc: jest.fn(),
            from: jest.fn().mockReturnValue({
                update: jest.fn().mockReturnValue(mockQuery)
            })
        };

        (createAdminClient as jest.Mock).mockReturnValue(mockSupabase);
    });

    it('should trigger certificate generation when progress is 100% and assessments are passed', async () => {
        mockSupabase.rpc.mockResolvedValue({ data: 100, error: null });
        (checkCourseAssessmentsPassed as jest.Mock).mockResolvedValue({ passedAll: true });
        (triggerCertificateGeneration as jest.Mock).mockResolvedValue({ success: true, certificateId: 'cert-789' });

        const result = await syncCompletionState(userId, courseId);

        expect(result.success).toBe(true);
        expect(mockQuery.eq).toHaveBeenCalledWith('user_id', userId);
        expect(mockQuery.eq).toHaveBeenCalledWith('course_id', courseId);
        expect(triggerCertificateGeneration).toHaveBeenCalledWith(userId, courseId, expect.any(String));
        expect(revalidatePath).toHaveBeenCalledWith('/courses', 'layout');
    });

    it('should NOT trigger certificate generation when progress is NOT 100%', async () => {
        mockSupabase.rpc.mockResolvedValue({ data: 90, error: null });
        (checkCourseAssessmentsPassed as jest.Mock).mockResolvedValue({ passedAll: true });

        const result = await syncCompletionState(userId, courseId);

        expect(result.success).toBe(true);
        expect(triggerCertificateGeneration).not.toHaveBeenCalled();
    });

    it('should NOT trigger certificate generation when assessments are NOT passed', async () => {
        mockSupabase.rpc.mockResolvedValue({ data: 100, error: null });
        (checkCourseAssessmentsPassed as jest.Mock).mockResolvedValue({ passedAll: false });

        const result = await syncCompletionState(userId, courseId);

        expect(result.success).toBe(true);
        expect(triggerCertificateGeneration).not.toHaveBeenCalled();
    });

    it('should handle RPC errors gracefully and still process with default 0 progress', async () => {
        mockSupabase.rpc.mockResolvedValue({ data: null, error: { message: 'RPC Failed' } });
        (checkCourseAssessmentsPassed as jest.Mock).mockResolvedValue({ passedAll: true });

        const result = await syncCompletionState(userId, courseId);

        expect(result.success).toBe(true);
        // Should not crash and should continue processing with 0 progress
    });
});
