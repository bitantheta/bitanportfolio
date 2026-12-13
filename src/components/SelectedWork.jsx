import { projects, projectPath } from "../projects";
import "./SelectedWork.css";

function repeat(count, draw) {
  return Array.from({ length: count }, (_, i) => draw(i));
}

// Schematic illustrations for the index. Numerical results live in the case studies.
function Drawing({ id }) {
  return (
    <svg className="work-art" viewBox="0 0 560 280" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      {id === "hydrogen" && <>
        <circle cx="366" cy="109" r="77" fill="#ff5100" stroke="none"/>
        {repeat(3, i => <g key={i} transform={`translate(${76 + i*128} ${118 - i*12}) skewY(-6)`}>
          <path d="M45 40v86m12-86v86m-30 0h49"/>
          <g transform="skewX(-29)" fill="var(--sheet)">
            <rect width="115" height="82"/>
            {repeat(5, j => <path key={j} d={`M${(j+1)*19} 0v82`}/>)}
            {repeat(3, j => <path key={j} d={`M0 ${(j+1)*20.5}h115`}/>)}
          </g>
        </g>)}
        <text x="460" y="77" stroke="none" fill="currentColor" fontSize="32">H₂</text>
      </>}
      {id === "heat-exchanger" && <>
        <path d="M128 76h304a64 64 0 0 1 0 128H128a64 64 0 0 1 0-128ZM64 128H34v24h30m432-24h30v24h-30M172 76V41h26v35m164 128v35h26v-35"/>
        {repeat(9, i => <path key={i} d={`M120 ${92+i*12}h320`} stroke="#ff5100" strokeWidth="3"/>)}
        {repeat(5, i => <path key={i} strokeWidth="5" d={`M${211+i*35} ${i%2 ? 76:204}v${i%2 ? 97:-97}`}/>)}
        {[113,128,432,447].map(x => <rect key={x} x={x} y="69" width="7" height="142" fill="var(--sheet)"/>)}
      </>}
      {id === "pump-pipe" && <>
        <path d="M218 46h151q52 0 52 52v87q0 18 18 18h65v32h-70q-45 0-45-45v-85q0-27-28-27H293M49 130h75v34H49"/>
        {[75,86,335,346,464,475].map(x => <path key={x} strokeWidth="5" d={`M${x} ${x<100?120:x<400?35:191}v54`}/>)}
        <circle cx="219" cy="144" r="98"/><circle cx="219" cy="144" r="81"/>
        {repeat(8, i => <path key={i} transform={`rotate(${i*45} 219 144)`} d="M219 122q40-15 41-46" stroke="#ff5100" strokeWidth="6"/>)}
        <circle cx="219" cy="144" r="22"/><circle cx="219" cy="144" r="9"/>
      </>}
      {id === "steel" && <>
        <path d="M47 230h466M68 230V126l63-36v36l63-36v36l63-36v140M291 230l8-158h33l8 158m30 0 9-195h34l9 195m-82-63h30m52-35h52v98"/>
        {repeat(4,i => <path key={i} d={`M${93+i*42} 154v49h23v-49Z`} fill="#ff5100" stroke="none"/>)}
        {repeat(6,i => <path key={i} d={`M297 ${84+i*22}h37M377 ${47+i*22}h38`}/>)}
        <path d="M315 57q0-25-32-25h-90M397 21h-90" stroke="#ff5100" strokeDasharray="6 6"/>
      </>}
    </svg>
  );
}

export default function SelectedWork() {
  return (
    <div className="work-index">
      <h2 id="work-title">Selected work</h2>
      <ol>
        {projects.map(([id, title, description], i) => (
          <li key={id}>
            <a href={projectPath(id)}>
              <Drawing id={id}/>
              <h3><span>0{i+1}</span>{title}<span aria-hidden="true">↗</span></h3>
              <p>{description}</p>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
