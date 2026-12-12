import { useQuery } from '@tanstack/react-query';
import { Config } from '~/util/Config';
import {
    countGenres,
    getFeatures,
    getGenreSeeds,
    getNowPlaying,
    getProfile,
    getRecentTracks,
    getTopArtists,
    getTopTracks,
} from '~/util/SpotifyUtil';

const QUERY_CONFIG = {
    staleTime: Infinity,
};

export function useUserInfo() {
    const { data } = useQuery({
        ...QUERY_CONFIG,
        queryKey: ['user-info'],
        queryFn: getProfile,
    });
    return data;
}

export function useNowPlaying(interval = 10000) {
    const { data } = useQuery({
        queryKey: ['now-playing'],
        queryFn: getNowPlaying,
        refetchInterval: interval,
    });
    return data;
}

export function useArtistsAndGenres(timeFrameIndex: number, genre: string | null = Config.GENRE) {
    const { data, error, isFetching, refetch } = useQuery({
        ...QUERY_CONFIG,
        queryKey: ['artists', timeFrameIndex],
        queryFn: () => getTopArtists(timeFrameIndex),
    });

    // Rank before filtering to keep each artist's original position in the list.
    const artists = data?.map((artist, i) => ({ ...artist, rank: i + 1 }))
        .filter((artist) => genre !== null && (genre === Config.GENRE || artist.genres?.includes(genre)));

    return {
        artists,
        genres: data ? countGenres(data) : [],
        error,
        isFetching,
        refetch,
    };
}

export function useTopTracks(timeFrameIndex: number) {
    return useQuery({
        ...QUERY_CONFIG,
        queryKey: ['tracks', timeFrameIndex],
        queryFn: () => getTopTracks(timeFrameIndex),
    });
}

export function useAudioFeatures(tracks: readonly { id: string }[] | undefined, enabled: boolean) {
    const ids = tracks?.map((track) => track.id) ?? [];

    return useQuery({
        ...QUERY_CONFIG,
        queryKey: ['audio-features', ids],
        queryFn: () => getFeatures(ids),
        enabled: enabled && ids.length > 0,
        select: (features) => {
            const featuresById = new Map<string, SpotifyApi.AudioFeaturesObject>();
            for (const feature of features) {
                if (feature) {
                    featuresById.set(feature.id, feature);
                }
            }
            return featuresById;
        },
    });
}

export function useRecent() {
    return useQuery({
        ...QUERY_CONFIG,
        queryKey: ['recent'],
        queryFn: getRecentTracks,
    });
}

export function useGenreSeeds() {
    return useQuery({
        ...QUERY_CONFIG,
        queryKey: ['genre-seeds'],
        queryFn: getGenreSeeds,
    });
}
