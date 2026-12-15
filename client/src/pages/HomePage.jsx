import { useEffect, useState } from 'react';
import { api } from '../api.js';

// Placeholder for step 7: checks that the client can reach the server.
// Step 8 replaces this with the category picker.
export default function HomePage() {
  const [status, setStatus] = useState('Checking the server...');

  useEffect(() => {
    api('/health')
      .then((data) => setStatus(`Server: ${data.status}, database: ${data.db}`))
      .catch((err) => setStatus(`Server problem: ${err.message}`));
  }, []);

  return (
    <section>
      <h1>Explore Tokyo</h1>
      <p>Pick an interest to find neighborhoods and spots worth visiting.</p>
      <p className="muted">{status}</p>
    </section>
  );
}
