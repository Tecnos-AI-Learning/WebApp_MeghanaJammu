import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router';
import Icon from './Icon.jsx';

const SLIDE_MS = 6000;
const MIN_SWIPE_PX = 40;

// Written here and not loaded from the API, so the carousel also works when the server is down.
// position: the part of the photo to keep in view when the sides or the top are cut off.
const SLIDES = [
  {
    slug: 'shibuya',
    name: 'Shibuya',
    line: 'Cross the famous scramble, then shop and eat until late.',
    position: '55% 75%',
  },
  {
    slug: 'asakusa',
    name: 'Asakusa',
    line: 'Old Tokyo: red temple gates, a five-story pagoda and street snacks.',
    position: '8% 35%',
  },
  {
    slug: 'shinjuku',
    name: 'Shinjuku',
    line: 'Skyscrapers by day, tiny bars and neon alleys by night.',
    position: '35% 45%',
  },
  {
    slug: 'akihabara',
    name: 'Akihabara',
    line: 'Electric Town: anime, figures and retro games, floor after floor.',
    position: '12% 45%',
  },
  {
    slug: 'ueno',
    name: 'Ueno',
    line: 'Cherry blossoms, great museums and a lively street market.',
    position: '50% 35%',
  },
];

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      reducedMotion.addEventListener('change', onChange);
      return () => reducedMotion.removeEventListener('change', onChange);
    },
    () => reducedMotion.matches
  );
}

function useTabHidden() {
  return useSyncExternalStore(
    (onChange) => {
      document.addEventListener('visibilitychange', onChange);
      return () => document.removeEventListener('visibilitychange', onChange);
    },
    () => document.hidden
  );
}

export default function Carousel() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true); // the pause/play button
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false); // keyboard focus is inside
  const [visited, setVisited] = useState([0]); // slides shown so far
  const [photoState, setPhotoState] = useState({}); // slide number -> 'loaded' or 'failed'
  const touchStart = useRef(null);
  const noMotion = useReducedMotion();
  const tabHidden = useTabHidden();

  const running = playing && !hovered && !focused && !tabHidden && !noMotion;
  const nextIndex = (index + 1) % SLIDES.length;

  function show(newIndex) {
    setIndex(newIndex);
    setVisited((list) => (list.includes(newIndex) ? list : [...list, newIndex]));
  }
  const showNext = () => show(nextIndex);
  const showPrevious = () => show((index - 1 + SLIDES.length) % SLIDES.length);

  // index is in the list, so every slide gets the full time, also after a click on an arrow.
  // The time starts when the photo is there (or failed), so a slow photo is not skipped.
  const photoDone = photoState[index] === 'loaded' || photoState[index] === 'failed';
  useEffect(() => {
    if (!running || !photoDone) return;
    const timer = setTimeout(showNext, SLIDE_MS);
    return () => clearTimeout(timer);
  }, [running, index, photoDone]);

  // Only the first photo loads right away. After that, the next one loads while the current
  // one is on the screen.
  function shouldLoad(i) {
    if (photoState[i] === 'failed') return false;
    return visited.includes(i) || (i === nextIndex && Boolean(photoState[index]));
  }

  function handleTouchStart(event) {
    const touch = event.touches[0];
    // Two fingers is a zoom, not a swipe
    touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }

  function handleTouchEnd(event) {
    if (!touchStart.current) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - touchStart.current.x;
    const y = touch.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(x) < MIN_SWIPE_PX || Math.abs(x) < Math.abs(y)) return;
    if (x < 0) showNext();
    else showPrevious();
  }

  return (
    <section
      className="carousel full-width"
      aria-roledescription="carousel"
      aria-label="Featured neighborhoods"
      // A tap also counts as "enter" but never as "leave", so only look at a real mouse.
      onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      // After a mouse click the button keeps the focus, but that should not stop the carousel.
      onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlur={(event) => {
        // Only the browser window lost the focus (Alt+Tab). The button gets it back later.
        if (event.currentTarget.contains(document.activeElement)) return;
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => (touchStart.current = null)}
    >
      <div className="carousel-controls container">
        <button
          type="button"
          className="icon-button"
          aria-label="Previous neighborhood"
          onClick={showPrevious}
        >
          <Icon name="previous" />
        </button>
        {SLIDES.map((slide, i) => (
          <button
            key={slide.slug}
            type="button"
            className="carousel-dot"
            aria-label={`Show ${slide.name}`}
            aria-current={i === index ? 'true' : undefined}
            onClick={() => show(i)}
          />
        ))}
        <button
          type="button"
          className="icon-button"
          aria-label="Next neighborhood"
          onClick={showNext}
        >
          <Icon name="next" />
        </button>
        {/* With reduced motion it never moves by itself, so there is nothing to pause. */}
        {!noMotion && (
          <button
            type="button"
            className="icon-button"
            aria-label={playing ? 'Pause the slideshow' : 'Play the slideshow'}
            onClick={() => setPlaying(!playing)}
          >
            <Icon name={playing ? 'pause' : 'play'} />
          </button>
        )}
      </div>

      {/* Screen readers read a new slide only while the slideshow is stopped, e.g. paused or with
          keyboard focus inside. A slide changed by a tap or swipe while it runs may not be read. */}
      <div className="carousel-slides" aria-live={running ? 'off' : 'polite'}>
        {SLIDES.map((slide, i) => (
          <div
            key={slide.slug}
            className={i === index ? 'carousel-slide active' : 'carousel-slide'}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${SLIDES.length}`}
            inert={i !== index}
          >
            {shouldLoad(i) && (
              <img
                src={`/images/${slide.slug}-wide.jpg`}
                alt={`Photo of ${slide.name}`}
                style={{ objectPosition: slide.position }}
                onLoad={() => setPhotoState((states) => ({ ...states, [i]: 'loaded' }))}
                onError={() => setPhotoState((states) => ({ ...states, [i]: 'failed' }))}
              />
            )}
            <div className="photo-text">
              <div className="container">
                <h2>{slide.name}</h2>
                <p>{slide.line}</p>
                <Link to={`/neighborhoods/${slide.slug}`} className="button">
                  Explore {slide.name}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
