import { useState } from 'react';

// A photo in a fixed 3:2 box, so the page does not jump while it loads.
// Shows a placeholder when there is no photo or it cannot be loaded.
export default function Photo({ src, alt }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || src === failedSrc) {
    return (
      <div className="photo photo-placeholder" aria-hidden="true">
        No photo available
      </div>
    );
  }

  return (
    <img className="photo" src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} />
  );
}
