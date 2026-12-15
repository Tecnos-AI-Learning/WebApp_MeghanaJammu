import { Routes, Route } from 'react-router';
import Navbar from './components/Navbar.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// Routes are added here as pages are built:
//   /categories/:slug, /neighborhoods/:slug, /spots/:id  (step 8)
//   /login, /register                                    (step 9)
//   /saved                                               (step 10)
export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}
