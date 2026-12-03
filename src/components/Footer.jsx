import { Link } from "react-router-dom";
import { ArrowUpRight, Clock, LockKeyhole, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import logo from "../assets/genesis-logo.jpeg";
import payianiLogo from "../assets/payiani-logo.png";
import { site } from "../data/site";
import { serviceSlug, services } from "../data/services";
import { EmailText } from "./SiteUI";

const explore = [
  { name: "Home", path: "/" },
  { name: "Services", path: "/services" },
  { name: "About Us", path: "/about" },
  { name: "Verify Results", path: "/verify" },
  { name: "Contact", path: "/contact" },
];

function ColumnTitle({ children }) {
  return (
    <h2 className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-300">
      {children}
    </h2>
  );
}

const linkClass = "text-[15px] text-white/70 transition-colors duration-200 hover:text-white";

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-navy-950 text-white">
      <div className="bg-lab-grid absolute inset-0 -z-10 opacity-60" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 h-[3px] bg-gold-500" aria-hidden="true" />

      <div className="site-container grid grid-cols-2 gap-x-8 gap-y-12 py-16 lg:grid-cols-[1.35fr_0.75fr_0.9fr_1.2fr] lg:gap-10 lg:py-20">
        {/* Brand */}
        <div className="col-span-2 lg:col-span-1">
          <Link to="/" className="inline-flex items-center gap-3" aria-label="Genesis Geochemical Laboratory home page">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-white/20">
              <img src={logo} alt="" className="h-full w-full scale-[1.08] object-cover" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[21px] font-semibold uppercase tracking-[0.14em]">
                Genesis
              </span>
              <span className="mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.28em] text-gold-300">
                Geochemical Laboratory
              </span>
            </span>
          </Link>

          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/65">
            Accurate and reliable geochemical analysis for soil, water and mineral samples, using
            modern laboratory techniques.
          </p>

          <Link
            to="/verify"
            className="group mt-8 inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold transition-colors duration-200 hover:border-white/40 hover:bg-white/10"
          >
            <ShieldCheck className="h-4 w-4 text-gold-300" aria-hidden="true" />
            Verify a certificate
          </Link>
        </div>

        {/* Explore */}
        <nav aria-label="Footer">
          <ColumnTitle>Explore</ColumnTitle>
          <ul className="mt-6 space-y-3.5">
            {explore.map((item) => (
              <li key={item.path}>
                <Link to={item.path} className={linkClass}>
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Services */}
        <div>
          <ColumnTitle>Services</ColumnTitle>
          <ul className="mt-6 space-y-3.5">
            {services.map((service) => (
              <li key={service.title}>
                <Link to={`/services#${serviceSlug(service.title)}`} className={linkClass}>
                  {service.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div className="col-span-2 lg:col-span-1">
          <ColumnTitle>Contact</ColumnTitle>
          <ul className="mt-6 space-y-4 text-[15px] text-white/70">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
              <span>
                {site.location}
                <span className="mt-0.5 block text-sm text-white/50">{site.postal}</span>
              </span>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
              {site.hours}
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
              <a href={`tel:${site.phone}`} className="transition-colors hover:text-white">
                {site.phoneDisplay}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
              <a
                href={`mailto:${site.email}`}
                className="min-w-0 break-words transition-colors hover:text-white"
              >
                <EmailText email={site.email} />
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="site-container flex flex-col gap-4 py-6 text-sm text-white/50 lg:flex-row lg:items-center lg:justify-between">
          <p>© {new Date().getFullYear()} Genesis Geochemical Laboratory. All rights reserved.</p>

          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8">
            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
              Staff login
            </Link>

            <span className="inline-flex flex-wrap items-center gap-2">
              Developed and maintained by
              <a
                href="https://payiani-technologies.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 font-medium text-gold-300 transition-colors hover:text-white"
              >
                <img src={payianiLogo} alt="" className="h-5 w-auto" />
                Payiani Technologies
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
