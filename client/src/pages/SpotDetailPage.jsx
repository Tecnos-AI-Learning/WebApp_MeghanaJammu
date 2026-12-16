import { Link, useParams, useSearchParams } from 'react-router';
import PageStatus from '../components/PageStatus.jsx';
import Photo from '../components/Photo.jsx';
import SaveButton from '../components/SaveButton.jsx';
import { useApi } from '../useApi.js';

export default function SpotDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { data: spot, error, loading, reload } = useApi(`/spots/${encodeURIComponent(id)}`);

  if (loading || error) return <PageStatus error={error} onRetry={reload} />;

  // Go back to the same view: keep the interest the user was browsing, if any.
  const categorySlug = searchParams.get('category');
  const query = categorySlug ? `?category=${encodeURIComponent(categorySlug)}` : '';
  const neighborhoodLink = `/neighborhoods/${spot.neighborhood_slug}${query}`;

  const details = [
    ['Address', spot.address],
    ['Nearest station', spot.nearest_station],
    ['Opening hours', spot.opening_hours],
    ['Best time to visit', spot.best_time_to_visit],
    ['Budget', spot.budget_text],
  ];

  return (
    <article className="spot-detail">
      <Link to={neighborhoodLink}>← {spot.neighborhood_name}</Link>
      <h1>{spot.name}</h1>
      <Link to={`/categories/${spot.category_slug}`} className="tag">
        {spot.category_name}
      </Link>
      <Photo src={spot.image_url} alt={`Photo of ${spot.name}`} />
      <p>{spot.description || spot.short_description}</p>
      <SaveButton key={spot.id} spotId={spot.id} />

      <dl className="details">
        <div>
          <dt>Neighborhood</dt>
          <dd>
            <Link to={neighborhoodLink}>{spot.neighborhood_name}</Link>
          </dd>
        </div>
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value || 'Not listed'}</dd>
          </div>
        ))}
      </dl>
      <p className="muted">Hours and prices are approximate. Check the official site before you go.</p>
    </article>
  );
}
