import { useId } from 'react';
import { CHANGE_USER_URL, LOGIN_URL } from '~/util/System';

type LoginProps = {
    authError: boolean;
    sessionUnavailable: boolean;
    logoutFailed: boolean;
    onRetry: () => void;
    onAcceptTerms: () => void;
    onDisconnect?: () => void;
};

export const Login = ({
    authError,
    sessionUnavailable,
    logoutFailed,
    onRetry,
    onAcceptTerms,
    onDisconnect,
}: LoginProps) => {
    const agreementId = useId();
    const showAgreement = !logoutFailed && !sessionUnavailable;
    const agreementActions = onDisconnect ? 'Continue to Tonedeaf' : 'Sign in with Spotify or Change account';
    const termsLink = <a href='/terms.html' target='_blank' rel='noreferrer'>Terms of Use</a>;
    const privacyLink = <a href='/privacy.html' target='_blank' rel='noreferrer'>Privacy Policy</a>;

    function connect(url: string) {
        // Persist acceptance before handing off to Spotify.
        onAcceptTerms();
        window.location.assign(url);
    }

    function renderActions() {
        if (logoutFailed) {
            return (
                <>
                    <p role='alert'>Tonedeaf couldn’t log you out.</p>
                    <button className='text-btn medium' onClick={onRetry}>Retry logout</button>
                </>
            );
        }

        if (sessionUnavailable) {
            return (
                <>
                    <p role='alert'>Tonedeaf couldn’t check your Spotify session.</p>
                    <button className='text-btn medium' onClick={onRetry}>Try again</button>
                </>
            );
        }

        // A restored session can be ended without accepting the terms.
        if (onDisconnect) {
            return (
                <>
                    <button className='login-btn large' aria-describedby={agreementId} onClick={onAcceptTerms}>
                        Continue to Tonedeaf
                    </button>
                    <button className='text-btn medium' onClick={onDisconnect}>Logout</button>
                </>
            );
        }

        return (
            <>
                <button className='login-btn large' aria-describedby={agreementId} onClick={() => connect(LOGIN_URL)}>
                    Sign in with Spotify
                </button>
                <button className='text-btn medium' aria-describedby={agreementId} onClick={() => connect(CHANGE_USER_URL)}>
                    Change account
                </button>
            </>
        );
    }

    return (
        <div className='login'>
            <div className='primary flex-col'>
                <h1 className='super'>tonedeaf</h1>
                {showAgreement && authError && <p role='alert'>Spotify sign-in couldn’t be completed. Try signing in again.</p>}
                {renderActions()}
                {showAgreement ? (
                    <p className='legal-links' id={agreementId}>
                        By choosing {agreementActions}, you agree to the {termsLink}.
                        <br />
                        See the {privacyLink}.
                    </p>
                ) : (
                    <p className='legal-links'>{termsLink} · {privacyLink}</p>
                )}
            </div>
            <div className='info flex-col'>
                <label className='tiny'>This application is not developed by or affiliated with Spotify AB.</label>
                <label className='tiny'>Developed using Spotify Web API.</label>
            </div>
        </div>
    );
};
