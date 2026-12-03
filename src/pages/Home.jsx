import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  QrCode,
  ShieldCheck,
  Target,
  Timer,
} from "lucide-react";
import logo from "../assets/genesis-logo.jpeg";
import { services } from "../data/services";
import { site } from "../data/site";
import { EmailText, Eyebrow, SectionTitle } from "../components/SiteUI";
import { ease, reveal } from "../utils/motion";

// Drop images into src/assets/home-slider to add them to the lab gallery.
const sliderImageModules = import.meta.glob("../assets/home-slider/*.{jpg,jpeg,png,webp}", {
  eager: true,
  query: "?url",
  import: "default",
});

const sliderImages = Object.values(sliderImageModules);
const labImages = sliderImages.length > 0 ? sliderImages : ["/Testtubes.jpg"];

const pillars = [
  {
    icon: Target,
    title: "Accurate Results",
    desc: "High-precision laboratory analysis you can trust.",
  },
  {
    icon: BadgeCheck,
    title: "Professional Standards",
    desc: "We follow strict scientific and testing protocols.",
  },
  {
    icon: Timer,
    title: "Reliable Service",
    desc: "Timely results with consistent quality assurance.",
  },
];

const steps = [
  {
    title: "Sample reception",
    desc: "Every sample is logged on arrival against a unique job number.",
  },
  {
    title: "Preparation",
    desc: "Drying, crushing and pulverising to a uniform analytical pulp.",
  },
  {
    title: "Digestion & analysis",
    desc: "Aqua Regia digestion followed by Atomic Absorption Spectroscopy.",
  },
  {
    title: "Certified reporting",
    desc: "Signed certificates carrying a QR code for instant online verification.",
  },
];

const sampleRows = [
  { id: "S-01", au: "3.01", cu: "53.95" },
  { id: "S-02", au: "1.48", cu: "41.20" },
  { id: "S-03", au: "0.62", cu: "38.07" },
];

