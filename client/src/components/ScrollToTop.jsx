import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router';

// Opens a page at the top when the user clicks a link.
// Back, Forward and refresh are 'POP': there the browser restores the old scroll position.
export default function ScrollToTop() {
  const { key } = useLocation(); // different for every navigation
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [key, navigationType]);

  return null;
}
