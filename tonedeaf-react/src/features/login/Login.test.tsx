import { act, fireEvent } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { Tonedeaf } from '~/features/Tonedeaf';
import { logout } from '~/service/AuthService';
import { renderWithProviders } from '~/test/testUtils';
import { getTopTracks } from '~/util/SpotifyUtil';

const acceptanceKey = 'tonedeaf-accepted-terms';
const termsVersion = '2027-01-07';

function mockRestoredSession(sessionId: string) {
    const fetchAuth = vi.fn(async () => Response.json({
        sessionId,
        accessToken: 'fixture-token',
        expiresAt: Date.now() + 3600_000,
    }));
    vi.stubGlobal('fetch', fetchAuth);
    return fetchAuth;
}

afterEach(async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 204 })));
    await act(() => logout());
    vi.unstubAllGlobals();
    window.localStorage.clear();
});

test('both sign-in actions describe the agreement and link the legal documents', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 401 })));
    const screen = renderWithProviders(<Tonedeaf />);

    const signIn = await screen.findByRole('button', { name: 'Sign in with Spotify' });
    const changeAccount = screen.getByRole('button', { name: 'Change account' });
    const agreement = /By choosing Sign in with Spotify or Change account\s*, you agree to the Terms of Use\s*\.\s*See the Privacy Policy\s*\./;

    expect(signIn).toBeEnabled();
    expect(changeAccount).toBeEnabled();
    expect(signIn).toHaveAccessibleDescription(agreement);
    expect(changeAccount).toHaveAccessibleDescription(agreement);
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(window.localStorage.getItem(acceptanceKey)).toBeNull();

    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy.html');
    expect(screen.getByRole('link', { name: 'Terms of Use' })).toHaveAttribute('href', '/terms.html');
});

test('a restored session requests agreement before showing Spotify data', async () => {
    const fetchAuth = mockRestoredSession('returning-session');
    const screen = renderWithProviders(<Tonedeaf />);

    const continueButton = await screen.findByRole('button', { name: 'Continue to Tonedeaf' });

    expect(continueButton).toHaveAccessibleDescription(
        /By choosing Continue to Tonedeaf\s*, you agree to the Terms of Use\s*\.\s*See the Privacy Policy\s*\./,
    );
    expect(getTopTracks).not.toHaveBeenCalled();

    fireEvent.click(continueButton);

    expect(await screen.findByText('Long term track 2')).toBeInTheDocument();
    expect(window.localStorage.getItem(acceptanceKey)).toBe(termsVersion);

    fetchAuth.mockResolvedValueOnce(new Response(null, { status: 204 }));
    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));

    expect(await screen.findByRole('button', { name: 'Sign in with Spotify' })).toBeEnabled();
    expect(fetchAuth).toHaveBeenLastCalledWith('/api/auth/logout', expect.objectContaining({
        body: JSON.stringify({ sessionId: 'returning-session' }),
    }));
});

test('a restored session can retry logout without accepting the terms', async () => {
    const fetchAuth = mockRestoredSession('retry-session');
    const screen = renderWithProviders(<Tonedeaf />);
    const logoutButton = await screen.findByRole('button', { name: 'Logout' });

    fetchAuth.mockResolvedValueOnce(new Response(null, { status: 503 }));
    fireEvent.click(logoutButton);

    const retryButton = await screen.findByRole('button', { name: 'Retry logout' });
    expect(screen.getByRole('alert')).toHaveTextContent('Tonedeaf couldn’t log you out.');
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Terms of Use' })).toBeVisible();

    fetchAuth.mockResolvedValueOnce(new Response(null, { status: 204 }));
    fireEvent.click(retryButton);

    expect(await screen.findByRole('button', { name: 'Sign in with Spotify' })).toBeEnabled();
    expect(window.localStorage.getItem(acceptanceKey)).toBeNull();
    expect(getTopTracks).not.toHaveBeenCalled();
});

test('a restored session with current acceptance goes straight to Summary', async () => {
    mockRestoredSession('accepted-session');
    window.localStorage.setItem(acceptanceKey, termsVersion);

    const screen = renderWithProviders(<Tonedeaf />);

    expect(await screen.findByText('Long term track 2')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Continue to Tonedeaf' })).not.toBeInTheDocument();
});
