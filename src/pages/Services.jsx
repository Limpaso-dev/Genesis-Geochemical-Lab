import { Link } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  FlaskConical,
  MapPin,
  MessagesSquare,
  PackageCheck,
  QrCode,
} from "lucide-react";
import { serviceSlug, services } from "../data/services";
import { site } from "../data/site";
import { ContactCta, Eyebrow, SectionTitle } from "../components/SiteUI";
import { ease, reveal } from "../utils/motion";


const submitSteps = [
  {
    icon: MessagesSquare,
    title: "Get in touch",
    desc: "Call, email or visit us to discuss the analysis you need.",
  },
  {
    icon: PackageCheck,
    title: "Drop off your samples",
    desc: "Bring your samples to our Kehancha laboratory, Monday to Saturday.",
  },
  {
    icon: FlaskConical,
    title: "We analyse",
    desc: "Samples are prepared and analysed using Aqua Regia digestion and AAS.",
  },
  {
    icon: QrCode,
    title: "Receive your certificate",
    desc: "A signed certificate with a QR code that anyone can verify online.",
  },
];

export default function Services() {
  return (
    <MotionConfig reducedMotion="user">
      <Helmet>
        <title>Laboratory Services | Genesis Geochemical Laboratory</title>
        <meta
          name="description"
          content="Explore Genesis Geochemical Laboratory services including soil analysis, mineral analysis, water testing, and assay methods for reliable geochemical results."
        />
        <link rel="canonical" href="https://www.genesislab.co.ke/services" />
      </Helmet>

      <div className="w-full">
        {/* HERO */}
        <section className="relative isolate overflow-hidden bg-navy-950 text-white">
          <motion.img
            src="/elusion.jpeg"
            alt=""
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.6, ease }}
            className="absolute inset-0 -z-20 h-full w-full object-cover object-[70%_40%]"
          />
          <div
            className="absolute inset-0 -z-10 bg-navy-950/80 lg:bg-transparent lg:bg-gradient-to-r lg:from-navy-950 lg:via-navy-950/75 lg:to-navy-950/10"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent"
            aria-hidden="true"
          />

          <div className="site-container py-20 sm:py-28 lg:py-32">
            <div className="max-w-2xl">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease }}
              >
                <Eyebrow tone="light">Our services</Eyebrow>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1, ease }}
                className="mt-6 font-display text-[42px] font-medium leading-[1.04] tracking-[-0.02em] sm:text-6xl lg:text-[68px]"
              >
                Precision. Accuracy.
                <br />
                <span className="italic text-gold-300">Reliability.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease }}
                className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg"
              >
                We provide accurate, reliable and scientifically proven laboratory analysis
                services tailored to industry needs.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3, ease }}
                className="mt-9 flex flex-col gap-3 sm:flex-row"
              >
                <Link
                  to="/contact"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-gold-500 px-7 py-3.5 text-[15px] font-semibold text-navy-950 shadow-[0_12px_30px_-12px_rgba(201,162,74,0.7)] transition-colors duration-200 hover:bg-gold-400"
                >
                  Request Analysis
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:border-white/45 hover:bg-white/10"
                >
                  How to submit samples
                  <ArrowDown className="h-4 w-4 text-gold-300" aria-hidden="true" />
                </a>
              </motion.div>
            </div>

            {/* Quick links to each service */}
            <motion.nav
              aria-label="Services on this page"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="mt-14 flex flex-wrap gap-2.5 border-t border-white/10 pt-8"
            >
              {services.map((service) => (
                <a
                  key={service.title}
                  href={`#${serviceSlug(service.title)}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-4 py-2 text-sm font-medium text-white/85 ring-1 ring-white/15 backdrop-blur transition-colors hover:bg-white/15 hover:text-white"
                >
                  <service.icon className="h-4 w-4 text-gold-300" aria-hidden="true" />
                  {service.title}
                </a>
              ))}
            </motion.nav>
          </div>
        </section>

        {/* SERVICES */}
        <section className="py-24 lg:py-32">
          <div className="site-container">
            <motion.div {...reveal} className="max-w-2xl">
              <Eyebrow>What we analyse</Eyebrow>
              <SectionTitle>Four core laboratory services</SectionTitle>
              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-[17px]">
                Every sample is handled with the same care, from reception through to a signed,
                verifiable certificate.
              </p>
            </motion.div>

            <div className="mt-16 space-y-20 lg:mt-20 lg:space-y-28">
              {services.map((service, index) => {
                const flipped = index % 2 === 1;
                const number = String(index + 1).padStart(2, "0");

                return (
                  <motion.article
                    key={service.title}
                    id={serviceSlug(service.title)}
                    {...reveal}
                    className="grid scroll-mt-28 items-center gap-12 lg:grid-cols-2 lg:gap-20"
                  >
                    {/* Image */}
                    <div className={`relative ${flipped ? "lg:order-2" : ""}`}>
                      <div className="aspect-[4/3] overflow-hidden shadow-[0_40px_80px_-40px_rgba(15,33,54,0.5)] ring-1 ring-navy-900/5">
                        <img
                          src={service.image}
                          alt={service.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                        />
                      </div>
                      <div
                        className={`absolute -bottom-6 flex items-center gap-3 bg-white px-4 py-3 shadow-[0_20px_40px_-20px_rgba(15,33,54,0.45)] ring-1 ring-navy-900/5 ${
                          flipped ? "right-5 sm:right-8" : "left-5 sm:left-8"
                        }`}
                      >
                        <span className="grid h-10 w-10 place-items-center bg-navy-900 text-gold-300">
                          <service.icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="font-display text-2xl font-medium text-gold-600">
                          {number}
                        </span>
                      </div>
                    </div>

                    {/* Copy */}
                    <div className={flipped ? "lg:order-1" : ""}>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">
                        Service {number}
                      </p>
                      <h3 className="mt-3 font-display text-[32px] font-medium leading-[1.1] tracking-[-0.015em] text-navy-900 sm:text-[40px]">
                        {service.title}
                      </h3>
                      <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
                        {service.desc}
                      </p>

                      <ul className="mt-7 flex flex-wrap gap-2.5">
                        {service.tags.map((tag) => (
                          <li
                            key={tag}
                            className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-navy-900 ring-1 ring-navy-900/[0.08]"
                          >
                            <Check className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
                            {tag}
                          </li>
                        ))}
                      </ul>

                      <Link
                        to="/contact"
                        className="group mt-9 inline-flex items-center gap-2 text-[15px] font-semibold text-navy-900"
                      >
                        <span className="border-b border-gold-500 pb-0.5">Request this analysis</span>
                        <ArrowUpRight
                          className="h-4 w-4 text-gold-600 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          className="relative isolate scroll-mt-20 overflow-hidden bg-navy-950 py-24 text-white lg:py-32"
        >
          <div className="bg-lab-grid absolute inset-0 -z-10" aria-hidden="true" />
          <div
            className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_0%_0%,rgba(201,162,74,0.14),transparent_70%)]"
            aria-hidden="true"
          />

          <div className="site-container">
            <motion.div {...reveal} className="max-w-2xl">
              <Eyebrow tone="light">How it works</Eyebrow>
              <SectionTitle tone="light">
                From sample to <span className="italic text-gold-300">certified result.</span>
              </SectionTitle>
              <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-[17px]">
                Submitting samples to Genesis is simple. Here is what to expect.
              </p>
            </motion.div>

            <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {submitSteps.map((step, index) => (
                <motion.li
                  key={step.title}
                  {...reveal}
                  transition={{ ...reveal.transition, delay: index * 0.08 }}
                  className="relative bg-white/[0.04] p-7 ring-1 ring-white/10 backdrop-blur"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid h-12 w-12 place-items-center bg-gold-500/15 text-gold-300 ring-1 ring-gold-400/25">
                      <step.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-3xl font-medium text-white/20">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-7 font-display text-[22px] font-medium">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/65">{step.desc}</p>
                </motion.li>
              ))}
            </ol>

            <motion.div
              {...reveal}
              className="mt-10 flex flex-col gap-4 bg-white/[0.04] px-6 py-5 text-sm text-white/75 ring-1 ring-white/10 sm:flex-row sm:items-center sm:gap-8"
            >
              <span className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-gold-300" aria-hidden="true" />
                {site.location}
              </span>
              <span className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-gold-300" aria-hidden="true" />
                {site.hours}
              </span>
            </motion.div>
          </div>
        </section>

        <ContactCta />
      </div>
    </MotionConfig>
  );
}
