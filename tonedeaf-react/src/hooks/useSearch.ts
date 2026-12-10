import { useQuery } from '@tanstack/react-query';
import { search } from '~/util/SpotifyUtil';

export function useSearch(query: string, searchIndex: number, delay = 500) {
    const { data, isLoading } = useQuery({
        queryKey: ['search', query, searchIndex],
        enabled: query.trim() !== '',
        staleTime: Infinity,
        queryFn: async ({ signal }) => {
            await new Promise<void>((resolve, reject) => {
                const timer = window.setTimeout(() => {
                    signal.removeEventListener('abort', cancel);
                    resolve();
                }, delay);

                function cancel() {
                    window.clearTimeout(timer);
                    reject(signal.reason);
                }

                signal.addEventListener('abort', cancel, { once: true });
            });
            signal.throwIfAborted();
            return search(query, searchIndex);
        },
    });

    return { data, isLoading };
}
