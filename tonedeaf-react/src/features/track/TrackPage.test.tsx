import { test, expect, vi } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { renderWithProviders } from '~/test/testUtils';
import { spotifyFixtures } from '~/test/spotifyFixtures';
import { TrackPage } from '~/features/track/TrackPage';
import { Config } from '~/util/Config';
import { createPlaylist, getFeatures, SpotifyAccessDeniedError } from '~/util/SpotifyUtil';

/**
 * Verifies the TrackPage renders the Track grid with the expected number of
 * items and that toggling the time-range control (for example from 'All Time'
 * to '6 Months') does not change the number of rendered Track items.
 */
test('Track page loads Track grid by default (1 month)', async () => {
    const screen = renderWithProviders(<TrackPage />);

    const timeFrameIndex = Config.TIME_FRAME_INDEX;
    const grid = await screen.findByTestId(`grid-${timeFrameIndex}`);
    expect(grid).toBeInTheDocument();
    expect(grid.childNodes.length).toBe(spotifyFixtures.tracks[timeFrameIndex].length);
});

test('Track page loads Track grid for 6 months', async () => {
    const screen = renderWithProviders(<TrackPage />);

    const timeFrameIndex = 1;
    fireEvent.click(screen.getByText(Config.TIME_OPTIONS[timeFrameIndex]));
    const grid = await screen.findByTestId(`grid-${timeFrameIndex}`);
    expect(grid.childNodes.length).toBe(spotifyFixtures.tracks[timeFrameIndex].length);
});

test('Track page loads Track grid for long term', async () => {
    const screen = renderWithProviders(<TrackPage />);

    const timeFrameIndex = 0;
    fireEvent.click(screen.getByText(Config.TIME_OPTIONS[timeFrameIndex]));
    const grid = await screen.findByTestId(`grid-${timeFrameIndex}`);
    expect(grid.childNodes.length).toBe(spotifyFixtures.tracks[timeFrameIndex].length);
});

/**
 * Verifies the TrackPage properly toggles to a list view (via the 'List'
 * control) and keeps the same number of items before and after changing the
 * time-range.
 */
test('Track page loads Track list for default', async () => {
    const screen = renderWithProviders(<TrackPage />);

    const timeFrameIndex = Config.TIME_FRAME_INDEX;
    fireEvent.click(screen.getByText(Config.VIEW_OPTIONS[1]));
    fireEvent.click(screen.getByText(Config.TIME_OPTIONS[timeFrameIndex]));
    const list = await screen.findByTestId(`list-${timeFrameIndex}`);
    expect(list).toBeInTheDocument();
    expect(list.childNodes.length).toBe(spotifyFixtures.tracks[timeFrameIndex].length);
});

test('Track page loads Track list for 6 months', async () => {
    const screen = renderWithProviders(<TrackPage />);

    const timeFrameIndex = 1;
    fireEvent.click(screen.getByText(Config.VIEW_OPTIONS[1]));
    fireEvent.click(screen.getByText(Config.TIME_OPTIONS[timeFrameIndex]));
    const list = await screen.findByTestId(`list-${timeFrameIndex}`);
    expect(list).toBeInTheDocument();
    expect(list.childNodes.length).toBe(spotifyFixtures.tracks[timeFrameIndex].length);
});

test('Track page loads Track list for long term', async () => {
    const screen = renderWithProviders(<TrackPage />);

    const timeFrameIndex = 0;
    fireEvent.click(screen.getByText(Config.VIEW_OPTIONS[1]));
    fireEvent.click(screen.getByText(Config.TIME_OPTIONS[timeFrameIndex]));
    const list = await screen.findByTestId(`list-${timeFrameIndex}`);
    expect(list).toBeInTheDocument();
    expect(list.childNodes.length).toBe(spotifyFixtures.tracks[timeFrameIndex].length);
});

test('denied Audio Features leave ranked tracks and playlist creation available', async () => {
    vi.mocked(getFeatures).mockRejectedValueOnce(new SpotifyAccessDeniedError('Audio features denied'));
    const screen = renderWithProviders(<TrackPage />);
    await screen.findByTestId('grid-2');
    expect(getFeatures).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText('List'));
    expect(await screen.findByText('Track attributes are unavailable from Spotify.')).toBeInTheDocument();
    expect(screen.getByText(/One month track 1/)).toBeInTheDocument();
    expect(screen.queryByText('Show Attributes')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Create Playlist'));
    expect(createPlaylist).toHaveBeenCalledWith('fixture-account', 'tonedeaf top tracks', spotifyFixtures.tracks[2]);
});

test('track attributes stay with the correct track when Spotify omits or reorders entries', async () => {
    const [, second] = spotifyFixtures.features[2];
    vi.mocked(getFeatures).mockResolvedValueOnce([second, null]);

    const screen = renderWithProviders(<TrackPage />);
    fireEvent.click(screen.getByText('List'));
    const attributes = await screen.findByRole('button', { name: 'Show Attributes' });
    expect(attributes.closest('.track-card')).toHaveTextContent('One month track 2');
});
