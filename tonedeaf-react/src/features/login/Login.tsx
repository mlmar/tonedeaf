import { useState } from 'react';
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
    const [agreed, setAgreed] = useState(false);

    function connect(url: string) {
        onAcceptTerms();
        window.location.assign(url);
    }

    function renderActions() {
        if (logoutFailed) {
            return (
                <>
                    <p role='alert'>Tonedeaf couldn’t disconnect your Spotify account.</p>
                    <button className='text-btn medium' onClick={onRetry}>Retry disconnect</button>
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

        return (
            <>
                {authError && <p role='alert'>Spotify sign-in couldn’t be completed. Try signing in again.</p>}
                {onDisconnect && <p>Review the terms to continue using Tonedeaf.</p>}
                <label className='terms-acceptance'>
                    <input type='checkbox' checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
                    I agree to the Terms of Use
                </label>
                {onDisconnect ? (
                    <>
                        <button className='login-btn large' disabled={!agreed} onClick={onAcceptTerms}>
                            Continue to Tonedeaf
                        </button>
                        <button className='text-btn medium' onClick={onDisconnect}>Disconnect Spotify</button>
                    </>
                ) : (
                    <>
                        <button className='login-btn large' disabled={!agreed} onClick={() => connect(LOGIN_URL)}>
                            Sign in with Spotify
                        </button>
                        <button className='text-btn medium' disabled={!agreed} onClick={() => connect(CHANGE_USER_URL)}>
                            Change account
                        </button>
                    </>
                )}
            </>
        );
    }

    return (
        <div className='login'>
            <div className='primary flex-col'>
                <h1 className='super'>tonedeaf</h1>
                <div className='legal-links'>
                    <a href='/privacy.html' target='_blank' rel='noreferrer'>Privacy Policy</a>
                    <a href='/terms.html' target='_blank' rel='noreferrer'>Terms of Use</a>
                </div>
                {renderActions()}
            </div>
            <div className='info flex-col'>
                <label className='tiny'>This application is not developed by or affiliated with Spotify AB.</label>
                <label className='tiny'>Developed using Spotify Web API.</label>
            </div>
        </div>
    );
};
