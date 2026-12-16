import { Link } from 'react-router';
import Carousel from '../components/Carousel.jsx';
import Icon from '../components/Icon.jsx';
import PageStatus from '../components/PageStatus.jsx';
import Photo from '../components/Photo.jsx';
import { useApi } from '../useApi.js';

const STEPS = [
  { icon: 'compass', title: 'Pick an interest', text: 'From temples to retro games, start with what you love.' },
  { icon: 'map', title: 'Choose a neighborhood', text: 'See which parts of Tokyo suit it best, and what to do there.' },
  { icon: 'heart', title: 'Save your favorites', text: 'Log in to keep the spots you like together in one list.' },
];

// Photos for the category tiles, by category slug. The database has no photos for categories.
// A category that is not listed here shows the placeholder.
const CATEGORY_PHOTOS = {
  luxury: '/images/ginza-six.jpg',
  shopping: '/images/takeshita-street.jpg',
  'anime-gaming': '/images/super-potato.jpg',
  'traditional-culture': '/images/senso-ji.jpg',
  'food-nightlife': '/images/omoide-yokocho.jpg',
  'nature-parks': '/images/shinjuku-gyoen.jpg',
};

export default function HomePage() {
  const { data: categories, error, loading, reload } = useApi('/categories');

  return (
    <>
      <h1 className="visually-hidden">Explore Tokyo</h1>
      <Carousel />

      <section className="home-section">
        <h2>How it works</h2>
        <ol className="steps">
          {STEPS.map((step) => (
            <li key={step.title}>
              <span className="step-icon">
                <Icon name={step.icon} />
              </span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-section">
        <h2>What are you interested in?</h2>
        {/* Only this part needs the server, so the rest of the page also works without it. */}
        {loading || error ? (
          <PageStatus error={error} onRetry={reload} inSection />
        ) : (
          <div className="card-grid">
            {categories.map((category) => (
              <Link key={category.id} to={`/categories/${category.slug}`} className="card">
                {/* alt is empty: the photo is only an example of the category */}
                <Photo src={CATEGORY_PHOTOS[category.slug]} alt="" />
                <div className="card-body">
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
