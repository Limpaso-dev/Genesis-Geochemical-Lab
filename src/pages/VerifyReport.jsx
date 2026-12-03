import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import {
  ArrowRight,
  Check,
  Database,
  Hash,
  LockKeyhole,
  Mail,
  Phone,
  QrCode,
  Search,
} from "lucide-react";
import logo from "../assets/genesis-logo.jpeg";
import { site } from "../data/site";
import { Eyebrow, SectionTitle } from "../components/SiteUI";
import { ease, reveal } from "../utils/motion";

const methods = [
  {
    icon: Hash,
    title: "Enter the job number",
    desc: "Type the job number printed on the certificate into the form above.",
    shows: [
      "Confirms the job number was issued by Genesis",
      "The date the samples were received",
      "The sample type and number of samples",
    ],
  },
  {
    icon: QrCode,
    title: "Scan the QR code",
    desc: "Point your phone camera at the QR code printed on the certificate.",
    shows: [
      "Client and sample details",
      "The full analytical results",
      "The official certificate, ready to download as a PDF",
    ],
  },
];

export default function VerifyReport() {
  const [id, setId] = useState("");
  const navigate = useNavigate();

  const submit = (event) => {
    event.preventDefault();
    const jobNumber = id.trim();
    if (jobNumber) navigate(`/results/${encodeURIComponent(jobNumber)}`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Helmet>
        <title>Verify a Certificate | Genesis Geochemical Laboratory</title>
        <meta
          name="description"
          content="Confirm that a laboratory certificate was issued by Genesis Geochemical Laboratory using its job number or QR code."
        />
        <link rel="canonical" href="https://www.genesislab.co.ke/verify" />
      </Helmet>

      <div className="w-full">
        {/* HERO + FORM */}
        <section className="relative isolate overflow-hidden bg-navy-950 text-white">
          <div className="bg-lab-grid absolute inset-0 -z-10" aria-hidden="true" />
          <div
            className="absolute inset-0 -z-10 bg-[radial-gradient(55%_60%_at_90%_20%,rgba(201,162,74,0.18),transparent_70%),radial-gradient(50%_60%_at_0%_100%,rgba(42,74,115,0.5),transparent_70%)]"
            aria-hidden="true"
          />

          <div className="site-container grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease }}
              >
                <Eyebrow tone="light">Certificate verification</Eyebrow>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1, ease }}
                className="mt-6 font-display text-[42px] font-medium leading-[1.04] tracking-[-0.02em] sm:text-6xl lg:text-[64px]"
              >
                Verify a Genesis
                <br />
                <span className="italic text-gold-300">certificate.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease }}
                className="mt-6 max-w-lg text-base leading-relaxed text-white/70 sm:text-lg"
              >
                Confirm that a certificate was genuinely issued by Genesis Geochemical Laboratory.
                Enter the job number printed on it, or scan its QR code.
              </motion.p>

              <motion.ul
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="mt-10 space-y-3.5 border-t border-white/10 pt-8 text-[15px] text-white/80"
              >
                <li className="flex items-center gap-3">
                  <Database className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                  Checked against our live laboratory records
                </li>
                <li className="flex items-center gap-3">
                  <LockKeyhole className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                  Full results stay private to holders of the certificate
                </li>
              </motion.ul>
            </div>

            <motion.form
              onSubmit={submit}
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2, ease }}
              className="bg-white p-7 text-navy-900 shadow-[0_50px_100px_-40px_rgba(0,0,0,0.7)] sm:p-10"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-navy-900/10">
                  <img src={logo} alt="" className="h-full w-full scale-[1.08] object-cover" />
                </span>
                <div className="leading-tight">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-600">
                    Report verification
                  </p>
                  <p className="mt-1 text-sm text-slate-500">Genesis Geochemical Laboratory</p>
                </div>
              </div>

              <h2 className="mt-8 font-display text-[28px] font-medium leading-tight">
                Check a laboratory result
              </h2>

              <label htmlFor="job-number" className="mt-6 block text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                Job number
              </label>
              <div className="relative mt-2">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="job-number"
                  value={id}
                  onChange={(event) => setId(event.target.value)}
                  placeholder="e.g. GEN.LAB-404"
                  required
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full border border-navy-900/15 bg-cream py-4 pl-12 pr-4 text-base font-medium tracking-wide text-navy-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-gold-500 focus:bg-white focus:ring-4 focus:ring-gold-500/15"
                />
              </div>

              <button
                type="submit"
                className="group mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-500 px-7 py-4 text-[15px] font-semibold text-navy-950 transition-colors duration-200 hover:bg-gold-400"
              >
                Verify certificate
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              <p className="mt-6 flex gap-2.5 border-t border-slate-100 pt-5 text-[13px] leading-relaxed text-slate-500">
                <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                To protect client confidentiality, full results are shown only through the QR code
                printed on the certificate.
              </p>
            </motion.form>
          </div>
        </section>

        {/* TWO WAYS TO VERIFY */}
        <section className="py-24 lg:py-32">
          <div className="site-container">
            <motion.div {...reveal} className="max-w-2xl">
              <Eyebrow>How it works</Eyebrow>
              <SectionTitle>Two ways to verify a certificate</SectionTitle>
              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-[17px]">
                Every certificate we issue carries a unique job number and a QR code. Each one
                shows a different level of detail.
              </p>
            </motion.div>

            <div className="mt-14 grid gap-5 lg:grid-cols-2">
              {methods.map((method, index) => (
                <motion.div
                  key={method.title}
                  {...reveal}
                  transition={{ ...reveal.transition, delay: index * 0.08 }}
                  className="bg-white p-8 ring-1 ring-navy-900/[0.06] sm:p-10"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid h-12 w-12 place-items-center bg-navy-900 text-gold-300">
                      <method.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-3xl font-medium text-navy-900/15">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="mt-8 font-display text-2xl font-medium text-navy-900 sm:text-[28px]">
                    {method.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-600 sm:text-base">
                    {method.desc}
                  </p>

                  <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                    What you will see
                  </p>
                  <ul className="mt-4 space-y-3">
                    {method.shows.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-[15px] text-navy-900">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center bg-gold-50 text-gold-600 ring-1 ring-gold-200">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* HELP */}
        <section className="pb-24 lg:pb-32">
          <div className="site-container">
            <motion.div
              {...reveal}
              className="relative isolate grid items-center gap-8 overflow-hidden bg-navy-950 px-6 py-10 text-white sm:px-12 sm:py-12 lg:grid-cols-[1.4fr_1fr]"
            >
              <div className="bg-lab-grid absolute inset-0 -z-10" aria-hidden="true" />
              <div>
                <Eyebrow tone="light">Need help?</Eyebrow>
                <h2 className="mt-4 font-display text-[28px] font-medium leading-tight sm:text-[34px]">
                  Job number not found?
                </h2>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/70 sm:text-base">
                  Check that it matches the certificate exactly. If it still cannot be found, the
                  certificate may not have been issued by Genesis. Contact us and we will check it
                  for you.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
                <a
                  href={`tel:${site.phone}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-500 px-6 py-3.5 text-[15px] font-semibold text-navy-950 transition-colors duration-200 hover:bg-gold-400"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {site.phoneDisplay}
                </a>
                <a
                  href={`mailto:${site.email}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:border-white/40 hover:bg-white/10"
                >
                  <Mail className="h-4 w-4 text-gold-300" aria-hidden="true" />
                  Email us
                </a>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
