import { useEffect, useRef, useState } from 'react';

export default function VideoBackground({ src, poster }) {
    const videoRef = useRef(null);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const video = videoRef.current;
        if (video) {
            video.play().catch(() => {
                // Autoplay was prevented, show poster instead
            });
        }
    }, []);

    return (
        <div className="absolute inset-0 overflow-hidden">
            {/* Video element */}
            <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                poster={poster}
                onLoadedData={() => setIsLoaded(true)}
                style={{ filter: 'brightness(0.3) saturate(0.8)' }}
            >
                <source src={src} type="video/mp4" />
                Your browser does not support the video tag.
            </video>

            {/* Overlay gradients for text readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/60" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(200,16,46,0.2)_0%,transparent_70%)]" />
            
            {/* Fallback gradient if video fails to load */}
            {!isLoaded && (
                <div className="absolute inset-0 bg-gradient-to-b from-black via-background to-background" />
            )}
        </div>
    );
}
