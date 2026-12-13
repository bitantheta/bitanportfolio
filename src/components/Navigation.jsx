import { useEffect, useRef, useState } from "react";
import "./Navigation.css";

const links = [
  ["projects", "Work"], ["experience", "Experience"], ["publications", "Research"],
  ["lab", "Lab"], ["about", "About"], ["contact", "Contact"],
];

export default function Navigation({ project, resumeUrl, toggleTheme }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(project ? "projects" : "");
  const header = useRef(null);
  const menu = useRef(null);
  const progress = useRef(null);

  useEffect(() => {
    let last = window.scrollY;
    const sections = links.map(([id]) => document.getElementById(id)).filter(Boolean);
    function update() {
      const y = Math.max(0, window.scrollY);
      const end = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progress.current.style.transform = `scaleX(${Math.min(y / end, 1)})`;
      if (Math.abs(y - last) > 5 || y < 100) {
        header.current.classList.toggle("nav-away", y > 100 && y > last);
        last = y;
      }
      const marker = window.innerHeight * .32;
      const current = sections.find(section => {
        const rect = section.getBoundingClientRect();
        return rect.top <= marker && rect.bottom > marker;
      });
      setActive(y >= end - 2 ? "contact" : current?.id || (project ? "projects" : ""));
    }
    update();
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [project]);

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (event.key === "Escape") {
        setOpen(false);
        menu.current.focus();
      } else if (event.type === "pointerdown" && !header.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [open]);

  return <header className="site-nav" ref={header} data-open={open}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
    <div ref={progress} className="scroll-progress" aria-hidden="true"/>
    <a className="brand" href={project ? "/" : "#top"} aria-label="Bitan Mukherjee, home" onClick={() => setOpen(false)}>BM.</a>
    <button className="menu-toggle" ref={menu} aria-expanded={open} aria-controls="main-links" onClick={() => setOpen(!open)}>
      {open ? "Close −" : "Menu +"}
    </button>
    <nav id="main-links" aria-label="Main">
      {links.map(([id, label]) => <a key={id} aria-current={active === id ? "location" : undefined}
        href={(project && id !== "contact" ? "/" : "") + "#" + id}
        onClick={() => setOpen(false)}>{label}</a>)}
    </nav>
    <a href={resumeUrl} target="_blank" rel="noreferrer">CV ↗</a>
    <button className="theme-switch" onClick={toggleTheme} aria-label="Switch between light and dark themes">
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.5"/>
        <path fill="currentColor" d="M10 2a8 8 0 0 1 0 16Z"/>
      </svg>
    </button>
  </header>;
}
