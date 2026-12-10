import { vi } from 'vitest';
import { spotifyFixtures } from '~/test/spotifyFixtures';

// Feature tests use synthetic Spotify responses without making network requests.
vi.mock('~/util/SpotifyUtil', async (importOriginal) => {
    const original = await importOriginal();
    return {
        ...original,
        getProfile: vi.fn(async () => ({ id: 'fixture-account' })),
        getTopArtists: vi.fn(async (timeFrameIndex) => spotifyFixtures.artists[timeFrameIndex]),
        getTopTracks: vi.fn(async (timeFrameIndex) => spotifyFixtures.tracks[timeFrameIndex]),
        getFeatures: vi.fn(async (ids) => spotifyFixtures.features.flat().filter((feature) => ids.includes(feature.id))),
        getGenreSeeds: vi.fn(async () => ['jazz', 'rock']),
        getNowPlaying: vi.fn(async () => null),
        getRecentTracks: vi.fn(async () => []),
        getAttributeRecs: vi.fn(async () => []),
        getSearchRecs: vi.fn(async () => []),
        search: vi.fn(async () => []),
        createPlaylist: vi.fn(async () => ({ snapshot_id: 'fixture-playlist' })),
    };
});
