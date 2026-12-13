import { Controls, Metrics } from "./components/CaseStudy";
import { useEffect, useMemo, useRef, useState } from "react";
import Plotly from "plotly.js-basic-dist-min";

/* ===================== CONSTANTS ===================== */
const g = 9.81;
const rho = 998;
const mu = 1.002e-3;
const D = 0.15;
const L = 100;
const eps = 0.046e-3;
const etaPump = 0.71;
const NPSH_available = 6;

/* ===================== PHYSICS ===================== */
function reynolds(Q) {
  const A = Math.PI * D * D / 4;
  return (rho * Q * D) / (A * mu);
}

function frictionFactor(Re) {
  if (Re < 2300) return 64 / Re;
  let f = 0.02;
  for (let i = 0; i < 20; i++) {
    f =
      1 /
      Math.pow(
        -2 *
          Math.log10(
            eps / (3.7 * D) + 2.51 / (Re * Math.sqrt(f))
          ),
        2
      );
  }
  return f;
}

function headLoss(Q) {
  const A = Math.PI * D * D / 4;
  const V = Q / A;
  const Re = reynolds(Q);
  const f = frictionFactor(Re);
  return f * (L / D) * (V * V) / (2 * g);
}

function shaftPower(Q, H) {
  return (rho * g * Q * H) / etaPump / 1000;
}

/* ===================== MAIN ===================== */
export function Project03({ isDark = true }) {
  const plotRef = useRef(null);
  const [flow_m3h, setFlow] = useState(245);
  const [powerLimit, setPowerLimit] = useState(25);
  const [safety, setSafety] = useState(60);

  const Q = flow_m3h / 3600;
  const H = headLoss(Q);
  const P = shaftPower(Q, H);
  const Re = reynolds(Q);
  const cavitationOK = NPSH_available > (safety / 100) * 4;

  /* ===== Generate curves ===== */
  const plotData = useMemo(() => {
    const Qs = [];
    const Hsys = [];
    const Hlim = [];

    for (let i = 0; i <= 25; i++) {
      const q = 0.04 + i * 0.002;
      Qs.push(q * 3600);
      Hsys.push(headLoss(q));
      Hlim.push((powerLimit * 1000 * etaPump) / (rho * g * q));
    }

    return { Qs, Hsys, Hlim };
  }, [powerLimit]);

  useEffect(() => {
    const node = plotRef.current;
    return () => {
      if (node) {
        Plotly.purge(node);
      }
    };
  }, []);

  useEffect(() => {
    const plotNode = plotRef.current;
    if (!plotNode) return;

    Plotly.react(
      plotNode,
      [
        {
          x: plotData.Qs,
          y: plotData.Hsys,
          mode: "lines",
          name: "System head curve",
          line: { color: isDark ? "#f5f1e8" : "#20201d", width: 3 }
        },
        {
          x: plotData.Qs,
          y: plotData.Hlim,
          mode: "lines",
          name: "Power constraint",
          line: { color: "#e85a20", dash: "dash", width: 2 }
        },
        {
          x: [flow_m3h],
          y: [H],
          mode: "markers",
          name: "Operating point",
          marker: { size: 13, color: "#ff5100", line: { color: isDark ? "#f5f1e8" : "#20201d", width: 2 } }
        }
      ],
      {
        autosize: true,
        height: 400,
        margin: { t: 10, r: 10, l: 50, b: 60 },
        xaxis: {
          title: {
            text: "Flow Rate, Q (m³/h)",
            standoff: 12,
            font: { color: isDark ? "#94a3b8" : "#475569", size: 12 }
          },
          showline: true,
          linecolor: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.15)",
          ticks: "outside",
          tickcolor: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.15)",
          gridcolor: isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(0, 0, 0, 0.06)",
          tickfont: { color: isDark ? "#94a3b8" : "#475569" },
          zeroline: false
        },
        yaxis: {
          title: {
            text: "Head, H (m)",
            standoff: 10,
            font: { color: isDark ? "#94a3b8" : "#475569", size: 12 }
          },
          showline: true,
          linecolor: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.15)",
          ticks: "outside",
          tickcolor: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.15)",
          gridcolor: isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(0, 0, 0, 0.06)",
          tickfont: { color: isDark ? "#94a3b8" : "#475569" },
          zeroline: false
        },
        legend: {
          orientation: "h",
          y: -0.25,
          x: 0.5,
          xanchor: "center",
          font: { color: isDark ? "#cbd5e1" : "#454545", size: 11 }
        },
        plot_bgcolor: "transparent",
        paper_bgcolor: "transparent"
      },
      { displayModeBar: false, responsive: true }
    );
  }, [flow_m3h, H, plotData, isDark]);


  return <>
    <div className="power-readout">
      <span>Shaft power</span>
      <strong>{P.toFixed(1)} / {powerLimit} kW</strong>
      <meter min="0" max={powerLimit} value={Math.min(powerLimit,P)} aria-label="Power used" />
      <span>{Math.abs(powerLimit-P).toFixed(1)} kW {P > powerLimit ? "over limit" : "remaining"}</span>
    </div>
    <div className="study-model">
      <Controls presets={[["Nominal",245,25,60],["High flow",310,38,35],["High margin",290,20,85]]}
        fields={[
          ["Target flow",flow_m3h,setFlow,180,320,1,"m³/h"],
          ["Shaft power limit",powerLimit,setPowerLimit,10,40,1,"kW"],
          ["Margin setting",safety,setSafety,0,100,1,"%"],
        ]}/>
      <div className="study-plot" ref={plotRef} role="img" aria-label="System head and power constraint against flow rate"/>
    </div>
    <Metrics items={[["Reynolds number",Re.toExponential(2)],["Friction head",H.toFixed(2)+" m"],["Shaft power",P.toFixed(1)+" kW"],["Power limit",P <= powerLimit ? "Within limit" : "Exceeded"]]}/>
    <p className="study-note">Pipe length {L} m · Diameter {D*1000} mm · Pump efficiency {etaPump*100}%. The simplified cavitation check compares {NPSH_available} m of available suction head with {(safety*0.04).toFixed(2)} m at this setting
      ({cavitationOK ? "threshold met" : "below threshold"}). Its threshold tops out at 4 m, so the demo cannot predict cavitation onset.</p>
  </>;
}
