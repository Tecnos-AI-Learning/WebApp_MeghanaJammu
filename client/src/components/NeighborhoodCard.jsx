import { Link } from 'react-router';

// categorySlug is passed on in the link so the neighborhood page can list matching spots first.
export default function NeighborhoodCard({ neighborhood, categorySlug }) {
  const count = neighborhood.matching_spots;

  return (
    <Link to={`/neighborhoods/${neighborhood.slug}?category=${categorySlug}`} className="card">
      <h2>{neighborhood.name}</h2>
      <p>{neighborhood.description}</p>
      <span className="tag">
        {count} matching {count === 1 ? 'spot' : 'spots'}
      </span>
    </Link>
  );
}
