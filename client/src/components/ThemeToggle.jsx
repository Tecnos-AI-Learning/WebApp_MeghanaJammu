import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

// The script in index.html uses the same key. It sets data-theme before the page is drawn,
// so the wrong theme never flashes.
const THEME_KEY = 'tokyo_guide_theme';

const isTheme = (value) => value === 'light' || value === 'dark';

// localStorage throws an error when the browser blocks storage for this site.
function getSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // The theme still changes, but it is forgotten on refresh.
  }
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme);
  // Until the user picks a theme, follow the system setting.
  const chosen = useRef(isTheme(getSavedTheme()));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

    function handleSystemChange() {
      if (!chosen.current) setTheme(systemDark.matches ? 'dark' : 'light');
    }
    // Runs when the theme was changed in another tab.
    function handleStorage(event) {
      if (event.key !== THEME_KEY || !isTheme(event.newValue)) return;
      chosen.current = true;
      setTheme(event.newValue);
    }

    systemDark.addEventListener('change', handleSystemChange);
    window.addEventListener('storage', handleStorage);
    return () => {
      systemDark.removeEventListener('change', handleSystemChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const other = theme === 'dark' ? 'light' : 'dark';

  function handleClick() {
    chosen.current = true;
    setTheme(other);
    saveTheme(other);
  }

  const label = `Switch to ${other} mode`;
  return (
    <button
      type="button"
      className="icon-button theme-toggle"
      aria-label={label}
      title={label}
      onClick={handleClick}
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  );
}
