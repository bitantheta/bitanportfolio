import { useState } from "react";
import "./Background.css";

const roles = [
  {
    dates: "May – Jul 2026", organisation: "AB InBev India", role: "SET Intern",
    note: "Received a pre-placement offer",
    work: "I was one of two students selected from over 1,000 applicants for the Supply Excellence Program. I worked with teams across the manufacturing facility to understand how processes ran and identify improvements.",
    document: "Internship completion letter", url: "https://drive.google.com/file/d/13ce9mMhLRdXTUhs2gFCCzVfw6oCjJoNA/view",
  },
  {
    dates: "Mar 2025 – Jan 2026", organisation: "Izmir Institute of Technology", role: "Research Assistant",
    note: "Supervised by Prof. Abhishek Dutta · Türkiye",
    work: "I trained neural networks to model reaction kinetics and population balances while respecting conservation laws and equilibrium conditions. I also simulated heat transfer and fluid flow in MATLAB.",
    document: "Letter of recommendation", url: "https://drive.google.com/file/d/1Sxrx6Ayejsuv0TSRfixfyZazqnUuyvA0/view?usp=sharing",
  },
  {
    dates: "Jun – Jul 2025", organisation: "Indian Institute of Science", role: "Summer Research Intern · NPTEL",
    note: "Supervised by Prof. C. Pandu Rangan · Bengaluru",
    work: "I implemented minimum spanning tree algorithms to study how to connect every node in a network at the lowest total edge cost.",
    document: "Letter of recommendation", url: "https://drive.google.com/file/d/1jKLCkEDBttQU3uVbAkSx3qRydgdhLjOm/view?usp=sharing",
  },
  {
    dates: "Dec 2024 – Feb 2025", organisation: "Indian Institute of Management Ranchi", role: "Associate Researcher · Remote",
    note: "Supervised by Prof. Sobhan Sarkar",
    work: "I used historical data to forecast cybersecurity risk with recurrent and graph neural networks. I developed features, anomaly scores and attention mechanisms to help interpret the predictions.",
    document: "Project completion certificate", url: "https://drive.google.com/file/d/107bVc-lJF9rjRSGXB6CvfbegI76zWUhb/view?usp=sharing",
  },
];

export function Experience({ logos }) {
  return <section id="experience" aria-labelledby="career-heading">
    <h2 id="career-heading">Experience<span>.</span></h2>
    {roles.map(({dates, organisation, role, note, work, document, url}, i) =>
      <details key={organisation} open={i === 0}>
        <summary>
          <span className="career-date">{dates}</span>
          <img src={logos[i]} alt="" loading="lazy"/>
          <strong>{organisation}</strong>
          <span className="career-role">{role}</span>
          <span className="career-toggle" aria-hidden="true"/>
        </summary>
        <div className="career-body">
          <p>{work}</p>
          <p>{note}</p>
          <a href={url} target="_blank" rel="noreferrer">{document} ↗</a>
          {i === 1 && <a href="#publications">Read the research ↓</a>}
        </div>
      </details>)}
  </section>;
}

const doi = "10.3390/e28010009";
const title = "A Physics-Informed Neural Network (PINN) Approach to Over-Equilibrium Dynamics in Conservatively Perturbed Linear Equilibrium Systems";
const citation = `Dutta, A.; Mukherjee, B.; Hosen, S. A.; Turan, M.; Constales, D.; Yablonsky, G. ${title}. Entropy 2026, 28(1), 9. https://doi.org/${doi}`;

// Illustrative normalised transient, separate from the paper's numerical results.
const curve = Array.from({ length: 161 }, (_, i) => {
  const t = i / 20;
  return [26 + 3.05 * i, 153 - 108 * t * Math.exp(1 - t)];
});

function Transient() {
  const [step, setStep] = useState(20);
  const [x, y] = curve[step];
  const phase = step === 0 ? "At equilibrium concentration" : step < 20 ? "Moving away" :
    step === 20 ? "Peak deviation" : "Returning to equilibrium";
  return <figure className="transient">
    <figcaption>Illustration · Concentration over time</figcaption>
    <svg viewBox="0 0 540 238" role="img" aria-label="Concentration starts at its equilibrium value, peaks and gradually returns.">
      <path d="M26 16V204H514" stroke="currentColor" fill="none" opacity=".45"/>
      <path d="M26 153H514" stroke="currentColor" strokeDasharray="5 6"/>
      <text x="511" y="178" textAnchor="end" fill="currentColor">Equilibrium</text>
      <polyline points={curve.join(" ")} stroke="currentColor" strokeWidth="3" fill="none"/>
      <path d={`M${x} ${y}V204`} stroke="#ff6224" strokeWidth="2"/>
      <circle cx={x} cy={y} r="8" fill="#ff6224"/>
      <text x="511" y="230" textAnchor="end" fill="currentColor">Time →</text>
    </svg>
    <input aria-label="Explore the concentration over time" aria-valuetext={phase} type="range"
      min="0" max="160" value={step} onChange={event => setStep(Number(event.target.value))}/>
    <strong>{phase}</strong>
    <p>Move the slider to follow one species. This schematic illustrates the effect without using measured or simulated results from the paper.</p>
  </figure>;
}

export function Publications() {
  const [status, setStatus] = useState("");
  async function copyCitation() {
    try {
      await navigator.clipboard.writeText(citation);
      setStatus("Citation copied");
    } catch {
      setStatus("Select the citation below to copy it manually.");
    }
  }
  return <section id="publications" aria-labelledby="paper-heading">
    <div className="journal-line"><h2 id="paper-heading">Publications</h2><span>Entropy · 2026 · Open access</span></div>
    <div className="research-feature">
      <div>
        <h3>What happens after you disturb a reaction at <em>equilibrium?</em></h3>
        <p>Imagine changing the concentrations of several chemicals while leaving one untouched. Even that species can briefly rise above or fall below its equilibrium concentration before returning.</p>
        <p>We trained a neural network to follow the reaction equations and conservation laws. For reversible networks with three and four species, it reproduced the peaks, dips and return to equilibrium we found by solving the equations numerically.</p>
      </div>
      <Transient/>
    </div>
    <div className="paper-record">
      <div>
        <h4>{title}</h4>
        <p>Dutta, A. · <strong>Mukherjee, B.</strong> · Hosen, S. A. · Turan, M. · Constales, D. · Yablonsky, G.</p>
        <p>Entropy 28(1), 9 · DOI {doi}</p>
      </div>
      <div>
        <a href="https://www.mdpi.com/1099-4300/28/1/9" target="_blank" rel="noreferrer">Read the paper ↗</a>
        <button onClick={copyCitation}>Copy citation</button>
        <span role="status">{status}</span>
      </div>
    </div>
    {status.startsWith("Select") && <p>{citation}</p>}
  </section>;
}
