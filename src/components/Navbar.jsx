import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  LockKeyhole,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from "lucide-react";
import logo from "../assets/genesis-logo.jpeg";
import { site } from "../data/site";

const links = [
  { name: "Home", path: "/" },
  { name: "Services", path: "/services" },
  { name: "About Us", path: "/about" },
  { name: "Verify Results", path: "/verify" },
];

const mobileLinks = [...links, { name: "Contact", path: "/contact" }];

const ease = [0.22, 1, 0.36, 1];

function Brand({ compact = false }) {
  return (
    <>
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-sm ring-1 ring-navy-900/10 ${
          compact ? "h-10 w-10" : "h-11 w-11 lg:h-12 lg:w-12"
        }`}
      >
        <img src={logo} alt="" className="h-full w-full scale-[1.08] object-cover" />
      </span>

      <span className="flex flex-col leading-none">
        <span className="font-display text-[19px] font-semibold uppercase tracking-[0.14em] text-navy-900 lg:text-[21px]">
          Genesis
        </span>
        <span className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-gold-600 sm:text-[9.5px] sm:tracking-[0.28em]">
          Geochemical Laboratory
        </span>
      </span>
    </>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 8);

  // Header shadow once the page scrolls
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the mobile menu is open: lock page scroll, close on Escape
  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Close the mobile menu if the window grows to desktop width
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onChange = (event) => {
      if (event.matches) setOpen(false);
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  const close = () => setOpen(false);

  return (
    <>
      {/* UTILITY BAR */}
      <div className="hidden bg-navy-950 text-[12.5px] text-white/65 md:block">
        <div className="site-container flex h-9 items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              {site.location}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              {site.hours}
            </span>
          </div>

          <div className="flex items-center gap-6">
            <a
              href={`tel:${site.phone}`}
              className="flex items-center gap-2 transition-colors hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              {site.phoneDisplay}
            </a>
            <a
              href={`mailto:${site.email}`}
              className="hidden items-center gap-2 transition-colors hover:text-white lg:flex"
            >
              <Mail className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              {site.email}
            </a>
          </div>
        </div>
      </div>

      {/* MAIN HEADER */}
      <header
        className={`sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color] duration-300 ${
          scrolled
            ? "border-navy-900/10 bg-white/90 shadow-[0_10px_30px_-18px_rgba(15,33,54,0.35)] backdrop-blur-xl"
            : "border-navy-900/[0.06] bg-white"
        }`}
      >
        <div className="site-container flex h-[68px] items-center justify-between gap-4 lg:h-[76px]">
          <Link
            to="/"
            className="flex items-center gap-3"
            aria-label="Genesis Geochemical Laboratory home page"
          >
            <Brand />
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {links.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `group relative px-3.5 py-2 text-[14.5px] font-medium transition-colors duration-200 ${
                    isActive ? "text-navy-900" : "text-slate-600 hover:text-navy-900"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.name}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-3.5 bottom-0.5 h-[2px] origin-center rounded-full bg-gold-500 transition-transform duration-300 ${
                        isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* DESKTOP ACTIONS */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <Link
              to="/contact"
              className="group inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-navy-700"
            >
              Request Analysis
              <ArrowUpRight
                className="h-4 w-4 text-gold-300 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            <Link
              to="/admin/reports"
              title="Staff login"
              aria-label="Staff login"
              className="grid h-10 w-10 place-items-center rounded-full border border-navy-900/10 text-slate-500 transition-colors duration-200 hover:border-navy-900/25 hover:text-navy-900"
            >
              <LockKeyhole className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="grid h-11 w-11 place-items-center rounded-full border border-navy-900/10 text-navy-900 transition-colors hover:bg-navy-50 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* MOBILE MENU (slide-over) */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] lg:hidden"
            initial="closed"
            animate="open"
            exit="closed"
          >
            <motion.div
              className="absolute inset-0 bg-navy-950/55 backdrop-blur-sm"
              variants={{ open: { opacity: 1 }, closed: { opacity: 0 } }}
              transition={{ duration: 0.25 }}
              onClick={close}
            />

            <motion.aside
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              className="absolute inset-y-0 right-0 flex w-[min(380px,88vw)] flex-col overflow-y-auto bg-white shadow-2xl"
              variants={{ open: { x: 0 }, closed: { x: "100%" } }}
              transition={{ type: "tween", ease, duration: 0.35 }}
            >
              <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-navy-900/[0.06] px-5">
                <Link to="/" onClick={close} className="flex items-center gap-3">
                  <Brand compact />
                </Link>
                <button
                  type="button"
                  onClick={close}
                  autoFocus
                  aria-label="Close menu"
                  className="grid h-10 w-10 place-items-center rounded-full border border-navy-900/10 text-navy-900 transition-colors hover:bg-navy-50"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Mobile" className="px-5 pt-4">
                {mobileLinks.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    onClick={close}
                    className={({ isActive }) =>
                      `group flex items-center justify-between border-b border-navy-900/[0.06] py-4 font-display text-[22px] transition-colors ${
                        isActive ? "text-gold-600" : "text-navy-900 hover:text-gold-600"
                      }`
                    }
                  >
                    {item.name}
                    <ArrowRight
                      className="h-4 w-4 text-navy-300 transition-transform group-hover:translate-x-1 group-hover:text-gold-500"
                      aria-hidden="true"
                    />
                  </NavLink>
                ))}
              </nav>

              <div className="px-5 pt-6">
                <Link
                  to="/contact"
                  onClick={close}
                  className="flex items-center justify-center gap-2 rounded-full bg-navy-900 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
                >
                  Request Analysis
                  <ArrowUpRight className="h-4 w-4 text-gold-300" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-6 space-y-3.5 border-t border-navy-900/[0.06] px-5 py-6 text-sm text-slate-600">
                <a href={`tel:${site.phone}`} className="flex items-center gap-3 hover:text-navy-900">
                  <Phone className="h-4 w-4 text-gold-500" aria-hidden="true" />
                  {site.phoneDisplay}
                </a>
                <a
                  href={`mailto:${site.email}`}
                  className="flex items-center gap-3 break-all hover:text-navy-900"
                >
                  <Mail className="h-4 w-4 shrink-0 text-gold-500" aria-hidden="true" />
                  {site.email}
                </a>
                <p className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-gold-500" aria-hidden="true" />
                  {site.hours}
                </p>
              </div>

              <div className="mt-auto border-t border-navy-900/[0.06] px-5 py-4">
                <Link
                  to="/admin/reports"
                  onClick={close}
                  className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-navy-900"
                >
                  <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
                  Staff login
                </Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
