import { triggerQuestionNotifications } from '../qaNotificationService';
import * as notificationService from '../../services/notificationService';
import { createAdminClient } from '../../supabase/server';

// Mock notification service
jest.mock('../../services/notificationService', () => ({
    notifyQuestionModeration: jest.fn().mockResolvedValue('notif-id'),
}));

// Mock supabase admin client
jest.mock('../../supabase/server', () => ({
    createAdminClient: jest.fn(),
}));

describe('triggerQuestionNotifications', () => {
    const mockSupabase = {
        from: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockReturnThis(),
        in: jest.fn().mockReturnThis(),
    } as any;

    // Use a separate helper to return data at the end of a chain
    mockSupabase.single = jest.fn();
    mockSupabase.then = jest.fn(); // To mock the promise-like behavior if used directly or via .then()

    beforeEach(() => {
        jest.clearAllMocks();
        (createAdminClient as jest.Mock).mockReturnValue(mockSupabase);
    });

    it('should notify course creator and sharers', async () => {
        const courseId = 'course-123';
        const courseTitle = 'Test Course';
        const creatorId = 'creator-1';
        const sharerId = 'sharer-1';

        // Mock course fetch
        mockSupabase.single.mockResolvedValueOnce({
            data: { title: courseTitle, created_by: creatorId },
        });

        // Mock shared entries (awaited)
        mockSupabase.then.mockImplementationOnce((onFulfilled: any) =>
            onFulfilled({ data: [{ shared_by: sharerId }] })
        );

        // Mock profile verification (awaited)
        mockSupabase.then.mockImplementationOnce((onFulfilled: any) =>
            onFulfilled({
                data: [
                    { user_id: creatorId, roles: { name: 'teacher' } },
                    { user_id: sharerId, roles: { name: 'teacher' } },
                ],
            })
        );

        await triggerQuestionNotifications(courseId);

        expect(notificationService.notifyQuestionModeration).toHaveBeenCalledTimes(2);
        expect(notificationService.notifyQuestionModeration).toHaveBeenCalledWith(
            creatorId,
            courseTitle,
            expect.stringContaining(courseId)
        );
        expect(notificationService.notifyQuestionModeration).toHaveBeenCalledWith(
            sharerId,
            courseTitle,
            expect.stringContaining(courseId)
        );
    });

    it('should fallback to all admins if no teachers found', async () => {
        const courseId = 'course-empty';
        const adminId = 'admin-user';

        // Mock course fetch
        mockSupabase.single.mockResolvedValueOnce({
            data: { title: 'Empty Course', created_by: null },
        });

        // Mock shared entries (empty, awaited)
        mockSupabase.then.mockImplementationOnce((onFulfilled: any) =>
            onFulfilled({ data: [] })
        );

        // Mock admin fetch (awaited)
        mockSupabase.then.mockImplementationOnce((onFulfilled: any) =>
            onFulfilled({ data: [{ user_id: adminId, roles: { name: 'admin' } }] })
        );

        await triggerQuestionNotifications(courseId);

        expect(notificationService.notifyQuestionModeration).toHaveBeenCalledWith(
            adminId,
            'Empty Course',
            expect.stringContaining(courseId)
        );
    });
});
