// D2Q9 lattice Boltzmann model, single relaxation time, in lattice units.
export const width = 192, height = 80, diameter = 12;
export const cx = 48, cy = 40;
const dx = [0,1,0,-1,0,1,-1,-1,1], dy = [0,0,1,0,-1,1,1,-1,-1];
const opposite = [0,3,4,1,2,7,8,5,6];
const weight = [4/9,1/9,1/9,1/9,1/9,1/36,1/36,1/36,1/36];
const count = width * height;

function equilibrium(i, rho, u, v) {
  const dot = dx[i]*u + dy[i]*v;
  return weight[i]*rho*(1 + 3*dot + 4.5*dot*dot - 1.5*(u*u+v*v));
}

export function createFlow({ shape, speed, viscosity }) {
  let f = new Float32Array(count*9), next = new Float32Array(count*9);
  const solid = new Uint8Array(count);
  const target = new Int32Array(count*9);
  const velocity = new Float32Array(count*2);
  const omega = 1/(0.5 + 3*viscosity);
  for (let n=0; n<count; n++) {
    const x = n%width + .5 - cx, y = Math.floor(n/width) + .5 - cy;
    solid[n] = (shape === "Square" ? Math.max(Math.abs(x),Math.abs(y)) : Math.hypot(x,y)) < diameter/2;
    // Small initial disturbance breaks the symmetry of the wake.
    const v = Math.abs(x)<12 && Math.abs(y)<10 ? 0.003 : 0;
    for (let i=0;i<9;i++) f[n*9+i] = equilibrium(i,1,speed,v);
  }
  for (let n=0;n<count;n++) {
    for (let i=0;i<9;i++) {
      const x = n%width+dx[i];
      const dest = (n+dx[i]+dy[i]*width+count)%count;
      // Periodic transverse boundaries and halfway bounce-back on the obstacle.
      target[n*9+i] = x<0 || x>=width || solid[dest] ? n*9+opposite[i] : dest*9+i;
    }
  }
  function step() {
    for (let n=0;n<count;n++) {
      if (solid[n]) continue;
      const j=n*9;
      let rho=0, u=0, v=0;
      for (let i=0;i<9;i++) {
        const value=f[j+i];
        rho+=value; u+=value*dx[i]; v+=value*dy[i];
      }
      u/=rho; v/=rho;
      velocity[n*2]=u;
      velocity[n*2+1]=v;
      for (let i=0;i<9;i++) {
        next[target[j+i]]=f[j+i]+omega*(equilibrium(i,rho,u,v)-f[j+i]);
      }
    }
    for(let y=0;y<height;y++) {
      const left=y*width*9, right=left+(width-1)*9;
      for(let i=0;i<9;i++) {
        next[left+i]=equilibrium(i,1,speed,0);
        next[right+i]=next[right-9+i];
      }
    }
    const swap=f; f=next; next=swap;
  }
  return {step,velocity,solid};
}
