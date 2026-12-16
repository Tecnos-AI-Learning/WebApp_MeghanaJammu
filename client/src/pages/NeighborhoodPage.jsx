import { Link, useParams, useSearchParams } from 'react-router';
import PageStatus from '../components/PageStatus.jsx';
import Photo from '../components/Photo.jsx';
import SpotCard from '../components/SpotCard.jsx';
import { useApi } from '../useApi.js';

function SpotGrid({ spots, categorySlug }) {
  return (
    <div className="card-grid">
      {spots.map((spot) => (
        <SpotCard key={spot.id} spot={spot} categorySlug={categorySlug} />
      ))}
    </div>
  );
}

export default function NeighborhoodPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  // Slugs are lowercase, but the address may have been typed by hand.
  const categorySlug = searchParams.get('category')?.toLowerCase();

  // The order is decided below, so the API does not need ?category= here.
  const { data, error, loading, reload } = useApi(`/neighborhoods/${encodeURIComponent(slug)}`);

  if (loading || error) return <PageStatus error={error} onRetry={reload} />;

  const { neighborhood, spots } = data;
  const matching = spots.filter((spot) => spot.category_slug === categorySlug);
  const others = spots.filter((spot) => spot.category_slug !== categorySlug);

  return (
    <section>
      {matching.length > 0 ? (
        <Link to={`/categories/${categorySlug}`} className="back-link">
          ← {matching[0].category_name}
        </Link>
      ) : (
        <Link to="/" className="back-link">
          ← All interests
        </Link>
      )}
      <div className="banner">
        <Photo src={neighborhood.image_url} alt={`Photo of ${neighborhood.name}`} />
        <div className="photo-text">
          <h1>{neighborhood.name}</h1>
          <p>{neighborhood.description}</p>
        </div>
      </div>

      {spots.length === 0 && <p className="muted">No spots here yet.</p>}

      {matching.length > 0 && (
        <>
          <h2>{matching[0].category_name}</h2>
          <SpotGrid spots={matching} categorySlug={categorySlug} />
        </>
      )}

      {others.length > 0 && (
        <>
          <h2>
            {matching.length > 0
              ? `Other things to see in ${neighborhood.name}`
              : `Things to see in ${neighborhood.name}`}
          </h2>
          <SpotGrid spots={others} categorySlug={categorySlug} />
        </>
      )}
    </section>
  );
}
