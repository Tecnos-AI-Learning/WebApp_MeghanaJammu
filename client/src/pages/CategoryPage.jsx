import { Link, useParams } from 'react-router';
import NeighborhoodCard from '../components/NeighborhoodCard.jsx';
import PageStatus from '../components/PageStatus.jsx';
import { useApi } from '../useApi.js';

export default function CategoryPage() {
  const { slug } = useParams();
  const { data, error, loading, reload } = useApi(`/categories/${encodeURIComponent(slug)}/neighborhoods`);

  if (loading || error) return <PageStatus error={error} onRetry={reload} />;

  const { category, neighborhoods } = data;

  return (
    <section>
      <Link to="/" className="back-link">
        ← All interests
      </Link>
      <h1>{category.name}</h1>
      <p className="lead">{category.description}</p>
      {neighborhoods.length === 0 ? (
        <p className="muted">No neighborhoods for this interest yet.</p>
      ) : (
        <div className="card-grid">
          {neighborhoods.map((neighborhood) => (
            <NeighborhoodCard
              key={neighborhood.id}
              neighborhood={neighborhood}
              categorySlug={category.slug}
            />
          ))}
        </div>
      )}
    </section>
  );
}
