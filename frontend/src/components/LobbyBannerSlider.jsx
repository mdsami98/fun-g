import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import banner1 from '../images/baner_1.jpg';
import banner2 from '../images/baner2.jpg';
import banner3 from '../images/banner_3.jpg';
import banner4 from '../images/banner_4.jpg';

const DEFAULT_SLIDES = [
  {
    id: 1,
    image: banner1,
    alt: 'TKWIN09 নতুন সদস্য সংবর্ধনা কর্মসূচি',
    ctaLink: '/games',
  },
  {
    id: 2,
    image: banner2,
    alt: 'TKWIN09 আপনার এক্সক্লুসিভ লিংক শেয়ার করুন',
    ctaLink: '/referrals',
  },
  {
    id: 3,
    image: banner3,
    alt: 'TKWIN09 শেয়ার করুন এবং মিলিয়নিয়ার হয়ে উঠুন',
    ctaLink: '/referrals',
  },
  {
    id: 4,
    image: banner4,
    alt: 'TKWIN09 নতুন খেলায় মজা এবং আনন্দ',
    ctaLink: '/games',
  },
];

export function LobbyBannerSlider({ slides = DEFAULT_SLIDES }) {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_SLIDES;

  useEffect(() => {
    if (isPaused || activeSlides.length <= 1) return undefined;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPaused, activeSlides.length]);

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
  };

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goToNext();
      else goToPrev();
    }
  };

  return (
    <div
      className="w-full lobby-slider-container"
      style={{
        padding: '0px 10px',
        marginTop: '0px',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        overflowX: 'hidden',
      }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="relative w-full overflow-hidden"
        style={{
          borderRadius: '12px',
          aspectRatio: '1376 / 768',
          border: '1px solid rgba(248, 193, 21, 0.25)',
          boxShadow: 'rgba(0, 0, 0, 0.45) 0px 4px 16px',
          position: 'relative',
          backgroundColor: '#041820',
        }}
      >
        {/* Sliding track */}
        <div
          className="flex h-full w-full"
          style={{
            display: 'flex',
            height: '100%',
            width: '100%',
            transform: `translateX(-${currentIndex * 100}%)`,
            transition: 'transform 0.45s cubic-bezier(0.25, 1, 0.5, 1)',
          }}
        >
          {activeSlides.map((slide, idx) => (
            <div
              key={slide.id || idx}
              style={{
                width: '100%',
                height: '100%',
                flexShrink: 0,
                position: 'relative',
                cursor: slide.ctaLink ? 'pointer' : 'default',
              }}
              onClick={() => {
                if (slide.ctaLink) navigate(slide.ctaLink);
              }}
            >
              <img
                src={slide.image}
                alt={slide.alt || `TKWIN09 Banner ${idx + 1}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  userSelect: 'none',
                  pointerEvents: 'none',
                }}
                draggable={false}
              />
            </div>
          ))}
        </div>

        {/* Navigation arrows */}
        {activeSlides.length > 1 && (
          <>
            <button
              type="button"
              className="slider-nav-btn prev"
              onClick={(e) => {
                e.stopPropagation();
                goToPrev();
              }}
              aria-label="Previous slide"
            >
              ‹
            </button>
            <button
              type="button"
              className="slider-nav-btn next"
              onClick={(e) => {
                e.stopPropagation();
                goToNext();
              }}
              aria-label="Next slide"
            >
              ›
            </button>
          </>
        )}

        {/* Dot Indicators */}
        {activeSlides.length > 1 && (
          <div
            className="slider-dots-wrapper"
            style={{
              position: 'absolute',
              bottom: '8px',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: '6px',
              alignItems: 'center',
              zIndex: 10,
            }}
          >
            {activeSlides.map((s, idx) => {
              const isActive = idx === currentIndex;
              return (
                <span
                  key={s.id || idx}
                  style={{
                    width: isActive ? '18px' : '6px',
                    height: '6px',
                    borderRadius: '10px',
                    background: isActive ? 'rgb(248, 193, 21)' : 'rgba(255, 255, 255, 0.55)',
                    boxShadow: isActive ? '0 0 6px rgba(248, 193, 21, 0.8)' : 'none',
                    transition: 'all 0.25s ease',
                    cursor: 'pointer',
                    display: 'inline-block',
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex(idx);
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

