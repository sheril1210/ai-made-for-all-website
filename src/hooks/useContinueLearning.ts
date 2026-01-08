import { useQuery } from '@tanstack/react-query';
import { getContinueLearningNode } from '@/lib/api/modules';

export function useContinueLearning(userId: string) {
    return useQuery({
        queryKey: ['continue-learning', userId],
        queryFn: () => getContinueLearningNode(userId),
        enabled: !!userId,
    });
}
