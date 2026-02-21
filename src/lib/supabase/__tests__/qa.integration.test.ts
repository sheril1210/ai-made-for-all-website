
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
    // Note: createClient() returns the SAME singleton object required by implementation
    const mockSupabase = createClient() as any;
    const { from: mockFrom, auth: { getUser: mockGetUser }, rpc: mockRpc } = mockSupabase;

    const mockUser = { id: 'user-123', email: 'test@example.com' };

    beforeEach(() => {
        jest.clearAllMocks();

        // Reset default behaviors
        mockGetUser.mockResolvedValue({ data: { user: mockUser } });
        mockFrom.mockReturnValue({
            select: jest.fn().mockReturnThis(),
            insert: jest.fn().mockReturnThis(),
            update: jest.fn().mockReturnThis(),
            eq: jest.fn().mockReturnThis(),
            single: jest.fn().mockResolvedValue({ data: null, error: null })
        });
        mockRpc.mockResolvedValue({ data: null, error: null });
    });

    describe('postQuestion', () => {
        it('should create a question when validation passes', async () => {
            // Mock insert response
            const mockQuestion = {
                id: 'q-1',
                title: 'Test Question',
                body: 'This is a test body',
                status: 'pending_moderation',
            };

            const insertMock = jest.fn().mockReturnValue({
                select: jest.fn().mockReturnValue({
                    single: jest.fn().mockResolvedValue({ data: mockQuestion, error: null }),
                }),
            });

            mockFrom.mockReturnValue({ insert: insertMock });

            const result = await postQuestion(
                {
                    course_id: 'course-1',
                    title: 'Test Question',
                    body: 'This is a test body',
                },
                15 // Age
            );

            expect(result.success).toBe(true);
            expect(result.data).toEqual(mockQuestion);
            expect(mockFrom).toHaveBeenCalledWith('qa_questions');
        });

        it('should fail if content is invalid (empty)', async () => {
            const result = await postQuestion(
                {
                    course_id: 'course-1',
                    title: 'Test Question',
                    body: '', // Empty body
                },
                15
            );

            expect(result.success).toBe(false);
            expect(result.error).toContain('empty');
        });
    });

    describe('postReply', () => {
        it('should create a reply and trigger notification', async () => {
            // Mock data
            const mockReply = { id: 'r-1', body: 'Test reply' };
            const mockQuestion = {
                user_id: 'author-123', // Different from replier (user-123)
                title: 'Original Question',
                course_id: 'course-1',
            };
            const mockReplierProfile = { full_name: 'Test Replier' };

            // Mock chain for reply insert
            const insertMock = jest.fn().mockReturnValue({
                select: jest.fn().mockReturnValue({
                    single: jest.fn().mockResolvedValue({ data: mockReply, error: null }),
                }),
            });

            // Chain for fetching question details
            const selectQuestionMock = jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                    single: jest.fn().mockResolvedValue({ data: mockQuestion }),
                }),
            });

            // Chain for fetching replier profile
            const selectProfileMock = jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                    single: jest.fn().mockResolvedValue({ data: mockReplierProfile }),
                }),
            });

            // Adjust mockFrom to return different mocks based on table name
            mockFrom.mockImplementation((table: string) => {
                if (table === 'qa_replies') return { insert: insertMock };
                if (table === 'qa_questions') return { select: selectQuestionMock };
                if (table === 'profiles') return { select: selectProfileMock };
                return {};
            });

            const result = await postReply(
                {
                    question_id: 'q-1',
                    body: 'Test reply',
                },
                15
            );

            expect(result.success).toBe(true);
            expect(result.data).toEqual(mockReply);

            // Verify notification triggered
            expect(notifications.notifyQuestionReply).toHaveBeenCalledWith(
                'author-123',
                'Original Question',
                'Test Replier',
                '/courses/course-1/qa/q-1'
            );
        });

        it('should NOT trigger notification if replier is author', async () => {
            // Mock question where auth is same as replier
            const mockQuestion = {
                user_id: 'user-123', // Same as mockUser
                title: 'My Question',
            };

            const insertMock = jest.fn().mockReturnValue({
                select: jest.fn().mockReturnValue({
                    single: jest.fn().mockResolvedValue({ data: { id: 'r-2' }, error: null }),
                }),
            });

            const selectQuestionMock = jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                    single: jest.fn().mockResolvedValue({ data: mockQuestion }),
                }),
            });

            mockFrom.mockImplementation((table: string) => {
                if (table === 'qa_replies') return { insert: insertMock };
                if (table === 'qa_questions') return { select: selectQuestionMock };
                return {};
            });

            await postReply({ question_id: 'q-1', body: 'Self reply' }, 15);

            expect(notifications.notifyQuestionReply).not.toHaveBeenCalled();
        });
    });

    describe('markReplyHelpful', () => {
        it('should mark reply helpful and notify author', async () => {
            const mockQuestion = { user_id: 'user-123', title: 'My Question', course_id: 'c-1' };
            const mockRoles: any[] = []; // Not teacher
            const mockReply = { user_id: 'helper-456' };

            // Mock implementation logic
            // 1. Check permissions (is author)
            // 2. Update reply
            // 3. Update question
            // 4. Get reply details for notification

            const fromMock = jest.fn();
            mockSupabase.from = fromMock;

            // Setup complex mocking for sequential calls
            // Use mockImplementation to handle different tables/chains

            // Simplified approach for unit test readability:
            // We assume the permission check passes if we mock the question response correctly

            mockFrom.mockImplementation((table: any) => {
                console.error('DEBUG MOCK FROM (markReplyHelpful):', table);
                if (table === 'qa_questions') {
                    // Used for permission check AND update
                    const mockChain = {
                        select: jest.fn().mockReturnValue({
                            eq: jest.fn().mockReturnValue({
                                single: jest.fn().mockResolvedValue({ data: mockQuestion })
                            })
                        }),
                        update: jest.fn().mockReturnValue({
                            eq: jest.fn().mockResolvedValue({ error: null })
                        })
                    };
                    return mockChain;
                }
                if (table === 'profile_roles') {
                    console.error('DEBUG: Matched profile_roles');
                    return {
                        select: jest.fn().mockReturnValue({
                            eq: jest.fn().mockReturnValue({
                                is: jest.fn().mockResolvedValue({ data: mockRoles })
                            })
                        })
                    };
                }
                if (table === 'qa_replies') {
                    return {
                        update: jest.fn().mockReturnValue({
                            eq: jest.fn().mockResolvedValue({ error: null })
                        }),
                        select: jest.fn().mockReturnValue({
                            eq: jest.fn().mockReturnValue({
                                single: jest.fn().mockResolvedValue({ data: mockReply })
                            })
                        })
                    };
                }
                console.error('DEBUG: Unmatched table:', table);
                // Fallback to prevent crash
                return {
                    select: jest.fn().mockReturnThis(),
                    insert: jest.fn().mockReturnThis(),
                    update: jest.fn().mockReturnThis(),
                    eq: jest.fn().mockReturnThis(),
                    is: jest.fn().mockReturnThis(),
                    single: jest.fn().mockResolvedValue({ data: null })
                };
            });

            const result = await markReplyHelpful('r-1', 'q-1');
            if (!result.success) console.log('markReplyHelpful failed:', result.error);

            expect(result.success).toBe(true);
            expect(notifications.notifyReplyHelpful).toHaveBeenCalledWith(
                'helper-456',
                'My Question',
                '/courses/c-1/qa/q-1'
            );
        });
    });

    describe('upvoteContent', () => {
        it('should trigger notification on milestone', async () => {
            // Mock existing vote check (none)
            const selectVoteMock = jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                    eq: jest.fn().mockReturnValue({
                        eq: jest.fn().mockReturnValue({
                            single: jest.fn().mockResolvedValue({ data: null })
                        })
                    })
                })
            });

            // Mock insert
            const insertVoteMock = jest.fn().mockResolvedValue({ error: null });

            // Mock RPC
            mockRpc.mockResolvedValue({ data: null, error: null });

            // Mock question fetch for notification
            const mockQuestion = {
                user_id: 'author-999',
                title: 'Great Question',
                upvotes: 4, // 4 + 1 = 5 (milestone)
                course_id: 'c-1'
            };

            const selectQuestionMock = jest.fn().mockReturnValue({
                select: jest.fn().mockReturnValue({
                    eq: jest.fn().mockReturnValue({
                        single: jest.fn().mockResolvedValue({ data: mockQuestion })
                    })
                })
            });

            mockFrom.mockImplementation((table: string) => {
                if (table === 'qa_votes') return { select: selectVoteMock, insert: insertVoteMock };
                if (table === 'qa_questions') return selectQuestionMock;
                return {};
            });

            const result = await upvoteContent('question', 'q-1');
            if (!result.success) console.log('upvoteContent failed:', result.error);

            expect(result.success).toBe(true);
            expect(notifications.notifyQuestionUpvote).toHaveBeenCalledWith(
                'author-999',
                'Great Question',
                5,
                '/courses/c-1/qa/q-1'
            );
        });
    });
    describe('flagContent', () => {
        it('should flag content and notify (mock logic)', async () => {
            // Mock check existing flag (none)
            // AND Mock auto-flag logic (count < 3)
            const selectFlagMock = jest.fn().mockImplementation((columns) => {
                if (columns === 'id') {
                    // Existing flag check: 3 eqs + is + single
                    return {
                        eq: jest.fn().mockReturnValue({
                            eq: jest.fn().mockReturnValue({
                                eq: jest.fn().mockReturnValue({
                                    is: jest.fn().mockReturnValue({
                                        single: jest.fn().mockResolvedValue({ data: null })
                                    })
                                })
                            })
                        })
                    };
                } else {
                    // Count check: 2 eqs + is
                    // select('*', { count: ... })
                    return {
                        eq: jest.fn().mockReturnValue({
                            eq: jest.fn().mockReturnValue({
                                is: jest.fn().mockResolvedValue({ data: [], count: 0 })
                            })
                        })
                    };
                }
            });

            const insertFlagMock = jest.fn().mockResolvedValue({ error: null });

            mockFrom.mockImplementation((table: string) => {
                console.log('DEBUG MOCK FROM:', table);
                if (table === 'qa_flags') return { select: selectFlagMock, insert: insertFlagMock };
                return {};
            });

            const result = await flagContent({
                flaggable_type: 'question',
                flaggable_id: 'q-bad',
                reason: 'spam'
            });
            if (!result.success) console.log('flagContent failed:', result.error);

            expect(result.success).toBe(true);
            // Verify insert called
            expect(insertFlagMock).toHaveBeenCalled();
            // TODO: Notification test currently commented out in implementation or implemented?
            // In implementation: // await notifyContentFlagged(...)
        });
    });
});
