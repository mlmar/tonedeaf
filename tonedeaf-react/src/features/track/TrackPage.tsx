import { useAudioFeatures, useTopTracks, useUserInfo } from '~/hooks/SpotifyHooks.ts';
import { createPlaylist } from '~/util/SpotifyUtil.js';

import { Options } from '~/components/Options';
import { ImageWrapper } from '~/components/ImageWrapper';
import { TrackCard } from './TrackCard';

import { Load } from '~/components/Load';
import { SpotifyReadRetry } from '~/components/SpotifyReadRetry';

import { Config } from '~/util/Config.js';
import { useTrackViewState } from '~/hooks/useTrackViewState.js';
import { useTonedeafStore } from '~/hooks/useTonedeafStore.js';
import type { ImageExportProps } from '~/hooks/useDownload';

/*
  Display user's top tracks from a selected time range
*/
export const TrackPage = ({ onDownloadClick = null, exportRef = null }: ImageExportProps) => {
    const userInfo = useUserInfo();
    const setAlertText = useTonedeafStore((state) => state.setAlertText);

    const {
        trackTimeFrameIndex: timeFrameIndex,
        trackViewIndex: viewIndex,
        setTrackTimeFrameIndex: setTimeFrameIndex,
        setTrackViewIndex: setViewIndex,
    } = useTrackViewState();
    const { data: tracks, error, isFetching, refetch } = useTopTracks(timeFrameIndex);
    const audioFeatures = useAudioFeatures(tracks, viewIndex === 1);

    const handleCreatePlaylist = async () => {
        if (!userInfo || !tracks) {
            return;
        }

        const response = await createPlaylist(userInfo.id, 'tonedeaf top tracks', tracks);
        if (response) {
            setAlertText(Config.STATUS_MESSAGE.PLAYLIST_CREATED);
        }
    };

    // if an tracks's image is pressed in the grid view, display location of track in list view
    const handleTrackClick = () => {
        setViewIndex(1);
    };

    const getView = () => {
        switch (viewIndex) {
            default: // display grid view by default
                return (
                    <div className='images' ref={exportRef} data-testid={`grid-${timeFrameIndex}`}>
                        {tracks?.map((track, i) => (
                            <ImageWrapper
                                src={track?.album?.images?.[0]?.url}
                                title={i + 1 + '. ' + track?.name}
                                url={'#' + track?.name + (i + 1)}
                                onClick={handleTrackClick}
                                key={track?.name + i}
                            />
                        ))}
                    </div>
                );
            case 1: // display list view
                return (
                    <div className='cards' ref={exportRef} data-testid={`list-${timeFrameIndex}`}>
                        {tracks?.map((track, i) => (
                            <TrackCard
                                track={{ ...track, rank: i + 1 }}
                                features={audioFeatures.data?.get(track.id)}
                                key={track?.name + i}
                            />
                        ))}
                    </div>
                );
            case 2: // display stats
                return <></>;
        }
    };

    return (
        <div className='page'>
            <header className='flex flex-wrap mobile-flex'>
                <Options
                    title='Your Top Tracks'
                    options={Config.TIME_OPTIONS}
                    onClick={setTimeFrameIndex}
                    index={timeFrameIndex}
                />
                <Options title='View' options={Config.VIEW_OPTIONS} onClick={setViewIndex} index={viewIndex} />
                {viewIndex === 0 && (
                    <Options
                        title='Share'
                        className='mobile-share-options'
                        options={Config.DOWNLOAD_OPTIONS}
                        onClick={onDownloadClick}
                    />
                )}
                {(viewIndex === 0 || viewIndex === 1) && (
                    <Options title='Like These Tracks?' options={['Create Playlist']} onClick={handleCreatePlaylist} />
                )}
            </header>
            {tracks && getView()}
            {viewIndex === 1 && (
                <SpotifyReadRetry
                    key={timeFrameIndex}
                    error={audioFeatures.error}
                    isFetching={audioFeatures.isFetching}
                    onRetry={audioFeatures.refetch}
                    deniedMessage='Track attributes are unavailable from Spotify.'
                    failureMessage='Tonedeaf couldn’t load track attributes.'
                />
            )}
            <SpotifyReadRetry
                key={`tracks-${timeFrameIndex}`}
                error={error}
                isFetching={isFetching}
                onRetry={refetch}
                fallback={!tracks && <Load />}
            />
        </div>
    );
};
