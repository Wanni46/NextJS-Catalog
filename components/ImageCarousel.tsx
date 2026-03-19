'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';

interface Props {
    images: string[];
    alt: string;
}

export default function ImageCarousel({ images, alt }: Props) {
    const [current, setCurrent] = useState(0);
    const [lightbox, setLightbox] = useState(false);

    const safeImages = images && images.length > 0 ? images : ['/placeholder.svg'];

    const prev = () => setCurrent((c) => (c - 1 + safeImages.length) % safeImages.length);
    const next = () => setCurrent((c) => (c + 1) % safeImages.length);

    return (
        <>
            {/* Main carousel */}
            <div className="relative group overflow-hidden rounded-2xl bg-surface-800 aspect-square">
                <div
                    className="flex transition-transform duration-500 ease-out h-full"
                    style={{ transform: `translateX(-${current * 100}%)` }}
                >
                    {safeImages.map((src, i) => (
                        <div key={i} className="relative flex-shrink-0 w-full h-full">
                            <Image
                                src={src}
                                alt={`${alt} ${i + 1}`}
                                fill
                                className="object-cover"
                                sizes="(max-width: 768px) 100vw, 50vw"
                                priority={i === 0}
                                unoptimized={src.includes('placeholder')}
                            />
                        </div>
                    ))}
                </div>

                {/* Controls */}
                {safeImages.length > 1 && (
                    <>
                        <button
                            onClick={prev}
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface-950/70 border border-surface-700 flex items-center justify-center text-surface-200 hover:bg-surface-800 transition-all opacity-0 group-hover:opacity-100"
                            aria-label="Previous image"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                            onClick={next}
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface-950/70 border border-surface-700 flex items-center justify-center text-surface-200 hover:bg-surface-800 transition-all opacity-0 group-hover:opacity-100"
                            aria-label="Next image"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </>
                )}

                {/* Zoom button */}
                <button
                    onClick={() => setLightbox(true)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-surface-950/70 border border-surface-700 flex items-center justify-center text-surface-300 hover:bg-surface-800 transition-all opacity-0 group-hover:opacity-100"
                    aria-label="Zoom image"
                >
                    <ZoomIn className="w-4 h-4" />
                </button>

                {/* Counter */}
                {safeImages.length > 1 && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {safeImages.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrent(i)}
                                className={`h-1.5 rounded-full transition-all duration-300 ${i === current ? 'w-5 bg-brand-400' : 'w-1.5 bg-surface-600 hover:bg-surface-400'
                                    }`}
                                aria-label={`Go to image ${i + 1}`}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Thumbnail strip */}
            {safeImages.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                    {safeImages.map((src, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrent(i)}
                            className={`relative flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all duration-150 ${i === current
                                    ? 'border-brand-400 shadow-lg shadow-brand-500/20'
                                    : 'border-surface-700 hover:border-surface-500'
                                }`}
                        >
                            <Image src={src} alt={`Thumb ${i + 1}`} fill className="object-cover" sizes="64px" unoptimized={src.includes('placeholder')} />
                        </button>
                    ))}
                </div>
            )}

            {/* Lightbox */}
            {lightbox && (
                <div
                    className="modal-backdrop animate-fade-in"
                    onClick={() => setLightbox(false)}
                >
                    <div className="relative max-w-4xl max-h-[90vh] w-full h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                        <div className="relative w-full h-full max-h-[80vh] rounded-2xl overflow-hidden bg-surface-950">
                            <Image
                                src={safeImages[current]}
                                alt={alt}
                                fill
                                className="object-contain"
                                sizes="100vw"
                                unoptimized={safeImages[current].includes('placeholder')}
                            />
                        </div>
                        <button
                            onClick={() => setLightbox(false)}
                            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-surface-800 border border-surface-600 flex items-center justify-center text-surface-200 hover:bg-surface-700"
                        >
                            ✕
                        </button>
                        {safeImages.length > 1 && (
                            <>
                                <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface-800 border border-surface-600 flex items-center justify-center text-surface-200 hover:bg-surface-700">
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                                <button onClick={next} className="absolute right-16 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface-800 border border-surface-600 flex items-center justify-center text-surface-200 hover:bg-surface-700">
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
