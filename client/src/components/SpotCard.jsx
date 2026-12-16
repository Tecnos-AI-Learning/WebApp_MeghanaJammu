import { Link } from 'react-router';

// categorySlug is the interest being browsed, if any. It is passed on in the link so the
// spot page can link back to the same view.
export default function SpotCard({ spot, categorySlug }) {
  const query = categorySlug ? `?category=${encodeURIComponent(categorySlug)}` : '';

  return (
    <Link to={`/spots/${spot.id}${query}`} className="card">
      <h3>{spot.name}</h3>
      <p>{spot.short_description}</p>
      {spot.budget_text && <p className="muted">{spot.budget_text}</p>}
      <span className="tag">{spot.category_name}</span>
    </Link>
  );
}
