import { useEffect, useLayoutEffect, useState } from 'react';

const paths = { '': 'index', services: 'services', workshop: 'workshop', contact: 'contact' };

// Every route has its own static page for first visits, bookmarks and reloads.
// After hydration keep React, language, and workshop details across page changes.
export function useNavigation(initial) {
  const [route, setRoute] = useState({ page: initial, path: '' });
  useEffect(() => {
    function move(url, position) {
      setRoute({ page: paths[url.pathname.slice(1)], path: url.pathname + url.search, position });
    }
    function follow(event) {
      if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const a = event.target.closest('a[href]');
      if (!a || a.target || a.hasAttribute('download')) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || !Object.hasOwn(paths, url.pathname.slice(1))) return;
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
      event.preventDefault();
      history.replaceState({ top: window.scrollY }, '', location.href);
      history.pushState({}, '', url);
      move(url);
    }
    function back(event) {
      if (Object.hasOwn(paths, location.pathname.slice(1))) move(new URL(location.href), event.state?.top);
    }
    document.addEventListener('click', follow);
    window.addEventListener('popstate', back);
    return () => {
      document.removeEventListener('click', follow);
      window.removeEventListener('popstate', back);
    };
  }, []);
  useLayoutEffect(() => {
    if (!route.path) return;
    const target = document.getElementById(location.hash.slice(1));
    const element = target || document.getElementById('main');
    element.tabIndex = -1;
    element.focus({ preventScroll: true });
    if (route.position !== undefined) window.scrollTo(0, route.position);
    else if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [route]);
  return route;
}
