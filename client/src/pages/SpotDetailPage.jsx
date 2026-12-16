import { Link, useParams, useSearchParams } from 'react-router';
import Icon from '../components/Icon.jsx';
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
    ['pin', 'Address', spot.address],
    ['train', 'Nearest station', spot.nearest_station],
    ['clock', 'Opening hours', spot.opening_hours],
    ['sun', 'Best time to visit', spot.best_time_to_visit],
    ['wallet', 'Budget', spot.budget_text],
  ];

  return (
    <article>
      <Link to={neighborhoodLink} className="back-link">
        ← {spot.neighborhood_name}
      </Link>
      <div className="spot-top">
        <Photo src={spot.image_url} alt={`Photo of ${spot.name}`} />
        <div>
          <Link to={`/categories/${spot.category_slug}`} className="tag">
            {spot.category_name}
          </Link>
          <h1>{spot.name}</h1>
          <p>{spot.description || spot.short_description}</p>
          <SaveButton key={spot.id} spotId={spot.id} />
        </div>
      </div>

      <dl className="details">
        <div>
          <dt>
            <Icon name="map" />
            Neighborhood
          </dt>
          <dd>
            <Link to={neighborhoodLink}>{spot.neighborhood_name}</Link>
          </dd>
        </div>
        {details.map(([icon, label, value]) => (
          <div key={label}>
            <dt>
              <Icon name={icon} />
              {label}
            </dt>
            <dd>{value || 'Not listed'}</dd>
          </div>
        ))}
      </dl>
      <p className="muted">Hours and prices are approximate. Check the official site before you go.</p>
    </article>
  );
}
