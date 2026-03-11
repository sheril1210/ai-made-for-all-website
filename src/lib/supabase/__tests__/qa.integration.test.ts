
/**
 * Integration Tests for Q&A Service
 * Epic 7: Course-Level Q&A & Peer Learning
 */

import {
    postQuestion,
    postReply,
    markReplyHelpful,
    flagContent,
    upvoteContent,
    getQuestionWithReplies,
} from '@/lib/supabase/qa';
import { createClient } from '@/lib/supabase/client';
import * as notifications from '@/lib/services/notificationService';

// Mock dependencies with singleton pattern
jest.mock('@/lib/supabase/client', () => {
    // Define mocks inside factory to ensure they exist and are shared
    const mockGetUser = jest.fn();
    const mockFrom = jest.fn();
    const mockRpc = jest.fn();

    const mockSupabase = {
        auth: { getUser: mockGetUser },
        from: mockFrom,
        rpc: mockRpc,
    };

    return {
        createClient: jest.fn(() => mockSupabase),
    };
});

jest.mock('@/lib/services/notificationService', () => ({
    notifyQuestionReply: jest.fn().mockResolvedValue('notif-123'),
    notifyReplyHelpful: jest.fn().mockResolvedValue('notif-456'),
    notifyQuestionUpvote: jest.fn().mockResolvedValue('notif-789'),
    notifyContentFlagged: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@/lib/sanitization', () => ({
    sanitizeQAContent: jest.fn().mockImplementation((content) => {
        if (!content) return { isValid: false, errors: ['Content cannot be empty'] };
        return {
            isValid: true,
            sanitized: content,
            errors: [],
        };
    }),
    checkRateLimit: jest.fn().mockReturnValue({ allowed: true }),
}));

describe('Q&A Service Integration', () => {
    // Retrieve the shared mock instance
    const mockSupabase = createClient() as any;
    const { from: mockFrom, auth: { getUser: mockGetUser }, rpc: mockRpc } = mockSupabase;

    const mockUser = { id: 'user-123', email: 'test@example.com' };

    beforeEach(() => {
        jest.clearAllMocks();

        // Reset default behaviors
        mockGetUser.mockResolvedValue({ data: { user: mockUser } });

        const defaultChain = {
            select: jest.fn().mockReturnThis(),
            insert: jest.fn().mockReturnThis(),
            update: jest.fn().mockReturnThis(),
            eq: jest.fn().mockReturnThis(),
            is: jest.fn().mockReturnThis(),
            order: jest.fn().mockReturnThis(),
            single: jest.fn().mockResolvedValue({ data: null, error: null }),
            then: jest.fn().mockImplementation((onFulfilled) => Promise.resolve({ data: null, error: null }).then(onFulfilled))
        };

        mockFrom.mockReturnValue(defaultChain);
        mockRpc.mockResolvedValue({ data: null, error: null });
    });

    describe('postQuestion', () => {
        it('should create a question when validation passes', async () => {
            const mockQuestion = { id: 'q-1', title: 'Test Question', body: 'This is a test body' };
            const insertMock = jest.fn().mockReturnValue({
                select: jest.fn().mockReturnValue({
                    single: jest.fn().mockResolvedValue({ data: mockQuestion, error: null }),
                }),
            });
            mockFrom.mockImplementation((table) => table === 'qa_questions' ? { insert: insertMock } : mockFrom());

            const result = await postQuestion({ course_id: 'course-1', title: 'Test Question', body: 'This is a test body' }, 15);
            expect(result.success).toBe(true);
            expect(result.data).toEqual(mockQuestion);
        });
    });

    describe('upvoteContent', () => {
        it('should trigger notification on milestone', async () => {
            const mockQuestion = { user_id: 'author-999', title: 'Great Question', upvotes: 4, course_id: 'c-1' };

            mockFrom.mockImplementation((table) => {
                if (table === 'qa_votes') return {
                    select: jest.fn().mockReturnThis(),
                    eq: jest.fn().mockReturnThis(),
                    single: jest.fn().mockResolvedValue({ data: null }), // Not already voted
                    insert: jest.fn().mockResolvedValue({ error: null })
                };
                if (table === 'qa_questions') return {
                    select: jest.fn().mockReturnThis(),
                    eq: jest.fn().mockReturnThis(),
                    single: jest.fn().mockResolvedValue({ data: mockQuestion })
                };
                return { insert: jest.fn().mockResolvedValue({ error: null }) };
            });

            const result = await upvoteContent('question', 'q-1');
            expect(result.success).toBe(true);
            expect(notifications.notifyQuestionUpvote).toHaveBeenCalled();
        });
    });

    describe('flagContent', () => {
        it('should flag content', async () => {
            mockFrom.mockImplementation((table) => {
                const chain = {
                    select: jest.fn().mockReturnThis(),
                    eq: jest.fn().mockReturnThis(),
                    is: jest.fn().mockReturnThis(),
                    single: jest.fn().mockResolvedValue({ data: null }), // No existing flag
                    insert: jest.fn().mockResolvedValue({ error: null }),
                    then: jest.fn().mockImplementation((onFulfilled) => Promise.resolve({ data: [], count: 0 }).then(onFulfilled))
                };
                return chain;
            });

            const result = await flagContent({ flaggable_type: 'question', flaggable_id: 'q-bad', reason: 'spam' });
            expect(result.success).toBe(true);
        });
    });

    describe('getQuestionWithReplies', () => {
        it('should fetch question with replies and include upvote/reported state', async () => {
            const mockQuestion = { id: 'q-1', title: 'Test', status: 'approved' };
            const mockReplies = [{ id: 'r-1', body: 'Reply' }];
            const mockVotes = [{ votable_id: 'q-1' }];
            const mockFlags = [{ flaggable_id: 'r-1' }];

            mockFrom.mockImplementation((table) => {
                const chain = {
                    select: jest.fn().mockReturnThis(),
                    eq: jest.fn().mockReturnThis(),
                    is: jest.fn().mockReturnThis(),
                    order: jest.fn().mockReturnThis(),
                    single: jest.fn().mockImplementation(() => {
                        if (table === 'qa_questions') return Promise.resolve({ data: mockQuestion });
                        return Promise.resolve({ data: null });
                    }),
                    then: jest.fn().mockImplementation((onFulfilled) => {
                        if (table === 'qa_replies') return Promise.resolve({ data: mockReplies }).then(onFulfilled);
                        if (table === 'qa_votes') return Promise.resolve({ data: mockVotes }).then(onFulfilled);
                        if (table === 'qa_flags') return Promise.resolve({ data: mockFlags }).then(onFulfilled);
                        return Promise.resolve({ data: [] }).then(onFulfilled);
                    })
                };
                return chain;
            });

            const result = await getQuestionWithReplies('q-1');
            expect(result.success).toBe(true);
            expect(result.data?.question.hasUpvoted).toBe(true);
            expect(result.data?.replies[0].hasReported).toBe(true);
        });
    });
});
