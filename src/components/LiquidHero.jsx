import { useEffect, useRef, useState } from "react";

const TRAIL_LENGTH = 18;

function formatLiveClock(date) {
  const timeStr = date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const dateStr = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return { timeStr, dateStr };
}

export default function LiquidHero({
  isDark,
  toggleTheme,
  scrollToSection,
  activeSection,
  resumeUrl,
  heroPhoto,
  revealPhoto,
}) {
  const heroRef = useRef(null);
  const circleRefs = useRef([]);
  const pointerRef = useRef({ x: -500, y: -500, active: false, lastMove: 0 });
  const trailRef = useRef(
    Array.from({ length: TRAIL_LENGTH }, () => ({
      x: -500,
      y: -500,
      r: 0,
      vx: 0,
      vy: 0,
    }))
  );

  const [clock, setClock] = useState(() => formatLiveClock(new Date()));

  useEffect(() => {
    const timer = setInterval(() => {
      setClock(formatLiveClock(new Date()));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Lando Norris-style liquid metaball cursor trail (60fps, zero React re-renders)
  useEffect(() => {
    let rafId;
    let time = 0;

    const handlePointerMove = (e) => {
      const el = heroRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const clientX = e.clientX ?? e.touches?.[0]?.clientX;
      const clientY = e.clientY ?? e.touches?.[0]?.clientY;
      if (clientX === undefined || clientY === undefined) return;

      const x = clientX - rect.left;
      const y = clientY - rect.top;

      if (!pointerRef.current.active) {
        trailRef.current.forEach((p) => {
          p.x = x;
          p.y = y;
        });
      }

      pointerRef.current.x = x;
      pointerRef.current.y = y;
      pointerRef.current.active = true;
      pointerRef.current.lastMove = performance.now();
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    const el = heroRef.current;
    if (el) {
      el.addEventListener("pointermove", handlePointerMove, { passive: true });
      el.addEventListener("pointerleave", handlePointerLeave);
      el.addEventListener("touchmove", handlePointerMove, { passive: true });
    }

    const animate = () => {
      time += 0.04;
      const now = performance.now();
      const isMoving = pointerRef.current.active && now - pointerRef.current.lastMove < 140;
      const trail = trailRef.current;

      // Head follows pointer with fluid spring
      const head = trail[0];
      head.x += (pointerRef.current.x - head.x) * 0.34;
      head.y += (pointerRef.current.y - head.y) * 0.34;
      const targetHeadR = isMoving ? 68 : pointerRef.current.active ? 38 : 0;
      head.r += (targetHeadR - head.r) * 0.14;

      // Subsequent blobs follow previous blob with organic wobble
      for (let i = 1; i < TRAIL_LENGTH; i++) {
        const prev = trail[i - 1];
        const curr = trail[i];
        const ease = Math.max(0.16, 0.34 - i * 0.01);

        const wobbleX = Math.sin(time * 1.4 + i * 0.65) * (isMoving ? 1.8 : 0.4);
        const wobbleY = Math.cos(time * 1.2 + i * 0.55) * (isMoving ? 1.8 : 0.4);

        curr.x += (prev.x - curr.x) * ease + wobbleX;
        curr.y += (prev.y - curr.y) * ease + wobbleY;

        const decay = 1 - i / TRAIL_LENGTH;
        const targetR = head.r * Math.pow(decay, 0.65);
        curr.r += (targetR - curr.r) * 0.18;
      }

      // Update SVG mask circles directly
      for (let i = 0; i < TRAIL_LENGTH; i++) {
        const circle = circleRefs.current[i];
        if (circle) {
          circle.setAttribute("cx", trail[i].x.toFixed(1));
          circle.setAttribute("cy", trail[i].y.toFixed(1));
          circle.setAttribute("r", Math.max(0, trail[i].r).toFixed(1));
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      if (el) {
        el.removeEventListener("pointermove", handlePointerMove);
        el.removeEventListener("pointerleave", handlePointerLeave);
        el.removeEventListener("touchmove", handlePointerMove);
      }
    };
  }, []);

  const renderHeroLayer = (isRevealLayer) => {
    const bgClass = isRevealLayer
      ? isDark
        ? "bg-[#ECEBE6] text-[#111111]"
        : "bg-[#0E0E0E] text-[#ECEBE6]"
      : isDark
        ? "bg-[#080808] text-[#ECEBE6]"
        : "bg-[#ECEBE6] text-[#111111]";

    const subTextClass = isRevealLayer
      ? isDark
        ? "text-[#111111]/75"
        : "text-[#ECEBE6]/75"
      : isDark
        ? "text-[#ECEBE6]/70"
        : "text-[#111111]/70";

    return (
      <div className={`absolute inset-0 flex flex-col justify-between overflow-hidden ${bgClass} transition-colors duration-300`}>
        {/* Subtle stone / paper texture */}
        <div className="grain-overlay pointer-events-none opacity-[0.06]" />

        {/* TOP BAR */}
        <header className="relative z-30 flex items-center justify-between px-5 sm:px-8 md:px-10 pt-5 sm:pt-6">
          {/* Top Left: Surname */}
          <button
            onClick={() => scrollToSection("hero")}
            className="text-xs sm:text-sm font-extrabold tracking-[0.14em] uppercase bg-transparent border-none cursor-pointer p-0 text-current"
          >
            MUKHERJEE
          </button>

          {/* Top Center: 3 Nav Options */}
          <nav className="flex items-center gap-7 sm:gap-14 md:gap-20 text-xs sm:text-sm font-medium tracking-wide border-0 shadow-none bg-transparent">
            {[
              { label: "Experience", id: "experience" },
              { label: "Projects", id: "projects" },
              { label: "Contact", id: "contact" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`bg-transparent border-none cursor-pointer p-0 text-current transition-opacity ${
                  activeSection === item.id ? "opacity-100 underline underline-offset-4" : "opacity-80 hover:opacity-100"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Top Right: CV Button + subtle theme toggle */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              type="button"
              aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
              className="p-2 rounded-[2px] border border-current/15 opacity-75 hover:opacity-100 transition cursor-pointer bg-transparent text-current hidden sm:inline-flex"
            >
              {isDark ? (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
                </svg>
              )}
            </button>

            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 sm:px-5 py-2 rounded-[2px] bg-[#0055FF] hover:bg-[#0044CC] text-white text-xs sm:text-sm font-semibold tracking-tight transition-colors shadow-sm"
            >
              View CV
            </a>
          </div>
        </header>

        {/* MASSIVE EDGE-TO-EDGE DISPLAY NAME (LIKE VARGA) */}
        <div className="relative z-10 w-full px-3 sm:px-6 md:px-8 pt-2 sm:pt-0 pointer-events-none">
          <h1
            style={{ fontFamily: "'Montserrat', sans-serif" }}
            className="w-full text-center font-black uppercase tracking-[0.02em] leading-[0.84] text-[24.5vw] sm:text-[23.5vw] md:text-[23vw] select-none"
          >
            BITAN
          </h1>
        </div>

        {/* CENTER PORTRAIT (FULL NATURAL SHOULDERS OVERLAPPING DISPLAY TEXT) */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-20 w-[98vw] max-w-[1050px] h-[58vh] sm:h-[66vh] md:h-[72vh] pointer-events-none flex items-end justify-center overflow-visible">
          <picture className="h-full flex items-end justify-center">
            <source
              type="image/avif"
              srcSet={isRevealLayer && revealPhoto ? revealPhoto.avif : heroPhoto.avif}
            />
            <source
              type="image/webp"
              srcSet={isRevealLayer && revealPhoto ? revealPhoto.webp : heroPhoto.webp}
            />
            <img
              src={isRevealLayer && revealPhoto ? revealPhoto.webp : heroPhoto.webp}
              alt="Bitan Mukherjee"
              className={`h-full w-auto max-w-none object-contain object-bottom ${
                isRevealLayer && !revealPhoto ? "grayscale contrast-125 brightness-105" : ""
              }`}
            />
          </picture>
        </div>

        {/* BOTTOM BAR: AGE + TAGLINE (LEFT) & CURRENT DATE/TIME (RIGHT) */}
        <div className="relative z-30 flex items-end justify-between px-5 sm:px-8 md:px-10 pb-6 sm:pb-8 mt-auto pointer-events-none">
          {/* Bottom Left: Age + Tagline */}
          <div className="max-w-[230px] sm:max-w-[280px]">
            <div className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none mb-2">
              22
            </div>
            <p className={`font-mono text-[11px] sm:text-xs leading-snug ${subTextClass}`}>
              Final year of trying to be a chemical engineer.
            </p>
          </div>

          {/* Bottom Right: Live Date & Time */}
          <div className={`text-right font-mono text-[11px] sm:text-xs leading-snug ${subTextClass}`}>
            <div className="font-semibold tracking-wider">{clock.timeStr} IST</div>
            <div>{clock.dateStr}</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative h-screen w-full overflow-hidden select-none"
    >
      {/* Hidden SVG Gooey Liquid Mask Definition */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="liquid-goo-filter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -10"
              result="goo"
            />
          </filter>
          <mask id="liquid-trail-mask">
            <rect width="100%" height="100%" fill="black" />
            <g filter="url(#liquid-goo-filter)">
              {Array.from({ length: TRAIL_LENGTH }).map((_, idx) => (
                <circle
                  key={idx}
                  ref={(el) => {
                    circleRefs.current[idx] = el;
                  }}
                  cx="-500"
                  cy="-500"
                  r="0"
                  fill="white"
                />
              ))}
            </g>
          </mask>
        </defs>
      </svg>

      {/* Base Layer */}
      {renderHeroLayer(false)}

      {/* Liquid Cursor Reveal Layer (masked by gooey metaball trail) */}
      <div
        className="absolute inset-0 pointer-events-none z-40"
        style={{
          mask: "url(#liquid-trail-mask)",
          WebkitMask: "url(#liquid-trail-mask)",
        }}
      >
        {renderHeroLayer(true)}
      </div>
    </section>
  );
}
