import { Droplets, FlaskConical, Mountain, Sprout } from "lucide-react";

// Laboratory services, shown on the homepage and the Services page.
export const services = [
  {
    icon: FlaskConical,
    title: "Assay Methods",
    desc: "Aqua Regia digestion and AAS for precise element detection.",
    image: "/Assay.jpg",
    tags: ["Aqua Regia digestion", "Atomic Absorption (AAS)", "Gold & copper in ppm"],
  },
  {
    icon: Sprout,
    title: "Soil Analysis",
    desc: "Comprehensive soil testing for mineral composition and quality.",
    image: "/soil-samp.jpg",
    tags: ["Mineral composition", "Soil quality"],
  },
  {
    icon: Mountain,
    title: "Mineral Analysis",
    desc: "Detailed mineral testing using advanced laboratory techniques.",
    image: "/Rocks.jpg",
    tags: ["Rock & ore samples", "Element detection"],
  },
  {
    icon: Droplets,
    title: "Water Analysis",
    desc: "Accurate testing of water samples for safety and composition.",
    image: "/Water%20Analysis.jpg",
    tags: ["Water safety", "Chemical composition"],
  },
];

// Anchor id for a service's section on the Services page, e.g. "assay-methods".
export const serviceSlug = (title) => title.toLowerCase().replace(/[^a-z]+/g, "-");
