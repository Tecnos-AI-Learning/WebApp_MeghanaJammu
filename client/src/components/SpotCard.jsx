import { Link } from 'react-router';
import Photo from './Photo.jsx';

// categorySlug is the interest being browsed, if any. It is passed on in the link so the
// spot page can link back to the same view.
export default function SpotCard({ spot, categorySlug }) {
  const query = categorySlug ? `?category=${encodeURIComponent(categorySlug)}` : '';

  return (
    <Link to={`/spots/${spot.id}${query}`} className="card">
      <Photo src={spot.image_url} alt={`Photo of ${spot.name}`} />
      <div className="card-body">
        <h3>{spot.name}</h3>
        <p>{spot.short_description}</p>
        {spot.budget_text && <p className="muted">{spot.budget_text}</p>}
        <span className="tag">{spot.category_name}</span>
      </div>
    </Link>
  );
}
