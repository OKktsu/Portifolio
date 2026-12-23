'use strict';
const hsl=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`;
/* Dados: poliedros girando, desenhados face a face em 2D. */
const V={d:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],s:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],m:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],a:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],n:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]}};
const Q={mul:(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],
 ax:(a,t)=>{const s=Math.sin(t/2);return[a[0]*s,a[1]*s,a[2]*s,Math.cos(t/2)]},n:q=>{const l=Math.hypot(...q);return q.map(v=>v/l)},
 r:(q,v)=>{const u=[q[0],q[1],q[2]],t=V.s(V.x(u,v),2);return V.a(V.a(v,V.s(t,q[3])),V.x(u,t))},
 to:(a,b)=>{const c=V.x(a,b),w=1+V.d(a,b);if(w<1e-5)return Q.ax(Math.abs(a[0])<.9?V.n(V.x(a,[1,0,0])):V.n(V.x(a,[0,1,0])),Math.PI);return Q.n([...c,w])},
 sl:(a,b,t)=>{let d=a.reduce((s,v,i)=>s+v*b[i],0);if(d<0){b=b.map(v=>-v);d=-d}if(d>.9995)return Q.n(a.map((v,i)=>v+(b[i]-v)*t));const o=Math.acos(d),s=Math.sin(o);return a.map((v,i)=>(v*Math.sin((1-t)*o)+b[i]*Math.sin(t*o))/s)}};
const SHAPES=(()=>{
  const p=(1+Math.sqrt(5))/2,sg=[-1,1],R={};
  R[4]=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
  R[6]=sg.flatMap(a=>sg.flatMap(b=>sg.map(c=>[a,b,c])));
  R[8]=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  const c36=Math.cos(Math.PI/5),h=1.05*(1-c36)/(1+c36);R[10]=[[0,0,1.05],[0,0,-1.05],...Array.from({length:10},(_,i)=>[Math.cos(i*Math.PI/5),Math.sin(i*Math.PI/5),i%2?h:-h])];
  R[12]=[...R[6],...sg.flatMap(a=>sg.flatMap(b=>[[0,a/p,b*p],[a/p,b*p,0],[a*p,0,b/p]]))];
  R[20]=sg.flatMap(a=>sg.flatMap(b=>[[0,a,b*p],[a,b*p,0],[a*p,0,b]]));
  const size={4:1.12,6:1.06,8:1.08,10:1.1,12:1.08,20:1.18};
  for(const s in R){
    const v=R[s].map(q=>s==10?V.s(q,1/1.05):V.n(q)),F=[],seen=new Set();
    for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)for(let k=j+1;k<v.length;k++){
      let n=V.x(V.m(v[j],v[i]),V.m(v[k],v[i]));if(Math.hypot(...n)<1e-6)continue;n=V.n(n);let d=V.d(n,v[i]);if(d<0){n=V.s(n,-1);d=-d}
      if(v.some(q=>V.d(q,n)>d+1e-6))continue;const id=v.map((q,x)=>Math.abs(V.d(q,n)-d)<1e-6?x:-1).filter(x=>x>=0),key=id.join();if(seen.has(key))continue;seen.add(key);
      const c=V.s(id.reduce((a,x)=>V.a(a,v[x]),[0,0,0]),1/id.length),u=V.n(V.m(v[id[0]],c)),w=V.x(n,u);
      id.sort((a,b)=>Math.atan2(V.d(V.m(v[a],c),w),V.d(V.m(v[a],c),u))-Math.atan2(V.d(V.m(v[b],c),w),V.d(V.m(v[b],c),u)));
      let up=u;if(s==10)up=V.n(V.m(c,v[id.find(x=>x<2)]));if(s==6)up=V.n(V.m(V.s(V.a(v[id[0]],v[id[1]]),.5),c));
      F.push({id,n,c,up,num:0})}
    /* lados opostos somam lados + 1 */
    let k=1;const N=F.length;if(s!=4)for(const f of F)if(!f.num){f.num=k;const o=F.find(g=>V.d(g.n,f.n)<-.999);if(o)o.num=N+1-k;k++}
    if(s!=4&&s!=6){const L=F.filter(f=>f.num<=N/2);L.forEach((f,i)=>{if(i%2){const o=F.find(g=>V.d(g.n,f.n)<-.999);[f.num,o.num]=[o.num,f.num]}})}
    R[s]={v,F,size:size[s]}}
  return R})();
/* cor: base escura, clara, número */
const SKIN={renata:[356,70,'#fff'],teo:[38,88,'#fff7dd'],iara:[272,50,'#fff'],civil:[205,45,'#fff'],criatura:[0,6,'#ff5a4d']};
const LGT=V.n([-.45,-.6,.75]);
function drawDie(c,sides,q,x,y,r,skin,label){
  const S=SHAPES[sides],k=r*S.size,v=S.v.map(p=>{const w=Q.r(q,p),f=1+w[2]*.1;return[w[0]*k*f,w[1]*k*f,w[2]]}),[h,sa,ink]=SKIN[skin]||SKIN.civil;
  c.save();c.translate(x,y);c.lineJoin='round';
  for(const f of S.F){const n=Q.r(q,f.n);if(n[2]<=.02)continue;
    const l=Math.max(0,V.d(n,LGT)),sp=Math.pow(Math.max(0,2*V.d(n,LGT)*n[2]-LGT[2]),14),cc=Q.r(q,f.c),X=cc[0]*k,Y=cc[1]*k;
    c.beginPath();f.id.forEach((i,j)=>c[j?'lineTo':'moveTo'](v[i][0],v[i][1]));c.closePath();
    const b=19+l*31+sp*26,g=c.createLinearGradient(X-LGT[0]*-k*.6,Y+LGT[1]*k*.6,X+LGT[0]*-k*.6,Y-LGT[1]*k*.6);
    g.addColorStop(0,hsl(h,sa,b+9));g.addColorStop(.55,hsl(h,sa+4,b));g.addColorStop(1,hsl(h+6,sa+8,b*.66+4));c.fillStyle=g;c.fill();
    c.strokeStyle=hsl(h+8,sa,Math.min(88,b+26),.8);c.lineWidth=Math.max(.6,r*.035);c.stroke();
    if(n[2]<.25)continue;
    const put=(t,p,up,z)=>{const P=Q.r(q,p),U=Q.r(q,up),R=V.x(n,U);c.save();c.transform(R[0],R[1],-U[0],-U[1],P[0]*k,P[1]*k);c.fillStyle=ink;c.globalAlpha=sides===4?1:Math.min(1,(n[2]-.2)*2.2);c.font=`700 ${z*k}px "Special Elite","Courier New",monospace`;c.textAlign='center';c.textBaseline='middle';c.shadowColor='#0008';c.shadowBlur=2;c.fillText(t,0,z*k*.08);c.restore()};
    if(sides===4)for(const i of f.id){const d=V.m(S.v[i],f.c);put(i+1,V.a(f.c,V.s(d,.5)),V.n(d),.42)}
    else{let t=label?label(f.num):f.num;if(t===6&&sides>6||t===9)t+='.';put(t,f.c,f.up,{6:.95,8:.62,10:.52,12:.52,20:.4}[sides])}}
  c.restore();
}
/* orientação que mostra o número pedido para cima */
function facing(sides,num,yaw){const S=SHAPES[sides];let q;
  if(sides===4)q=Q.to(S.v[num-1],[0,0,1]);
  else{const f=S.F.find(f=>f.num===num);q=Q.to(f.n,[0,0,1]);const u=Q.r(q,f.up);q=Q.mul(Q.ax([0,0,1],-Math.PI/2-Math.atan2(u[1],u[0])),q)}
  return Q.n(Q.mul(Q.ax([0,0,1],yaw),q))}
const rnd=s=>{const m=Math.floor(4294967296/s)*s,a=new Uint32Array(1);do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%s+1};
