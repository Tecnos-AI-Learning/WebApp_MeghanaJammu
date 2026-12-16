import { Link } from 'react-router';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <Link to="/credits">Photo credits</Link>
      </div>
    </footer>
  );
}
