const periods = [
    { label: 'Long term', genres: ['indie rock', 'dream pop'] },
    { label: 'Six months', genres: ['jazz', 'soul'] },
    { label: 'One month', genres: ['ambient', 'electronic'] },
];

const artists = periods.map(({ label, genres }, index) => [
    {
        id: `artist-${index}-1`,
        name: `${label} artist`,
        type: 'artist' as const,
        uri: `spotify:artist:fixture-${index}-1`,
        images: [],
        genres,
        external_urls: { spotify: null },
        followers: { href: null, total: 0 },
        href: null,
        popularity: 0,
    },
    {
        id: `artist-${index}-2`,
        name: `${label} guest artist`,
        type: 'artist' as const,
        uri: `spotify:artist:fixture-${index}-2`,
        images: [],
        genres: [genres[0]],
        external_urls: { spotify: null },
        followers: { href: null, total: 0 },
        href: null,
        popularity: 0,
    },
]);

const tracks = periods.map(({ label }, index) => artists[index].map((artist, rank) => ({
    id: `track-${index}-${rank}`,
    name: `${label} track ${rank + 1}`,
    type: 'track' as const,
    uri: `spotify:track:fixture-${index}-${rank}`,
    artists: [artist],
    album: { images: [], release_date: '2020', uri: `spotify:album:fixture-${index}` },
    popularity: 25,
})));

const features = tracks.map((list) => list.map((track, index) => ({
    id: track.id,
    uri: track.uri,
    type: 'audio_features' as const,
    track_href: '',
    analysis_url: '',
    duration_ms: 180000,
    tempo: 90 + index * 15,
    time_signature: 4,
    key: 0,
    mode: 1,
    loudness: -8,
    acousticness: 0.2,
    danceability: 0.7,
    energy: 0.5,
    instrumentalness: 0.1,
    liveness: 0.1,
    speechiness: 0.05,
    valence: 0.6,
})));

export const spotifyFixtures = {
    artists,
    tracks,
    features,
    genres: periods.map(({ genres }) => ['all', ...genres]),
};
