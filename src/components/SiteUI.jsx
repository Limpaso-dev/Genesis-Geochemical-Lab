import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { site } from "../data/site";
import { reveal } from "../utils/motion";

// Small gold label shown above section headings.
export function Eyebrow({ children, tone = "dark", className = "" }) {
  return (
    <p
      className={`text-[11px] font-semibold uppercase tracking-[0.28em] ${
        tone === "light" ? "text-gold-300" : "text-gold-600"
      } ${className}`}
    >
      {children}
    </p>
  );
}

// Email address that may wrap only at the "@" on narrow screens.
export function EmailText({ email }) {
  const [user, domain] = email.split("@");
  return (
    <>
      {user}
      <wbr />@{domain}
    </>
  );
}

// Serif section heading that pairs with <Eyebrow>.
export function SectionTitle({ children, tone = "dark", className = "" }) {
  return (
    <h2
      className={`mt-5 font-display text-[34px] font-medium leading-[1.1] tracking-[-0.015em] sm:text-[44px] ${
        tone === "light" ? "text-white" : "text-navy-900"
      } ${className}`}
    >
      {children}
    </h2>
  );
}

const contactItems = [
  { icon: MapPin, label: "Visit us", value: site.location, sub: site.postal },
  { icon: Clock, label: "Opening hours", value: site.hours },
  { icon: Mail, label: "Email", value: <EmailText email={site.email} />, href: `mailto:${site.email}` },
];

// Closing "get in touch" panel used at the bottom of the public pages.
export function ContactCta({
  eyebrow = "Submit your samples",
  title = "Ready to send samples to the lab?",
  intro = "Talk to our team about sample requirements, turnaround and pricing, or walk in any day from Monday to Saturday.",
}) {
  return (
    <section className="py-24 lg:py-28">
      <div className="site-container">
        <motion.div
          {...reveal}
          className="relative grid items-center gap-12 overflow-hidden bg-gradient-to-br from-gold-100 via-cream to-white px-6 py-12 ring-1 ring-gold-200/70 sm:px-12 sm:py-14 lg:grid-cols-[1.15fr_1fr] lg:px-16 lg:py-16"
        >
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <SectionTitle>{title}</SectionTitle>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-[17px]">
              {intro}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/contact"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-navy-900 px-7 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-navy-700"
              >
                Contact the lab
                <ArrowRight
                  className="h-4 w-4 text-gold-300 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <a
                href={`tel:${site.phone}`}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-navy-900/15 bg-white/60 px-7 py-3.5 text-[15px] font-semibold text-navy-900 transition-colors duration-200 hover:border-navy-900/30 hover:bg-white"
              >
                <Phone className="h-4 w-4 text-gold-600" aria-hidden="true" />
                {site.phoneDisplay}
              </a>
            </div>
          </div>

          <ul className="grid gap-3">
            {contactItems.map((item) => (
              <li
                key={item.label}
                className="flex items-start gap-4 bg-white/80 p-5 ring-1 ring-navy-900/[0.06] backdrop-blur"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center bg-navy-900 text-gold-300">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                    {item.label}
                  </p>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="mt-1 block break-words font-medium text-navy-900 hover:text-gold-700"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="mt-1 font-medium text-navy-900">{item.value}</p>
                  )}
                  {item.sub && <p className="mt-0.5 text-sm text-slate-500">{item.sub}</p>}
                </div>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
