import { projects, projectPath } from "../projects";
import { useState } from "react";
import "./CaseStudy.css";

const studies = [
  ["More sunlight, smaller gains.",
    "I modelled a solar-powered PEM electrolyser. At the baseline settings, increasing the solar ratio from 1 to 1.5 adds 0.42 kg/day. The next half-step adds just 0.17 kg/day.",
    "Full model", "https://bitantheta.github.io/renewable-hydrogen-system/index.html"],
  ["Inside a shell-and-tube exchanger",
    "My MATLAB tool tests multiple geometries. It rejects layouts that exceed the pressure budget or fail to converge, then compares capital costs across the remaining designs.",
    "Source code", "https://github.com/Glitched404/Heat_Exchanger_Designer"],
  ["Test the operating point",
    "I used Darcy–Weisbach head loss and the Colebrook–White friction factor to calculate the power needed to move water through a pipe. Change the flow and compare the operating point with the power limit.",
    "Source code", "https://github.com/Glitched404/PipeFlow_Analyzer_and_Pump_Selection_Tool"],
  ["Three routes to lower-carbon steel",
    "I compared retrofitting existing blast furnaces with switching to electric furnaces. The choice depends on what a site can source, from scrap and natural gas to clean power and hydrogen."],
];

export function CaseStudy({ index, children }) {
  const [id, title] = projects[index];
  const [question, intro, link, url] = studies[index];
  const next = projects[(index + 1) % projects.length];
  return (
    <article className="study" id={id} tabIndex={-1} aria-labelledby={id + "-title"}>
      <div className="study-top">
        <span>0{index + 1} / 04</span>
        <h1 id={id + "-title"}>{title}</h1>
        {url && <a href={url} target="_blank" rel="noreferrer">{link} ↗</a>}
      </div>
      <header><h2>{question}</h2><p>{intro}</p></header>
      {children}
      <nav aria-label={title + " navigation"}>
        <a href="/#projects">↑ All projects</a>
        {next && <a href={projectPath(next[0])}>{next[1]} →</a>}
      </nav>
    </article>
  );
}

