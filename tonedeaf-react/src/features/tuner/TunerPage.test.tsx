import { fireEvent } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { TunerPage } from '~/features/tuner/TunerPage';
import { renderWithProviders } from '~/test/testUtils';
import { getAttributeRecs, getGenreSeeds, SpotifyAccessDeniedError } from '~/util/SpotifyUtil';

test('Tuner reports denied genre seeds', async () => {
    vi.mocked(getGenreSeeds).mockRejectedValueOnce(new SpotifyAccessDeniedError('Genre seeds denied'));
    const screen = renderWithProviders(<TunerPage />);

    expect(await screen.findByText('Spotify genre recommendations are unavailable.')).toBeInTheDocument();
});

test('Tuner reports denied recommendations after genre selection', async () => {
    vi.mocked(getAttributeRecs).mockRejectedValueOnce(new SpotifyAccessDeniedError('Recommendations denied'));
    const screen = renderWithProviders(<TunerPage />);

    fireEvent.click(await screen.findByRole('button', { name: 'jazz' }));
    fireEvent.click(screen.getByText('Recommendations'));

    expect(await screen.findByText('Spotify recommendations are unavailable.')).toBeInTheDocument();
    expect(screen.queryByText('No results found')).not.toBeInTheDocument();
});
