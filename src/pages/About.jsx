import { MotionConfig, motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import {
  Check,
  Clock,
  Compass,
  FlaskConical,
  MapPin,
  ShieldCheck,
  Telescope,
  Users,
} from "lucide-react";
import { site } from "../data/site";
import { ContactCta, Eyebrow, SectionTitle } from "../components/SiteUI";
import { ease, reveal } from "../utils/motion";

const facts = [
  { icon: MapPin, label: "Location", value: site.location },
  { icon: Clock, label: "Open", value: "Mon to Sat, 6am to 6pm" },
  { icon: FlaskConical, label: "Methods", value: "Aqua Regia · AAS" },
];

const trust = [
  {
    icon: FlaskConical,
    title: "Certified Methods",
    desc: "We use recognised laboratory procedures such as AAS and Aqua Regia.",
  },
  {
    icon: Users,
    title: "Experienced Team",
    desc: "Skilled professionals ensuring quality and consistency.",
  },
  {
    icon: ShieldCheck,
    title: "Reliable Results",
    desc: "Accurate data you can depend on for critical decisions.",
  },
];

export default function About() {
  return (
    <MotionConfig reducedMotion="user">
      <Helmet>
        <title>About Us | Genesis Geochemical Laboratory</title>
        <meta
          name="description"
          content="Learn about Genesis Geochemical Laboratory, our mission, laboratory standards, and the experienced team delivering accurate geochemical analysis in Kenya."
        />
        <link rel="canonical" href="https://www.genesislab.co.ke/about" />
      </Helmet>

      <div className="w-full">
        {/* HERO */}
        <section className="relative isolate overflow-hidden bg-navy-950 text-white">
          <div className="bg-lab-grid absolute inset-0 -z-10" aria-hidden="true" />
          <div
            className="absolute inset-0 -z-10 bg-[radial-gradient(55%_60%_at_90%_10%,rgba(201,162,74,0.18),transparent_70%),radial-gradient(50%_60%_at_0%_100%,rgba(42,74,115,0.5),transparent_70%)]"
            aria-hidden="true"
          />

          <div className="site-container pb-20 pt-16 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-24">
            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-16">
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease }}
                >
                  <Eyebrow tone="light">About Genesis</Eyebrow>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.1, ease }}
                  className="mt-6 font-display text-[42px] font-medium leading-[1.04] tracking-[-0.02em] sm:text-6xl lg:text-[68px]"
                >
                  Built on precision.
                  <br />
                  <span className="italic text-gold-300">Driven by trust.</span>
                </motion.h1>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease }}
                className="max-w-md text-base leading-relaxed text-white/70 sm:text-lg lg:pb-2"
              >
                Accurate and reliable geochemical testing for soil, mineral and water samples,
                from our laboratory in Kehancha, Kenya.
              </motion.p>
            </div>
          </div>
        </section>

        {/* WHO WE ARE */}
        <section className="py-24 lg:py-32">
          <div className="site-container grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <motion.div {...reveal} className="relative">
              <div className="aspect-[4/5] overflow-hidden shadow-[0_40px_80px_-40px_rgba(15,33,54,0.5)] ring-1 ring-navy-900/5">
                <img
                  src="/labb-team.jpg"
                  alt="Analysts at work in the laboratory"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 right-5 max-w-[240px] bg-white p-5 shadow-[0_24px_50px_-20px_rgba(15,33,54,0.45)] ring-1 ring-navy-900/5 sm:right-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-600">
                  We specialise in
                </p>
                <p className="mt-1.5 font-display text-xl leading-snug text-navy-900">
                  Soil &amp; mineral analysis
                </p>
              </div>
            </motion.div>

            <motion.div {...reveal}>
              <Eyebrow>Who we are</Eyebrow>
              <SectionTitle>A professional analytical facility</SectionTitle>
              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-[17px]">
                Genesis Geochemical Laboratory is a professional analytical facility dedicated to
                providing accurate and reliable geochemical testing services. We specialise in soil
                and mineral analysis using modern laboratory techniques.
              </p>

              <blockquote className="mt-8 border-l-2 border-gold-500 pl-6 font-display text-[22px] italic leading-snug text-navy-900 sm:text-2xl">
                Our goal is to deliver precise results that support decision-making in mining,
                environmental studies, and research.
              </blockquote>

              <dl className="mt-10 grid gap-4 border-t border-navy-900/[0.08] pt-8 sm:grid-cols-3">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex gap-3 sm:flex-col">
                    <fact.icon className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                        {fact.label}
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-navy-900">{fact.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </motion.div>
          </div>
        </section>

        {/* MISSION & VISION */}
        <section className="bg-white py-24 lg:py-32">
          <div className="site-container">
            <motion.div {...reveal} className="mx-auto max-w-2xl text-center">
              <Eyebrow>Our purpose</Eyebrow>
              <SectionTitle>What drives us</SectionTitle>
            </motion.div>

            <div className="mt-14 grid gap-5 lg:grid-cols-2">
              <motion.div
                {...reveal}
                className="relative isolate overflow-hidden bg-navy-950 p-8 text-white sm:p-12"
              >
                <div className="bg-lab-grid absolute inset-0 -z-10" aria-hidden="true" />
                <span className="grid h-12 w-12 place-items-center bg-gold-500/15 text-gold-300 ring-1 ring-gold-400/25">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-8 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-300">
                  Our mission
                </h3>
                <p className="mt-4 font-display text-2xl leading-snug sm:text-[28px]">
                  To provide high-quality, accurate, and timely geochemical analysis services that
                  meet international standards.
                </p>
              </motion.div>

              <motion.div
                {...reveal}
                transition={{ ...reveal.transition, delay: 0.1 }}
                className="bg-gradient-to-br from-gold-50 via-cream to-white p-8 ring-1 ring-gold-200/70 sm:p-12"
              >
                <span className="grid h-12 w-12 place-items-center bg-navy-900 text-gold-300">
                  <Telescope className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-8 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-700">
                  Our vision
                </h3>
                <p className="mt-4 font-display text-2xl leading-snug text-navy-900 sm:text-[28px]">
                  To be a trusted leader in geochemical laboratory services across the region.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* LEADERSHIP */}
        <section className="py-24 lg:py-32">
          <div className="site-container">
            <motion.div
              {...reveal}
              className="grid overflow-hidden bg-white shadow-[0_40px_80px_-50px_rgba(15,33,54,0.5)] ring-1 ring-navy-900/[0.06] lg:grid-cols-[1.1fr_1fr]"
            >
              <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[460px]">
                <img
                  src="/manager.jpeg"
                  alt="Fostine Maroa Gitiba, Laboratory Director"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
                />
              </div>

              <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-14">
                <Eyebrow>The management</Eyebrow>
                <h2 className="mt-5 font-display text-[34px] font-medium leading-[1.1] tracking-[-0.015em] text-navy-900 sm:text-[40px]">
                  Fostine Maroa Gitiba
                </h2>
                <p className="mt-2 text-sm font-semibold uppercase tracking-[0.18em] text-gold-600">
                  Laboratory Director
                </p>
                <p className="mt-6 text-base leading-relaxed text-slate-600 sm:text-[17px]">
                  Oversees laboratory operations, ensuring high standards in geochemical analysis,
                  quality control, and research excellence.
                </p>

                <ul className="mt-8 flex flex-wrap gap-2.5">
                  {["Laboratory operations", "Quality control", "Research excellence"].map(
                    (area) => (
                      <li
                        key={area}
                        className="inline-flex items-center gap-2 rounded-full bg-cream px-3.5 py-1.5 text-sm font-medium text-navy-900 ring-1 ring-navy-900/[0.08]"
                      >
                        <Check className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
                        {area}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            </motion.div>
          </div>
        </section>

        {/* WHY TRUST US */}
        <section className="bg-white py-24 lg:py-32">
          <div className="site-container">
            <motion.div {...reveal} className="max-w-2xl">
              <Eyebrow>Why trust us</Eyebrow>
              <SectionTitle>Standards you can rely on</SectionTitle>
            </motion.div>

            <div className="mt-14 grid gap-5 md:grid-cols-3">
              {trust.map((item, index) => (
                <motion.div
                  key={item.title}
                  {...reveal}
                  transition={{ ...reveal.transition, delay: index * 0.08 }}
                  className="group bg-cream p-8 ring-1 ring-navy-900/[0.06] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(15,33,54,0.35)]"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid h-12 w-12 place-items-center bg-white text-gold-600 ring-1 ring-gold-200">
                      <item.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-3xl font-medium text-navy-900/15">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-8 font-display text-2xl font-medium text-navy-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <ContactCta
          eyebrow="Work with us"
          title="Have samples ready for analysis?"
        />
      </div>
    </MotionConfig>
  );
}