export function Metrics({ items }) {
  return <dl className="study-metrics" aria-live="polite">
    {items.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
  </dl>;
}

export function Controls({ presets, fields }) {
  return <div className="study-controls">
    <div className="study-options">
      {presets.map(([name, ...values]) => <button key={name}
        aria-pressed={fields.every((field,i) => field[1] === values[i])}
        onClick={() => fields.forEach((field,i) => field[2](values[i]))}>{name}</button>)}
    </div>
    {fields.map(([name, value, set, min, max, step, unit]) =>
      <label key={name}>
        <span>{name}<b>{value.toFixed(step < 1 ? 2 : 0)} {unit}</b></span>
        <input type="range" aria-label={name} aria-valuetext={value + " " + unit}
          min={min} max={max} step={step} value={value} onChange={e => set(+e.target.value)}/>
      </label>)}
  </div>;
}

const steps = [
  ["Set the duty", "Start with stream temperatures, flow rates, fluid properties and fouling allowances. An energy balance gives the heat duty."],
  ["Size the surface", "For a one-shell, two-tube-pass exchanger, correct the log mean temperature difference with Fₜ. Estimate the area from A = Q / (U Fₜ ΔTₗₘ)."],
  ["Check the hydraulics", "Use Sieder–Tate and Kern correlations to estimate heat transfer. Check the pressure drop on both sides against the design limits."],
  ["Compare layouts", "Update U and repeat the sizing calculation until the change falls below tolerance. Rank the feasible geometries by capital cost."],
];

const routes = [
  ["Blast furnace + capture", "Retrofit", "An existing furnace can keep operating if the site can capture, transport and store CO₂. Storage access is a deciding factor."],
  ["Gas DRI / scrap EAF", "Near-term option", "Under the assumptions below, gas-based direct reduction and scrap-fed electric furnaces face fewer supply constraints than hydrogen reduction. The study estimates 0.7–1.1 t CO₂ per tonne of steel for this group."],
  ["Hydrogen DRI + EAF", "Clean power and hydrogen", "Hydrogen replaces natural gas as the reducing agent. The benefits depend on how the hydrogen and the electricity for the furnace are produced."],
];

function RouteMap({ choice }) {
  return <figure className="route-map">
    <figcaption>↑ Potential CO₂ reduction</figcaption>
    <svg viewBox="0 0 500 360" role="img" aria-label="Qualitative comparison of infrastructure needs and potential emissions reduction">
      {[
        ["M20 260 Q180 250 280 270 L280 360 L20 360 Z", 42, 315, "Retrofit"],
        ["M20 210 Q250 130 440 210 L440 290 Q250 260 20 245 Z", 65, 218, "Gas / scrap"],
        ["M260 80 Q420 70 480 150 L480 220 Q350 185 260 195 Z", 290, 151, "Hydrogen"],
      ].map(([path,x,y,title],i) => <g key={title}>
        <path d={path} fill={i === choice ? "var(--accent)" : "currentColor"} opacity={i === choice ? 0.8 : 0.12}/>
        <text x={x} y={y} fontSize="22" fontWeight="700" fill={i === choice ? "#111" : "currentColor"}>{title}</text>
      </g>)}
    </svg>
    <p>Infrastructure and energy needs →</p>
  </figure>;
}

function Exchanger({ stage }) {
  const ink = i => stage === i ? "var(--accent)" : "currentColor";
  return <svg viewBox="0 0 600 320" role="img" aria-label="Shell and tube schematic highlighting the selected design step" fill="none" strokeWidth="2">
    <g stroke={ink(3)}>
      <rect x="54" y="80" width="492" height="160" rx="64"/>
      {[110,490].map(x => <rect key={x} x={x} y="70" width="9" height="180"/>)}
      <path d="M54 160h56M182 240v20h42v-20m152 0v20h42v-20"/>
    </g>
    <path stroke={ink(0)} strokeWidth="5" d="M10 122h54m-12 -10 12 10-12 10M65 197H10l12-10m-12 10 12 10M158 33v47l-10-11m10 11 10-11M441 240v47l-10-11m10 11 10-11"/>
    <g stroke={ink(1)} strokeWidth={stage === 1 ? 4 : 1.5}>
      {[0,1,2,3].map(i => <path key={i} d={`M119 ${102+i*15}H498a${58-i*15} ${58-i*15} 0 0 1 0 ${116-i*30}H119`}/>)}
    </g>
    <g stroke={ink(2)} strokeWidth="6">
      {[0,1,2,3,4].map(i => <path key={i} d={`M${190+i*55} ${i%2 ? 80 : 240}v${i%2 ? 115 : -115}`}/>)}
    </g>
    {stage === 2 && <path d="M158 84 Q190 72 218 158T273 158T328 158T383 158Q441 60 441 235" stroke={ink(2)} strokeWidth="3" strokeDasharray="6 5"/>}
  </svg>;
}

export function HeatDesign() {
  const [stage, setStage] = useState(0);
  return <>
    <div className="heat-steps" role="group" aria-label="Design steps">
      {steps.map(([name],i) => <button key={name} aria-pressed={stage === i} onClick={() => setStage(i)}>0{i+1} · {name}</button>)}
    </div>
    <div className="heat-sheet">
      <Exchanger stage={stage}/>
      <div aria-live="polite">
        <h5>{["Q = ṁ cₚ ΔT","A = Q / (U Fₜ ΔTₗₘ)","ΔP < 35 kPa","|ΔU| = 0.8%"][stage]}</h5>
        <p>{steps[stage][1]}</p>
        <button onClick={() => setStage((stage + 1) % steps.length)}>{stage === 3 ? "Start again ↺" : "Next step →"}</button>
      </div>
    </div>
    <Metrics items={[["Example · overall U", "≈720 W/m²K"], ["Pressure drop", "<35 kPa"], ["Final change in U", "0.8%"]]}/>
    <p className="study-note">Sample run · The first two estimates of U were 460 and 690 W/m²K. The third iteration met the convergence tolerance and the selected design stayed within budget.</p>
  </>;
}

export function SteelRoutes() {
  const [choice, select] = useState(1);
  return <>
    <div className="steel-comparison">
      <RouteMap choice={choice}/>
      <div role="group" aria-label="Steelmaking routes">
        {routes.map(([name,heading,text],i) => <div key={name}>
          <button aria-expanded={choice === i} aria-controls={"route-"+i} onClick={() => select(i)}>
            {name}<span aria-hidden="true">{choice === i ? "●" : "↗"}</span>
          </button>
          <div id={"route-"+i} hidden={choice !== i}><h5>{heading}</h5><p>{text}</p></div>
        </div>)}
      </div>
    </div>
    <p className="study-note">Scenario assumptions · Carbon price above $80/t CO₂, grid intensity below 450 g CO₂/kWh and limited green hydrogen supply. The comparison is qualitative.</p>
  </>;
}
