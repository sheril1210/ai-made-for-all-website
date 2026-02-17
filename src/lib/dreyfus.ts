/**
 * Dreyfus Progression Utilities
 * (Restored for frontend compatibility)
 */

export interface DreyfusStageInfo {
    name: string;
    emoji: string;
    description: string;
    order: number;
}

export const DREYFUS_STAGES: Record<string, DreyfusStageInfo> = {
    beginner: { name: 'Beginner', emoji: '🌱', description: 'Getting started', order: 1 },
    intermediate: { name: 'Intermediate', emoji: '🌿', description: 'Building skills', order: 2 },
    competent: { name: 'Competent', emoji: '🌳', description: 'Advanced knowledge', order: 3 },
    proficient: { name: 'Proficient', emoji: '🏆', description: 'Expert level', order: 4 },
    expert: { name: 'Expert', emoji: '⭐', description: 'Master level', order: 5 },
};

/**
 * Format Dreyfus stage for display
 */
export function formatDreyfusStage(stage: string): string {
    const stageInfo = DREYFUS_STAGES[stage];
    if (!stageInfo) return stage;

    return `${stageInfo.emoji} ${stageInfo.name}`;
}
