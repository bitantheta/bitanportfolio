import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { width, height, diameter, cx, cy } from "./flow";
import "./FlowLab.css";

function draw(ctx, field, shape, particles, steps, first) {
  ctx.setTransform(6,0,0,6,0,0);
  ctx.fillStyle = first ? "#101918" : "rgba(16,25,24,.13)";
  ctx.fillRect(0,0,width,height);
  const r = diameter/2;
  for (let group=0;group<2;group++) {
    ctx.beginPath();
    for (let i=group; i<particles.length; i+=2) {
      const p = particles[i];
      const n = 2*(Math.floor(p.y)*width+Math.floor(p.x));
      const u = field[n], v = field[n+1];
      if (!Number.isFinite(u+v) || ++p.age>280 || (u===0 && v===0)) {
        p.x=Math.random()*width; p.y=Math.random()*height; p.age=0;
        continue;
      }
      ctx.moveTo(p.x,p.y);
      p.x+=u*steps; p.y+=v*steps;
      ctx.lineTo(p.x,p.y);
      if(p.x>=width || p.x<0) { p.x=0; p.y=Math.random()*height; }
      p.y=(p.y+height)%height;
    }
    ctx.lineWidth=group ? .16 : .23;
    ctx.strokeStyle=group ? "#80bcbd" : "#e6f8eb";
    ctx.stroke();
  }
  ctx.fillStyle="#ff642a";
  ctx.beginPath();
  if(shape==="Square") ctx.rect(cx-r,cy-r,diameter,diameter);
  else ctx.arc(cx,cy,r,0,Math.PI*2);
  ctx.fill();
}

function watchMotion(update) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

export default function FlowLab() {
  const canvas=useRef(null);
  const [shape,setShape]=useState("Circle");
  const [speed,setSpeed]=useState(7);
  const [viscosity,setViscosity]=useState(10);
  const [density,setDensity]=useState(1600);
  const reduceMotion = useSyncExternalStore(watchMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => true);
  const [pauseOverride,setPaused] = useState(null);
  const paused = pauseOverride ?? reduceMotion;
  const [error,setError]=useState(false);
  const controls=useRef(null);

  useEffect(()=>{
    controls.current?.update(paused,density);
  },[paused,density]);

  useEffect(()=>{
    const element=canvas.current;
    const ctx=element.getContext("2d");
    let worker, frame, busy=false, visible=false, first=true, last=0;
    let stopped=element.dataset.paused==="true", count=Number(element.dataset.count);
    const particles=Array.from({length:2400},()=>({
      x:Math.random()*width, y:Math.random()*height, age:Math.random()*280
    }));
    function schedule() {
      cancelAnimationFrame(frame);
      if (visible && !busy && (!stopped || first)) frame=requestAnimationFrame(advance);
    }
    function advance(time) {
      if (time-last < 32) { schedule(); return; }
      last=time;
      busy=true;
      if (!worker) {
        worker=new Worker(new URL("./flow.worker.js",import.meta.url),{type:"module"});
        worker.onerror=()=>setError(true);
        worker.onmessage=({data})=>{
          busy=false;
          if (!stopped || first) draw(ctx,data,shape,particles.slice(0,count),first ? 36 : 12,first);
          first=false;
          schedule();
        };
        worker.postMessage({settings:{shape,speed:speed/100,viscosity:viscosity/1000},steps:120});
      } else worker.postMessage({steps:12});
    }
    controls.current={update(pause,number) {
      stopped=pause; count=number;
      schedule();
    }};
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      schedule();
    });
    observer.observe(element);
    return ()=>{
      controls.current=null;
      observer.disconnect();
      cancelAnimationFrame(frame);
      worker?.terminate();
    };
  },[shape,speed,viscosity]);

  return <section id="lab" aria-labelledby="lab-title">
    <div className="lab-title">
      <h2 id="lab-title">The Lab<span>.</span></h2>
      <p>What happens behind an obstacle? Switch between a cylinder and a square post. Watch the wake develop, then increase viscosity to see how the swirling motion changes.</p>
    </div>
    <div className="lab-display">
      <div className="lab-toolbar">
        <strong>Re = {Number((speed*10*diameter/viscosity).toFixed(1))}</strong>
        <div role="group" aria-label="Obstacle shape">
          {["Circle","Square"].map(option=><button key={option} aria-pressed={shape===option} onClick={()=>setShape(option)}>{option}</button>)}
        </div>
        <button onClick={()=>setPaused(!paused)}>{paused ? "Play ▶" : "Pause Ⅱ"}</button>
      </div>
      <canvas ref={canvas} data-paused={Boolean(paused)} data-count={density} width="1152" height="480" role="img"
        aria-label={`Flow from left to right past a ${shape.toLowerCase()} obstacle. Light trails trace the fluid motion.`}/>
      {error && <p role="alert">The flow simulation could not load. Reload the page to retry.</p>}
      <div className="lab-settings">
        {[
          ["Inlet speed",speed,setSpeed,4,8,1, (speed/100).toFixed(2)],
          ["Kinematic viscosity",viscosity,setViscosity,8,40,1,(viscosity/1000).toFixed(3)],
          ["Tracer count",density,setDensity,400,2400,100,density]
        ].map(([label,value,set,min,max,step,display])=><label key={label}>
          <span>{label}<b>{display}</b></span>
          <input type="range" aria-label={label} aria-valuetext={String(display)} min={min} max={max} step={step}
            value={value} onChange={e=>set(Number(e.target.value))}/>
        </label>)}
      </div>
    </div>
    <p className="lab-caption">2D lattice Boltzmann model · 192 × 80 grid · Lattice units</p>
    <p>Reynolds number (Re) compares inertia with viscosity. The obstacle is 12 grid cells across. Changing its shape, speed or viscosity restarts the flow. Tracer count only changes the display. This coarse model is for exploring patterns.</p>
  </section>;
}
