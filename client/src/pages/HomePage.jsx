import { Link } from 'react-router';
import PageStatus from '../components/PageStatus.jsx';
import { useApi } from '../useApi.js';

export default function HomePage() {
  const { data: categories, error, loading, reload } = useApi('/categories');

  if (loading || error) return <PageStatus error={error} onRetry={reload} />;

  return (
    <section>
      <h1>Explore Tokyo</h1>
      <p>Pick an interest to find neighborhoods and spots worth visiting.</p>
      <div className="card-grid">
        {categories.map((category) => (
          <Link key={category.id} to={`/categories/${category.slug}`} className="card">
            <h2>{category.name}</h2>
            <p>{category.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
