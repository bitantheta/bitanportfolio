import "./EditorialHero.css";

export default function EditorialHero({ heroPhoto }) {
  return (
    <section id="hero" className="editorial" aria-labelledby="hero-name">
      <div className="editorial-copy">
        <h1 id="hero-name"><span>Bitan<svg aria-hidden="true" viewBox="0 0 40 40">
          <path d="M20 0v40M3 10l34 20M3 30l34-20" stroke="currentColor" strokeWidth="9"/>
        </svg></span>{" "}<span>Mukherjee</span></h1>
        <p>I use physics and AI to explore<br/> how industrial processes work.</p>
        <a className="selected-work" href="#projects">
          Selected work
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="20" fill="currentColor"/>
            <path d="M10 20h19m-8-8 8 8-8 8" stroke="white" strokeWidth="2.3" fill="none"/>
          </svg>
        </a>
      </div>
      <div className="hero-location">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M20 9c0 6-8 13-8 13S4 15 4 9a8 8 0 1 1 16 0Z"/><circle cx="12" cy="9" r="2.6"/>
        </svg>
        Kolkata, India
      </div>
      <picture className="hero-portrait">
        <source type="image/avif" srcSet={heroPhoto.avif} />
        <img src={heroPhoto.webp} width="1254" height="1254" alt="Bitan Mukherjee" fetchPriority="high" />
      </picture>
    </section>
  );
}
