import { useTopTracks } from '~/hooks/SpotifyHooks';
import { SpotifyReadRetry } from '~/components/SpotifyReadRetry';
import { ImageWrapper } from '~/components/ImageWrapper';
import { Config } from '~/util/Config';

type TracksSummaryProps = {
    index: number;
    onClick: () => void;
};

export const TracksSummary = ({ index, onClick }: TracksSummaryProps) => {
    const { data: tracks, error, isFetching, refetch } = useTopTracks(index);
    const topTrack = tracks?.[0];
    const imageStyle = {
        flexBasis: (Config.TOP_IMAGES_ROWS / Config.TOP_IMAGES_LIMIT) * 100 + '%',
    };

    return (
        <>
            {topTrack && (
                <>
                    <p className='panel large bold inactive'>
                        <span className='white'> {topTrack.name} </span> was your number one track
                    </p>
                    <div className='flex-col float-images' onClick={onClick}>
                        <div className='flex'>
                            <ImageWrapper src={topTrack.album?.images?.[0]?.url} />
                            <div className='flex-wrap flex-fill'>
                                {tracks.slice(1, Config.TOP_IMAGES_LIMIT + 1).map((track, index) => (
                                    <ImageWrapper src={track.album?.images?.[0]?.url} style={imageStyle} key={index} />
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className='panel stats list'>
                        {tracks.slice(0, 6).map((track, index) => (
                            <label className='flex big bold' onClick={onClick} key={index}>
                                <span>{index + 1}.</span>
                                <span>{track.name}</span>
                            </label>
                        ))}
                    </div>
                </>
            )}
            <SpotifyReadRetry key={index} error={error} isFetching={isFetching} onRetry={refetch} />
        </>
    );
};
