import { act, fireEvent } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { Tonedeaf } from '~/features/Tonedeaf';
import { logout } from '~/service/AuthService';
import { renderWithProviders } from '~/test/testUtils';
import { getTopTracks } from '~/util/SpotifyUtil';

afterEach(async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 204 })));
    await act(() => logout());
    vi.unstubAllGlobals();
    window.localStorage.clear();
});

test('legal documents are linked and a new connection requires agreement', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 401 })));
    const screen = renderWithProviders(<Tonedeaf />);
    const signIn = await screen.findByRole('button', { name: 'Sign in with Spotify' });
    const changeAccount = screen.getByRole('button', { name: 'Change account' });

    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy.html');
    expect(screen.getByRole('link', { name: 'Terms of Use' })).toHaveAttribute('href', '/terms.html');
    expect(signIn).toBeDisabled();
    expect(changeAccount).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox', { name: 'I agree to the Terms of Use' }));
    expect(signIn).toBeEnabled();
    expect(changeAccount).toBeEnabled();
});

test('a restored session requests agreement before showing Spotify data', async () => {
    const fetchAuth = vi.fn(async () => Response.json({
        sessionId: 'returning-session',
        accessToken: 'fixture-token',
        expiresAt: Date.now() + 3600_000,
    }));
    vi.stubGlobal('fetch', fetchAuth);
    const screen = renderWithProviders(<Tonedeaf />);
    const continueButton = await screen.findByRole('button', { name: 'Continue to Tonedeaf' });

    expect(continueButton).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Disconnect Spotify' })).toBeEnabled();
    expect(getTopTracks).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('checkbox', { name: 'I agree to the Terms of Use' }));
    fireEvent.click(continueButton);
    expect(await screen.findByText('Long term track 2')).toBeInTheDocument();
    expect(window.localStorage.getItem('tonedeaf-accepted-terms')).toBe('2027-01-07');

    fetchAuth.mockResolvedValueOnce(new Response(null, { status: 204 }));
    fireEvent.click(screen.getByRole('button', { name: 'Disconnect Spotify' }));
    expect(await screen.findByRole('button', { name: 'Sign in with Spotify' })).toBeDisabled();
    expect(fetchAuth).toHaveBeenLastCalledWith('/api/auth/logout', expect.objectContaining({
        body: JSON.stringify({ sessionId: 'returning-session' }),
    }));
});
