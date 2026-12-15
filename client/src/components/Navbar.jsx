import { Link } from 'react-router';

// Login / Register / My Saved / Logout links are added in steps 9 and 10.
export default function Navbar() {
  return (
    <header className="navbar">
      <nav className="container navbar-inner">
        <Link to="/" className="brand">
          Tokyo Travel Guide
        </Link>
        <div className="nav-links">
          <Link to="/">Explore</Link>
        </div>
      </nav>
    </header>
  );
}
