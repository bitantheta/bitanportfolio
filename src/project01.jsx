import { Controls } from "./components/CaseStudy";
import Plotly from "plotly.js-basic-dist-min";
import { useEffect, useRef, useState } from "react";

const ENVELOPE = [
  { oversize: 0.5, h2: 1.41, kwh: 54.08 },
  { oversize: 0.8, h2: 2.06, kwh: 59.22 },
  { oversize: 1.0, h2: 2.45, kwh: 62.16 },
  { oversize: 1.2, h2: 2.68, kwh: 63.45 },
  { oversize: 1.5, h2: 2.87, kwh: 64.32 },
  { oversize: 2.0, h2: 3.04, kwh: 64.99 }
];

export function Project01({ isDark = true }) {
  const plotRef = useRef(null);

  const [solar, setSolar] = useState(1.0);
  const [capacity, setCapacity] = useState(10);
  const [stack, setStack] = useState(1.0);
  const [cooling, setCooling] = useState(1.0);

  const REF_CAP = 10;

  function interp(x) {
    for (let i = 0; i < ENVELOPE.length - 1; i++) {
      const a = ENVELOPE[i];
      const b = ENVELOPE[i + 1];
      if (x >= a.oversize && x <= b.oversize) {
        const w = (x - a.oversize) / (b.oversize - a.oversize);
        return {
          h2: a.h2 + w * (b.h2 - a.h2),
          kwh: a.kwh + w * (b.kwh - a.kwh)
        };
      }
    }
    return ENVELOPE.at(-1);
  }

  const env = interp(solar);
  const thermalFactor = Math.min(1, cooling);
  const stackFactor = Math.min(1, 1 / stack);
  const feasible = thermalFactor * stackFactor;

  const h2Solar = env.h2 * feasible;
  const h2Cap = env.h2 * (capacity / REF_CAP);
  const h2 = Math.min(h2Solar, h2Cap);

  const regime = h2Cap < h2Solar ? "Cell capacity"
    : feasible < 1 ? "Stack / cooling" : "Solar supply";

  const utilization = h2 / env.h2;
  const eff = env.kwh / Math.max(utilization, 0.4);

  useEffect(() => {
    const node = plotRef.current;
    return () => { if (node) Plotly.purge(node); };
  }, []);

  useEffect(() => {
    if (!plotRef.current) return;

    Plotly.react(
      plotRef.current,
      [
        {
          x: ENVELOPE.map(d => d.oversize),
          y: ENVELOPE.map(d => d.h2),
          mode: "lines",
          line: { dash: "dash", color: isDark ? "#f5f1e8" : "#20201d", width: 3 },
          name: "Reference output"
        },
        {
          x: ENVELOPE.map(d => d.oversize),
          y: ENVELOPE.map(d => d.h2 * capacity / REF_CAP),
          mode: "lines",
          line: { dash: "dot", color: "#e85a20", width: 2 },
          name: "Capacity limit"
        },
        {
          x: [solar],
          y: [h2],
          mode: "markers",
          marker: { size: 14, color: "#ff5100" },
          name: "Operating point"
        }
      ],
      {
        paper_bgcolor: "transparent",
        plot_bgcolor: "transparent",
        font: { color: isDark ? "#94a3b8" : "#475569", family: "inherit" },
        margin: { t: 20, l: 60, r: 20, b: 60 },
        xaxis: {
          title: { text: "Solar oversizing ratio", standoff: 12, font: { color: isDark ? "#94a3b8" : "#475569", size: 12 } },
          showgrid: true,
          gridcolor: isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(0, 0, 0, 0.06)",
          zeroline: false,
          showline: true,
          linecolor: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.15)",
          tickfont: { color: isDark ? "#94a3b8" : "#475569" }
        },
        yaxis: {
          title: { text: "Hydrogen production (kg/day)", standoff: 12, font: { color: isDark ? "#94a3b8" : "#475569", size: 12 } },
          showgrid: true,
          gridcolor: isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(0, 0, 0, 0.06)",
          zeroline: false,
          showline: true,
          linecolor: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.15)",
          tickfont: { color: isDark ? "#94a3b8" : "#475569" }
        },
        legend: {
          orientation: "h",
          y: -0.28,
          x: 0.5,
          xanchor: "center",
          font: { color: isDark ? "#cbd5e1" : "#454545", size: 11 }
        }
      },
      { displayModeBar: false, responsive: true }
    );
  }, [solar, capacity, stack, cooling, h2, h2Cap, isDark]);


  return <>
    <div className="solar-yield" aria-live="polite">
      <div><strong>{h2.toFixed(2)}</strong> kg/day</div>
      <div>Energy use<b>{eff.toFixed(1)} kWh/kg</b></div>
      <div>Limiting factor<b>{regime}</b></div>
    </div>
    <div className="study-model">
      <Controls presets={[["Baseline",1,10,1,1],["Solar peak",1.8,25,1.2,1.2],["Low cooling",1.5,8,1.5,0.6]]}
        fields={[
          ["Solar oversizing", solar, setSolar, 0.5, 2, 0.01, "×"],
          ["Electrolyser capacity", capacity, setCapacity, 5, 30, 1, "MW"],
          ["Stack scaling", stack, setStack, 0.5, 2, 0.05, "×"],
          ["Cooling effectiveness", cooling, setCooling, 0.5, 1.5, 0.05, "×"],
        ]}/>
      <div className="study-plot" ref={plotRef} role="img" aria-label="Daily hydrogen production against solar oversizing"/>
    </div>
    <p className="study-note">This demo interpolates six reference points and applies capacity, cooling and stack limits. The full model uses Faraday’s law, voltage losses and temperature-dependent resistance.</p>
  </>;
}
