import { expect, test, vi } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { Summary } from '~/features/summary/Summary';
import { useTonedeafStore } from '~/hooks/useTonedeafStore';
import { spotifyFixtures } from '~/test/spotifyFixtures';
import { renderWithProviders } from '~/test/testUtils';
import { Config } from '~/util/Config';
import { getFeatures } from '~/util/SpotifyUtil';

test('Summary keeps rankings, the genre count, and genre navigation without calculated stats', async () => {
    const screen = renderWithProviders(<Summary />);
    const [top, next] = spotifyFixtures.tracks[0];

    expect(await screen.findByText(next.name)).toBeInTheDocument();
    expect(screen.getAllByText(top.name)).toHaveLength(2);
    expect(screen.getByText(/genres tagged on your top artists/)).toHaveTextContent('2 genres tagged on your top artists');
    expect(screen.queryByText(/%|beats per minute|song length|popularity/i)).not.toBeInTheDocument();
    expect(vi.mocked(getFeatures)).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText('indie rock'));
    expect(useTonedeafStore.getState()).toMatchObject({
        navIndex: Config.NAV_INDEX.ARTISTS,
        artistGenre: 'indie rock',
        artistTimeFrameIndex: 0,
    });
});
