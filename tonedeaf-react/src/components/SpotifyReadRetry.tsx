import { useState, type ReactNode } from 'react';
import { SessionUnavailableError } from '~/service/AuthService';
import { SpotifyAccessDeniedError } from '~/util/SpotifyUtil';

type SpotifyReadRetryProps = {
    error: unknown;
    isFetching: boolean;
    onRetry: (options: { cancelRefetch: boolean }) => Promise<unknown>;
    fallback?: ReactNode;
    deniedMessage?: string;
    failureMessage?: string;
};

export function SpotifyReadRetry({
    error,
    isFetching,
    onRetry,
    fallback,
    deniedMessage,
    failureMessage,
}: SpotifyReadRetryProps) {
    // Keep the current explanation visible while the query clears its error.
    const [retryMessage, setRetryMessage] = useState<string>();
    const denied = error instanceof SpotifyAccessDeniedError && deniedMessage;

    if (denied) {
        return <p className='panel' role='status' data-html2canvas-ignore>{deniedMessage}</p>;
    }

    let message = retryMessage;
    if (error instanceof SessionUnavailableError) {
        message = 'Tonedeaf couldn’t refresh your Spotify session.';
    } else if (error) {
        message = failureMessage ?? retryMessage;
    }

    if (!message) {
        return fallback;
    }

    async function retry() {
        setRetryMessage(message);
        try {
            await onRetry({ cancelRefetch: false });
        } finally {
            setRetryMessage(undefined);
        }
    }

    return (
        <div className='panel' data-html2canvas-ignore>
            <p role='status'>{message}</p>
            <button
                type='button'
                className='text-btn medium'
                disabled={isFetching || Boolean(retryMessage)}
                onClick={() => void retry()}
            >
                Try again
            </button>
        </div>
    );
}
