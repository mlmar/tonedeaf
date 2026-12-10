import { fireEvent } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { ScopePage } from '~/features/scope/ScopePage';
import { renderWithProviders } from '~/test/testUtils';
import { getNowPlaying, getSearchRecs, SpotifyAccessDeniedError } from '~/util/SpotifyUtil';

test('Scope handles a denied Now Playing recommendation and returns to search', async () => {
    vi.mocked(getNowPlaying).mockResolvedValue({
        title: 'Synthetic track',
        artists: ['Synthetic artist'],
        image: null,
        duration: 180000,
        progress: 1000,
        url: null,
        playing: true,
        artistID: 'fixture-artist',
        trackID: 'fixture-track',
    });
    vi.mocked(getSearchRecs).mockRejectedValueOnce(new SpotifyAccessDeniedError('Recommendations denied'));
    const screen = renderWithProviders(<ScopePage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Find More Like This' }));

    expect(await screen.findByText('Spotify recommendations are unavailable.')).toBeInTheDocument();
    expect(getSearchRecs).toHaveBeenCalledWith(['fixture-artist'], ['fixture-track']);

    fireEvent.click(screen.getByText('Search'));
    expect(screen.getByPlaceholderText('Search for Artists')).toBeInTheDocument();
});
