import { Routes, Route } from 'react-router';
import Navbar from './components/Navbar.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import CategoryPage from './pages/CategoryPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NeighborhoodPage from './pages/NeighborhoodPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import SpotDetailPage from './pages/SpotDetailPage.jsx';

// Routes are added here as pages are built:
//   /login, /register  (step 9)
//   /saved             (step 10)
export default function App() {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/categories/:slug" element={<CategoryPage />} />
          <Route path="/neighborhoods/:slug" element={<NeighborhoodPage />} />
          <Route path="/spots/:id" element={<SpotDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}
