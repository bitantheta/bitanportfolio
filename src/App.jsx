import FlowLab from "./components/FlowLab";
import Contact from "./components/Contact";
import { Experience, Publications } from "./components/Background";
import { CaseStudy, HeatDesign, SteelRoutes } from "./components/CaseStudy";
import { Suspense, lazy, useEffect, useState } from "react";
import Navigation from "./components/Navigation";
import { projects, projectIndex, projectPath } from "./projects";

const Project01 = lazy(() => import("./project01").then((module) => ({ default: module.Project01 })));
const Project03 = lazy(() => import("./project03").then((module) => ({ default: module.Project03 })));
import Leadership from "./components/Leadership";

import SelectedWork from "./components/SelectedWork";
import EditorialHero from "./components/EditorialHero";

const cdnBase = import.meta.env.VITE_IMAGE_CDN_BASE?.replace(/\/$/, "");
const assetUrl = (relativePath) => {
  const cleanPath = relativePath.replace(/^\//, "");
  return cdnBase ? `${cdnBase}/${cleanPath}` : `${import.meta.env.BASE_URL}${cleanPath}`;
};
const resumeUrl = `${import.meta.env.BASE_URL}Resume-Bitan-Mukherjee.pdf`;

const THEME_STORAGE_KEY = "portfolio_theme";

function getInitialTheme() {
  if (typeof window === "undefined") return "light";

  try {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
  } catch {
    // Use the editorial default when storage is unavailable.
  }

  return "light";
}

export default function App({ pathname = typeof window === "undefined" ? "/" : window.location.pathname } = {}) {
  const abInbevLogo = assetUrl("assets/abinbev-512.webp");
  const izmirLogo = assetUrl("assets/izmir-512.webp");
  const iiscLogo = assetUrl("assets/iisc-512.webp");
  const iimLogo = assetUrl("assets/iim-512.webp");
  const heroPhoto = {
    avif: assetUrl("assets/bitan-portrait.avif"),
    webp: assetUrl("assets/bitan-portrait.webp")
  };
  const index = projectIndex(pathname);

  useEffect(() => {
    if (index !== -1) {
      document.title = projects[index][1] + " | Bitan Mukherjee";
      return;
    }
    const hash = window.location.hash.slice(1);
    if (projects.some(([id]) => id === hash)) {
      window.location.replace(projectPath(hash));
    } else if (hash) {
      document.getElementById(hash)?.scrollIntoView({ behavior: "instant" });
    }
  }, [index]);

  const [theme, setTheme] = useState(getInitialTheme);

  const isDark = theme === "dark";

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.style.colorScheme = theme;

    const themeColor = document.querySelector('meta[name="theme-color"]');
    themeColor?.setAttribute("content", isDark ? "#141412" : "#f5f1e8");

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Browsers can disable storage; the in-session toggle should still work.
    }
  }, [theme, isDark]);

  const certifications = [
  {
    title: "Machine Learning Specialization",
    issuer: "Stanford Online",
    date: "Mar 2025",
    image: {
      avif: assetUrl("certificates/ml-specialization-1200.avif"),
      webp: assetUrl("certificates/ml-specialization-1200.webp")
    },
    link: "https://coursera.org/verify/F6XLC63PI9XH",
  },
  {
    title: "Unsupervised Learning, Recommenders, RL",
    issuer: "Stanford Online",
    date: "Mar 2025",
    image: {
      avif: assetUrl("certificates/unsupervised-rl-1200.avif"),
      webp: assetUrl("certificates/unsupervised-rl-1200.webp")
    },
    link: "https://coursera.org/verify/M4G9BP49QCPC",
  },
  {
    title: "Advanced Learning Algorithms",
    issuer: "Stanford Online",
    date: "Dec 2024",
    image: {
      avif: assetUrl("certificates/advanced-algos-1200.avif"),
      webp: assetUrl("certificates/advanced-algos-1200.webp")
    },
    link: "https://coursera.org/verify/DTZTW27XI5RX",
  },
  {
    title: "Introduction to Graph Algorithms",
    issuer: "IISc Bangalore",
    date: "Oct 2024",
    image: {
      avif: assetUrl("certificates/graph-algos-1200.avif"),
      webp: assetUrl("certificates/graph-algos-1200.webp")
    },
    link: "https://archive.nptel.ac.in/noc/Ecertificate/?q=NPTEL24CS70S33920025502651252",
  },
  {
    title: "Introduction to Machine Learning",
    issuer: "IIT Kharagpur",
    date: "Oct 2024",
    image: {
      avif: assetUrl("certificates/iit-ml-1200.avif"),
      webp: assetUrl("certificates/iit-ml-1200.webp")
    },
    link: "https://archive.nptel.ac.in/noc/Ecertificate/?q=NPTEL24CS81S43920053802651252",
  },
  {
    title: "Python for Data Science",
    issuer: "IIT Madras",
    date: "Oct 2024",
    image: {
      avif: assetUrl("certificates/python-ds-1200.avif"),
      webp: assetUrl("certificates/python-ds-1200.webp")
    },
    link: "https://archive.nptel.ac.in/noc/Ecertificate/?q=NPTEL24CS68S13920012202651252",
  },
];

  return (
    <div className="app-shell" id="top">
      <Navigation toggleTheme={toggleTheme} resumeUrl={resumeUrl} project={index !== -1} />
      {index !== -1 ? (
        <main className="project-page">
          <CaseStudy index={index}>
            <Suspense fallback={<p role="status">Loading interactive model…</p>}>
              {index === 0 && <Project01 isDark={isDark} />}
              {index === 1 && <HeatDesign />}
              {index === 2 && <Project03 isDark />}
              {index === 3 && <SteelRoutes />}
            </Suspense>
          </CaseStudy>
        </main>
      ) : (
        <main>
          <EditorialHero heroPhoto={heroPhoto} />

<section id="about" aria-labelledby="intro-label">
  <div className="intro-body">
    <h2 id="intro-label">About me</h2>
    <p className="intro-lead">I grew up in <em>Kolkata.</em></p>
    <p className="intro-story">
      I study chemical engineering at Jadavpur University. During my internship at
      AB InBev, I saw how teams make decisions on the plant floor. Now I build
      models to answer practical questions, like which pump can deliver the flow a process needs.
    </p>
  </div>
  <ul aria-label="Education, industry and research" className="affiliations">
    {[
      ["Jadavpur University", assetUrl("assets/ju-512.webp")],
      ["AB InBev India", abInbevLogo],
      ["IISc Bengaluru", iiscLogo],
      ["Izmir Institute of Technology", izmirLogo],
      ["IIM Ranchi", iimLogo],
    ].map(([name, logo]) => (
      <li key={name}>
        <img src={logo} alt="" className={logo === abInbevLogo ? "wordmark" : ""} decoding="async" />
        {name}
      </li>
    ))}
  </ul>
</section>

{/* ================= PROJECTS ================= */}
<section aria-labelledby="work-title" id="projects" className="bg-[#f8fafc] dark:bg-[#080808] text-slate-900 dark:text-slate-50 transition-colors duration-300">

  <SelectedWork />
</section>

<Experience logos={[abInbevLogo, izmirLogo, iiscLogo, iimLogo]} />
<Publications />
<FlowLab />

<section id="certifications" aria-labelledby="credentials-heading">
  <div>
    <h2 id="credentials-heading">Certifications<span>.</span></h2>
    <details className="tool-list">
      <summary>Technical skills</summary>
      <dl>
        <dt>Process modelling</dt>
        <dd>Fluid flow, heat transfer, reaction kinetics, transport phenomena and CFD</dd>
        <dt>Machine learning</dt>
        <dd>PINNs, LSTMs, graph neural networks, constrained learning and optimisation</dd>
        <dt>Tools and languages</dt>
        <dd>Python, MATLAB, OpenFOAM, C/C++, Git and Linux</dd>
      </dl>
    </details>
  </div>
  <div>
    {certifications.map(({ title, issuer, date, image, link }) => (
      <details key={link} className="credential">
        <summary><strong>{title}</strong><span>{issuer} · {date}</span></summary>
        <picture>
          <source type="image/avif" srcSet={image.avif} />
          <img src={image.webp} alt={title + " certificate"} loading="lazy" />
        </picture>
        <a href={link} target="_blank" rel="noreferrer">Verify with issuer ↗</a>
      </details>
    ))}
  </div>
</section>

<Leadership assetUrl={assetUrl} />

        </main>
      )}
      <Contact resumeUrl={resumeUrl} />
    </div>
  );
}
