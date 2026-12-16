import { Link } from 'react-router';
import Icon from '../components/Icon.jsx';

export default function NotFoundPage() {
  return (
    <section className="empty-state panel">
      <Icon name="compass" />
      <h1>Page not found</h1>
      <p>This address does not lead anywhere in our guide.</p>
      <Link to="/" className="button">
        Back to Explore
      </Link>
    </section>
  );
}
