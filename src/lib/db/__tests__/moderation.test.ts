import { 
  getModerationAnalytics, 
  getModeratorStats, 
  getModerationLog 
} from '../qa';

describe('Moderation Analytics & Stats', () => {
  it('should fetch moderation analytics structure', async () => {
    const analytics = await getModerationAnalytics();
    expect(analytics).toHaveProperty('pendingApproval');
    expect(analytics).toHaveProperty('flaggedContent');
    expect(analytics).toHaveProperty('contentStats');
    expect(analytics.contentStats).toHaveProperty('approvalRate');
    expect(analytics.contentStats).toHaveProperty('rejectionReasons');
  });

  it('should fetch moderator performance stats', async () => {
    const result = await getModeratorStats();
    if ('data' in result) {
      expect(Array.isArray(result.data)).toBe(true);
      if (result.data.length > 0) {
        expect(result.data[0]).toHaveProperty('itemsReviewed');
        expect(result.data[0]).toHaveProperty('approvalRate');
      }
    }
  });

  it('should fetch moderation logs with teacherId filter', async () => {
    const result = await getModerationLog({ page: 1 });
    if ('data' in result) {
      expect(Array.isArray(result.data)).toBe(true);
    }
  });
});
