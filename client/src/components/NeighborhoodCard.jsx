import { Link } from 'react-router';
import Photo from './Photo.jsx';

// categorySlug is passed on in the link so the neighborhood page can list matching spots first.
export default function NeighborhoodCard({ neighborhood, categorySlug }) {
  const count = neighborhood.matching_spots;

  return (
    <Link to={`/neighborhoods/${neighborhood.slug}?category=${categorySlug}`} className="card">
      <Photo src={neighborhood.image_url} alt={`Photo of ${neighborhood.name}`} />
      <div className="card-body">
        <h2>{neighborhood.name}</h2>
        <p>{neighborhood.description}</p>
        <span className="tag">
          {count} matching {count === 1 ? 'spot' : 'spots'}
        </span>
      </div>
    </Link>
  );
}
