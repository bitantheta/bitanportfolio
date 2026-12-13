import { useEffect, useRef } from "react";

const FLUID_PROPERTIES = {
  water: { density: 998, dynamicViscosity: 1.002e-3, label: "Water @ 20°C" },
  air: { density: 1.204, dynamicViscosity: 1.825e-5, label: "Air @ 20°C" },
  hydrogen: { density: 0.089, dynamicViscosity: 8.8e-6, label: "H₂ Gas @ 1 atm" }
};

/**
 * CfdFlowField
 * Silky, high-density wind-tunnel particle & streamline simulation.
 * Recreates Schlieren optical flow / laser Doppler velocimetry lines.
 */
export default function CfdFlowField({
  isDark = true,
  flowRegime = "turbulent",
  fluidType = "water",
  onTelemetryUpdate,
  className = ""
}) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas) return;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    }
    resize();
    window.addEventListener("resize", resize);

    // Mouse / Solid Body Probe
    const mouse = {
      x: width * 0.45,
      y: height * 0.38,
      vx: 0,
      vy: 0,
      radius: 46,
      active: false,
      lastTime: performance.now()
    };

    const handlePointerMove = (e) => {
      const now = performance.now();
      const dt = Math.max((now - mouse.lastTime) / 1000, 0.008);
      const clientX = e.clientX ?? (e.touches && e.touches[0]?.clientX);
      const clientY = e.clientY ?? (e.touches && e.touches[0]?.clientY);
      if (clientX !== undefined && clientY !== undefined) {
        mouse.vx = (clientX - mouse.x) / dt;
        mouse.vy = (clientY - mouse.y) / dt;
        mouse.x = clientX;
        mouse.y = clientY;
        mouse.active = true;
        mouse.lastTime = now;
      }
    };

    const handlePointerLeave = () => {
      mouse.active = false;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("touchmove", handlePointerMove, { passive: true });

    // Vortices array (Biot-Savart 2D point vortices)
    const vortices = [];
    let lastVortexTime = 0;
    let vortexSign = 1;

    // Simulation Particles - high density for silky continuous streamlines
    const PARTICLE_COUNT = Math.min(Math.floor((width * height) / 1400), 900);
    // Float32Array: [x, y, prevX, prevY, speedFactor, age]
    const particles = new Float32Array(PARTICLE_COUNT * 6);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 6;
      const x = Math.random() * width;
      const y = Math.random() * height;
      particles[idx] = x;
      particles[idx + 1] = y;
      particles[idx + 2] = x;
      particles[idx + 3] = y;
      particles[idx + 4] = 0.85 + Math.random() * 0.45; // speed multiplier
      particles[idx + 5] = Math.random() * 300; // age
    }

    let frameCount = 0;
    let lastFpsTime = performance.now();
    let currentFps = 60;

    function render(currentTime) {
      frameCount++;

      if (currentTime - lastFpsTime >= 500) {
        currentFps = Math.round((frameCount * 1000) / (currentTime - lastFpsTime));
        frameCount = 0;
        lastFpsTime = currentTime;

        const fluid = FLUID_PROPERTIES[fluidType] || FLUID_PROPERTIES.water;
        const charLength = (mouse.radius * 2) / 100;
        const mouseSpeed = Math.sqrt(mouse.vx * mouse.vx + mouse.vy * mouse.vy);
        const effectiveVelocity = Math.max(mouseSpeed * 0.003, flowRegime === "turbulent" ? 1.85 : 0.65);
        const reynolds = Math.round((fluid.density * effectiveVelocity * charLength) / fluid.dynamicViscosity);

        if (onTelemetryUpdate) {
          onTelemetryUpdate({
            fps: currentFps,
            reynolds,
            velocity: effectiveVelocity.toFixed(2),
            regime: flowRegime.toUpperCase(),
            vorticesActive: vortices.length,
            particleCount: PARTICLE_COUNT,
            fluidLabel: fluid.label
          });
        }
      }

      mouse.vx *= 0.90;
      mouse.vy *= 0.90;

      const baseFlowSpeed = flowRegime === "turbulent" ? 2.5 : 1.5;

      // Periodically shed Karman vortices in turbulent mode
      if (flowRegime === "turbulent" && currentTime - lastVortexTime > 160) {
        lastVortexTime = currentTime;
        vortexSign = -vortexSign;
        vortices.push({
          x: mouse.x + mouse.radius * 0.85,
          y: mouse.y + vortexSign * (mouse.radius * 0.4),
          strength: vortexSign * (4.2 + Math.min(Math.abs(mouse.vy) * 0.012, 4.5)),
          radius: 32,
          life: 1.0,
          decay: 0.0065
        });
      }

      // Ultra-gentle background clear for long, silky streamline ribbons
      ctx.fillStyle = isDark
        ? "rgba(8, 8, 8, 0.085)"
        : "rgba(248, 250, 252, 0.11)";
      ctx.fillRect(0, 0, width, height);

      // Advect & diffuse vortices
      for (let v = vortices.length - 1; v >= 0; v--) {
        const vort = vortices[v];
        vort.x += baseFlowSpeed * 1.35;
        vort.life -= vort.decay;
        vort.radius += 0.38;
        if (vort.life <= 0 || vort.x > width + 120) {
          vortices.splice(v, 1);
        }
      }

      const bodyRadius = mouse.radius;
      const bodyR2 = bodyRadius * bodyRadius;

      ctx.lineWidth = 1.1;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const idx = i * 6;
        let px = particles[idx];
        let py = particles[idx + 1];
        const prevX = particles[idx + 2];
        const prevY = particles[idx + 3];
        const speedMultiplier = particles[idx + 4];

        let u = baseFlowSpeed * speedMultiplier;
        let v = 0;

        // Potential cylinder flow deflection
        const dx = px - mouse.x;
        const dy = py - mouse.y;
        const r2 = dx * dx + dy * dy;

        if (r2 < bodyR2 * 14 && r2 > 4) {
          const factor = bodyR2 / r2;
          const uCylinder = baseFlowSpeed * (1 - factor * (1 - (2 * dy * dy) / r2));
          const vCylinder = -baseFlowSpeed * factor * ((2 * dx * dy) / r2);

          u = uCylinder * speedMultiplier;
          v = vCylinder * speedMultiplier;

          if (r2 < bodyR2) {
            const r = Math.sqrt(r2);
            const push = (bodyRadius - r + 1) / (r || 1);
            px += dx * push;
            py += dy * push;
          }
        }

        // Vortex shedding induced velocities
        for (let j = 0; j < vortices.length; j++) {
          const vort = vortices[j];
          const vx_dist = px - vort.x;
          const vy_dist = py - vort.y;
          const dist2 = vx_dist * vx_dist + vy_dist * vy_dist + vort.radius * vort.radius;
          const circ = (vort.strength * vort.life * 55) / dist2;
          u += -circ * vy_dist;
          v += circ * vx_dist;
        }

        // Cursor impulse drag
        if (mouse.active && r2 < 30000) {
          const mouseDist = Math.sqrt(r2) || 1;
          const dragInfluence = Math.max(0, 1 - mouseDist / 170);
          u += mouse.vx * 0.09 * dragInfluence;
          v += mouse.vy * 0.09 * dragInfluence;
        }

        const nextPx = px + u;
        const nextPy = py + v;

        // Scientific false-color colormap
        const speed = Math.sqrt(u * u + v * v);
        const normSpeed = Math.min(speed / (baseFlowSpeed * 2.4), 1.0);

        if (isDark) {
          // Luminous cyan-emerald Schlieren flow
          if (normSpeed < 0.45) {
            ctx.strokeStyle = `rgba(34, 211, 238, ${0.18 + normSpeed * 0.35})`; // cyan-400
          } else if (normSpeed < 0.82) {
            ctx.strokeStyle = `rgba(52, 211, 153, ${0.35 + normSpeed * 0.4})`; // emerald-400
          } else {
            ctx.strokeStyle = `rgba(251, 191, 36, 0.75)`; // warm amber core
          }
        } else {
          // Precision slate-cobalt flow
          if (normSpeed < 0.45) {
            ctx.strokeStyle = `rgba(100, 116, 139, ${0.22 + normSpeed * 0.3})`;
          } else if (normSpeed < 0.82) {
            ctx.strokeStyle = `rgba(37, 99, 235, ${0.38 + normSpeed * 0.4})`;
          } else {
            ctx.strokeStyle = `rgba(225, 29, 72, 0.75)`;
          }
        }

        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(nextPx, nextPy);
        ctx.stroke();

        particles[idx] = nextPx;
        particles[idx + 1] = nextPy;
        particles[idx + 2] = px;
        particles[idx + 3] = py;
        particles[idx + 5] += 1;

        if (nextPx > width + 25 || nextPy < -25 || nextPy > height + 25 || particles[idx + 5] > 380) {
          const newY = Math.random() * height;
          particles[idx] = -Math.random() * 40;
          particles[idx + 1] = newY;
          particles[idx + 2] = particles[idx];
          particles[idx + 3] = newY;
          particles[idx + 5] = 0;
        }
      }

      // Elegant technical reticle around cursor when active
      if (mouse.active) {
        ctx.save();
        ctx.strokeStyle = isDark ? "rgba(34, 211, 238, 0.3)" : "rgba(37, 99, 235, 0.35)";
        ctx.lineWidth = 0.85;
        ctx.setLineDash([2, 4]);

        // Reticle circle
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, mouse.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Crosshairs
        ctx.beginPath();
        ctx.moveTo(mouse.x - mouse.radius - 8, mouse.y);
        ctx.lineTo(mouse.x + mouse.radius + 8, mouse.y);
        ctx.moveTo(mouse.x, mouse.y - mouse.radius - 8);
        ctx.lineTo(mouse.x, mouse.y + mouse.radius + 8);
        ctx.stroke();
        ctx.restore();
      }

      animFrameRef.current = requestAnimationFrame(render);
    }

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("touchmove", handlePointerMove);
    };
  }, [isDark, flowRegime, fluidType, onTelemetryUpdate]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 pointer-events-none z-0 ${className}`}
      aria-hidden="true"
    />
  );
}
