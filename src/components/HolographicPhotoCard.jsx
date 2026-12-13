import { useRef, useState } from "react";

export default function HolographicPhotoCard({ myPhoto }) {
  const cardRef = useRef(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -6;
    const rotateY = ((x - centerX) / centerX) * 6;

    setCoords({ x: rotateX, y: rotateY });
  };

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => {
    setIsHovered(false);
    setCoords({ x: 0, y: 0 });
  };

  return (
    <div className="relative group w-full max-w-[320px] sm:max-w-[380px] lg:max-w-[440px] flex justify-center">
      {/* Ambient Backlight Glow */}
      <div
        className="absolute -inset-2 rounded-[2.5rem] bg-gradient-to-tr from-cyan-500/20 via-slate-500/10 to-indigo-500/20 blur-2xl opacity-40 group-hover:opacity-75 transition-opacity duration-500 pointer-events-none"
        aria-hidden="true"
      />

      {/* Main 3D Tilting Photo Container */}
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: isHovered
            ? `perspective(1000px) rotateX(${coords.x}deg) rotateY(${coords.y}deg) scale3d(1.015, 1.015, 1.015)`
            : "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
          transition: isHovered ? "transform 0.1s ease-out" : "transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)"
        }}
        className="relative w-full h-[440px] sm:h-[500px] lg:h-[560px] rounded-[2rem] bg-slate-100 dark:bg-[#141414] border border-slate-200/90 dark:border-white/10 overflow-hidden shadow-xl dark:shadow-2xl transition-shadow duration-300"
      >
        <picture>
          <source
            type="image/avif"
            srcSet={`${myPhoto.avif900} 900w, ${myPhoto.avif1600} 1600w`}
            sizes="(max-width: 640px) 320px, (max-width: 1024px) 380px, 440px"
          />
          <source
            type="image/webp"
            srcSet={`${myPhoto.webp900} 900w, ${myPhoto.webp1600} 1600w`}
            sizes="(max-width: 640px) 320px, (max-width: 1024px) 380px, 440px"
          />
          <img
            src={myPhoto.webp1600}
            alt="Bitan Mukherjee"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
          />
        </picture>
      </div>
    </div>
  );
}