function LabGallery() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const count = labImages.length;

  useEffect(() => {
    if (paused || reduceMotion || count < 2) return undefined;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % count), 5000);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion, count]);

  const go = (step) => setActive((current) => (current + step + count) % count);

  return (
    <div
      className="relative aspect-[4/3] overflow-hidden bg-navy-950 shadow-[0_40px_80px_-40px_rgba(15,33,54,0.55)] lg:aspect-[4/5]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {labImages.map((image, index) => (
        <img
          key={image}
          src={image}
          alt={`Inside the Genesis laboratory, photo ${index + 1} of ${count}`}
          aria-hidden={active !== index}
          className={`absolute inset-0 h-full w-full object-cover object-[50%_30%] transition-[opacity,transform] duration-[1200ms] ${
            active === index ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
          }`}
        />
      ))}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/10 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
        <div className="text-white">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-300">
            Inside the lab
          </p>
          <p className="mt-1.5 font-display text-xl sm:text-2xl">Sample preparation</p>
        </div>

        {count > 1 && (
          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-medium tabular-nums text-white/70 sm:block">
              {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white hover:text-navy-900"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white hover:text-navy-900"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {count > 1 && (
        <div className="absolute left-5 right-5 top-5 flex gap-1.5 sm:left-7 sm:right-7 sm:top-7">
          {labImages.map((image, index) => (
            <span
              key={image}
              className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${
                active === index ? "bg-gold-400" : "bg-white/30"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <Helmet>
        <title>Genesis Geochemical Laboratory | Soil, Water & Mineral Testing in Kenya</title>
        <meta
          name="description"
          content="Genesis Geochemical Laboratory provides accurate soil, mineral, and water analysis services in Kenya using modern geochemical testing methods."
        />
        <meta
          name="keywords"
          content="geochemical laboratory Kenya, soil testing Kenya, mineral analysis lab, water testing Kenya, Genesis Geochemical Laboratory"
        />
        <link rel="canonical" href="https://www.genesislab.co.ke/" />
      </Helmet>

      <div className="w-full">
        {/* HERO */}
        <section className="relative isolate overflow-hidden bg-navy-950 text-white">
          {/* Storefront sign, full width above the headline */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease }}
            className="relative mx-auto max-w-[1600px]"
          >
            <img
              src="/genv%20hero.jpeg"
              alt="The Genesis Geochemical Laboratory sign, showing opening hours Monday to Saturday, 6am to 6pm"
              fetchPriority="high"
              className="aspect-[1280/591] w-full object-cover sm:aspect-[12/5]"
            />
            <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gold-500" aria-hidden="true" />

            {/* Element tile, aligned to the page content */}
            <div className="pointer-events-none absolute inset-0 hidden sm:block" aria-hidden="true">
              <div className="site-container relative h-full">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, delay: 0.6, ease }}
                  className="absolute right-0 top-6 flex h-28 w-28 flex-col justify-between bg-gradient-to-br from-gold-300 via-gold-500 to-gold-700 p-3 text-navy-950 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.6)] lg:top-8"
                >
                  <div className="flex justify-between text-[10px] font-semibold tabular-nums">
                    <span>79</span>
                    <span>196.97</span>
                  </div>
                  <div>
                    <p className="font-display text-[38px] font-semibold leading-none">Au</p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em]">Gold</p>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Headline and actions */}
          <div className="relative">
            <div className="bg-lab-grid absolute inset-0 -z-10" aria-hidden="true" />
            <div
              className="absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_85%_20%,rgba(201,162,74,0.16),transparent_70%),radial-gradient(50%_70%_at_0%_100%,rgba(42,74,115,0.55),transparent_70%)]"
              aria-hidden="true"
            />

            <div className="site-container pb-32 pt-12 sm:pt-16 lg:pb-40 lg:pt-20">
              <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
                <div>
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2, ease }}
                  >
                    <Eyebrow tone="light">Geochemical Laboratory · Kehancha, Kenya</Eyebrow>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3, ease }}
                    className="mt-6 font-display text-[42px] font-medium leading-[1.04] tracking-[-0.02em] sm:text-6xl lg:text-[68px]"
                  >
                    Accurate assays.
                    <br />
                    <span className="italic text-gold-300">Results you can trust.</span>
                  </motion.h1>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.4, ease }}
                  className="lg:pb-2"
                >
                  <p className="max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
                    Gold assay, soil, mineral and water analysis by Aqua Regia digestion and Atomic
                    Absorption Spectroscopy, reported on certificates that anyone can verify online.
                  </p>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Link
                      to="/contact"
                      className="group inline-flex items-center justify-center gap-2 rounded-full bg-gold-500 px-7 py-3.5 text-[15px] font-semibold text-navy-950 shadow-[0_12px_30px_-12px_rgba(201,162,74,0.7)] transition-colors duration-200 hover:bg-gold-400"
                    >
                      Request an analysis
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                    <Link
                      to="/verify"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:border-white/40 hover:bg-white/10"
                    >
                      <ShieldCheck className="h-4 w-4 text-gold-300" aria-hidden="true" />
                      Verify a certificate
                    </Link>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* PILLARS (overlaps hero) */}
        <section className="relative z-10 -mt-20 lg:-mt-24">
          <div className="site-container">
            <motion.div
              {...reveal}
              aria-label="Why choose Genesis"
              className="grid divide-y divide-navy-900/[0.06] bg-white shadow-[0_40px_80px_-40px_rgba(15,33,54,0.45)] ring-1 ring-navy-900/5 md:grid-cols-3 md:divide-x md:divide-y-0"
            >
              {pillars.map((pillar) => (
                <div key={pillar.title} className="flex gap-4 p-7 sm:p-8 md:flex-col lg:flex-row">
                  <span className="grid h-12 w-12 shrink-0 place-items-center bg-gold-50 text-gold-600 ring-1 ring-gold-100">
                    <pillar.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-medium text-navy-900">{pillar.title}</h2>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600">{pillar.desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* SERVICES */}
        <section className="py-24 lg:py-32">
          <div className="site-container">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <motion.div {...reveal} className="max-w-2xl">
                <Eyebrow>What we analyse</Eyebrow>
                <h2 className="mt-5 font-display text-[34px] font-medium leading-[1.1] tracking-[-0.015em] text-navy-900 sm:text-[44px]">
                  Laboratory services for mining, agriculture &amp; environment
                </h2>
              </motion.div>

              <motion.div {...reveal}>
                <Link
                  to="/services"
                  className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[15px] font-semibold text-navy-900"
                >
                  <span className="border-b border-gold-500 pb-0.5">View all services</span>
                  <ArrowRight
                    className="h-4 w-4 text-gold-600 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </motion.div>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
              {services.map((service, index) => (
                <motion.div
                  key={service.title}
                  {...reveal}
                  transition={{ ...reveal.transition, delay: index * 0.08 }}
                >
                  <Link
                    to="/services"
                    className="group flex h-full flex-col overflow-hidden bg-white ring-1 ring-navy-900/[0.06] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(15,33,54,0.4)]"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden sm:aspect-[4/3]">
                      <img
                        src={service.image}
                        alt={service.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute left-4 top-4 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold tabular-nums tracking-wider text-navy-900 backdrop-blur">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <service.icon className="h-5 w-5 text-gold-600" aria-hidden="true" />
                      <h3 className="mt-4 font-display text-[22px] font-medium text-navy-900">{service.title}</h3>
                      <p className="mt-2 flex-1 text-[15px] leading-relaxed text-slate-600">{service.desc}</p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                        Learn more
                        <ArrowUpRight
                          className="h-4 w-4 text-gold-600 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* INSIDE THE LAB */}
        <section className="bg-white py-24 lg:py-32">
          <div className="site-container grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <motion.div {...reveal}>
              <LabGallery />
            </motion.div>

            <motion.div {...reveal}>
              <Eyebrow>Inside our laboratory</Eyebrow>
              <h2 className="mt-5 font-display text-[34px] font-medium leading-[1.1] tracking-[-0.015em] text-navy-900 sm:text-[44px]">
                Advanced laboratory processes
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-[17px]">
                Our laboratory uses modern geochemical techniques and analytical equipment to
                deliver accurate, reliable and consistent results for every sample type.
              </p>

              <ol className="mt-10 space-y-0">
                {steps.map((step, index) => (
                  <li key={step.title} className="relative flex gap-5 pb-8 last:pb-0">
                    {index < steps.length - 1 && (
                      <span
                        className="absolute left-[19px] top-11 h-[calc(100%-2.75rem)] w-px bg-gradient-to-b from-gold-300 to-navy-100"
                        aria-hidden="true"
                      />
                    )}
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold-300 bg-gold-50 font-display text-sm font-semibold text-gold-700">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="pt-1.5">
                      <h3 className="text-[17px] font-semibold text-navy-900">{step.title}</h3>
                      <p className="mt-1 text-[15px] leading-relaxed text-slate-600">{step.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </motion.div>
          </div>
        </section>

        {/* VERIFIED RESULTS */}
        <section className="relative isolate overflow-hidden bg-navy-950 py-24 text-white lg:py-32">
          <div className="bg-lab-grid absolute inset-0 -z-10" aria-hidden="true" />
          <div
            className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_100%_50%,rgba(201,162,74,0.16),transparent_70%)]"
            aria-hidden="true"
          />

          <div className="site-container grid items-center gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
            <motion.div {...reveal}>
              <Eyebrow tone="light">Verified reporting</Eyebrow>
              <h2 className="mt-5 font-display text-[34px] font-medium leading-[1.1] tracking-[-0.015em] sm:text-[44px]">
                Every certificate is{" "}
                <span className="italic text-gold-300">verifiable in seconds.</span>
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-[17px]">
                Clients, buyers and partners can confirm that a report was issued by Genesis and
                view its results online, without having to call the lab.
              </p>

              <ul className="mt-8 space-y-3.5">
                {[
                  "A unique job number on every certificate",
                  "Scan the QR code to view the results online",
                  "Download the official PDF copy at any time",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[15px] text-white/85">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold-500/15 text-gold-300 ring-1 ring-gold-400/30">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                to="/verify"
                className="group mt-10 inline-flex items-center gap-2 rounded-full bg-gold-500 px-7 py-3.5 text-[15px] font-semibold text-navy-950 transition-colors duration-200 hover:bg-gold-400"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Verify a certificate
              </Link>
            </motion.div>

            {/* Example certificate */}
            <motion.figure
              {...reveal}
              transition={{ ...reveal.transition, delay: 0.1 }}
              className="overflow-hidden bg-white text-navy-900 shadow-[0_50px_100px_-40px_rgba(0,0,0,0.7)]"
            >
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-5 sm:px-7">
                <div className="flex items-center gap-3">
                  <img src={logo} alt="" className="h-10 w-10 rounded-full object-cover" />
                  <div className="leading-tight">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-600">
                      Certificate of Analysis
                    </p>
                    <p className="mt-1 font-display text-lg">Genesis Geochemical Laboratory</p>
                  </div>
                </div>
                <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100 sm:inline-flex">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Verified
                </span>
              </div>

              <dl className="grid grid-cols-3 gap-4 bg-slate-50/70 px-6 py-4 text-[12px] sm:px-7">
                {[
                  { label: "Job No.", value: "GEN.LAB-404" },
                  { label: "Method", value: "Aqua Regia / AAS" },
                  { label: "Units", value: "ppm" },
                ].map((meta) => (
                  <div key={meta.label}>
                    <dt className="text-slate-500">{meta.label}</dt>
                    <dd className="mt-0.5 font-semibold text-navy-900">{meta.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="px-6 py-5 sm:px-7">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-[11px] uppercase tracking-[0.14em] text-slate-500">
                      <th scope="col" className="pb-3 font-semibold">Sample ID</th>
                      <th scope="col" className="pb-3 text-right font-semibold">Au (ppm)</th>
                      <th scope="col" className="pb-3 text-right font-semibold">Cu (ppm)</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {sampleRows.map((row) => (
                      <tr key={row.id} className="border-t border-slate-100">
                        <td className="py-3.5 font-medium">{row.id}</td>
                        <td className="py-3.5 text-right font-semibold text-gold-700">{row.au}</td>
                        <td className="py-3.5 text-right">{row.cu}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <figcaption className="flex items-center gap-4 border-t border-slate-100 bg-navy-50/60 px-6 py-4 sm:px-7">
                <span className="grid h-11 w-11 shrink-0 place-items-center bg-white text-navy-900 ring-1 ring-navy-100">
                  <QrCode className="h-6 w-6" aria-hidden="true" />
                </span>
                <p className="text-[12.5px] leading-snug text-slate-600">
                  <span className="font-semibold text-navy-900">Scan to verify.</span> Example
                  certificate; values shown are for illustration only.
                </p>
              </figcaption>
            </motion.figure>
          </div>
        </section>

        {/* VISIT THE LAB (storefront sign) */}
        <section className="py-24 lg:py-32">
          <div className="site-container">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <motion.div {...reveal} className="max-w-2xl">
                <Eyebrow>Visit the laboratory</Eyebrow>
                <SectionTitle>Ready to send samples to the lab?</SectionTitle>
                <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-[17px]">
                  Walk in with your samples any day from Monday to Saturday, or talk to our team
                  first about sample requirements, turnaround and pricing.
                </p>
              </motion.div>

              <motion.div {...reveal} className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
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
              </motion.div>
            </div>

            <motion.figure
              {...reveal}
              className="mt-12 overflow-hidden bg-navy-950 shadow-[0_50px_100px_-40px_rgba(15,33,54,0.55)]"
            >
              <img
                src="/genesis-gate.jpeg"
                alt="The entrance to Genesis Geochemical Laboratory on Kehancha-Migori Road"
                loading="lazy"
                className="aspect-[12/5] w-full object-cover object-[50%_38%]"
              />

              <figcaption className="grid gap-px bg-white/10 text-white sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { icon: MapPin, label: "Visit us", value: site.location, sub: site.postal },
                  { icon: Clock, label: "Opening hours", value: site.hours },
                  {
                    icon: Phone,
                    label: "Call us",
                    value: site.phoneDisplay,
                    href: `tel:${site.phone}`,
                  },
                  {
                    icon: Mail,
                    label: "Email",
                    value: <EmailText email={site.email} />,
                    href: `mailto:${site.email}`,
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-4 bg-navy-950 p-6 lg:p-7">
                    <span className="grid h-11 w-11 shrink-0 place-items-center bg-white/[0.06] text-gold-300 ring-1 ring-white/10">
                      <item.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
                        {item.label}
                      </p>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="mt-1 block break-words font-medium text-white transition-colors hover:text-gold-300"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="mt-1 font-medium text-white">{item.value}</p>
                      )}
                      {item.sub && <p className="mt-0.5 text-sm text-white/55">{item.sub}</p>}
                    </div>
                  </div>
                ))}
              </figcaption>
            </motion.figure>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
