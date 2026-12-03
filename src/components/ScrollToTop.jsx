import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// On navigation, jump to the #section named in the URL if there is one,
// otherwise to the top of the new page.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;

    if (target) {
      target.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}
