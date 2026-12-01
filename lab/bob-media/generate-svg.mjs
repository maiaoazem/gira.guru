/* BoB Media. Run: node generate-svg.mjs. Source of geometry and all SVG structures. */
import {writeFileSync} from 'node:fs';
const DS={
  "radius": 27,
  "diffusionRatio": 0.23,
  "threshold": 0.48,
  "alphaGain": 28,
  "pitch": 67,
  "verticalPitch": 60,
  "ringRadii": [
    66,
    129,
    192
  ],
  "ringSpeeds": [
    0.45,
    -0.2,
    0.8
  ],
  "ringStagger": 0.6283185307179586,
  "width": 760,
  "height": 480,
  "ink": "#080808",
  "paper": "#f5f5f3",
  "font": "Geist",
  "weight": 300,
  "fontSize": 74,
  "baseline": 114,
  "lockupGap": 24,
  "timing": {
    "origin": 0.5,
    "triplet": 0.85,
    "split": 0.78,
    "logo": 1.65,
    "line": 0.82,
    "lineHold": 0.2,
    "cross": 0.52,
    "crossHold": 0.19,
    "ring": 0.6,
    "ringHold": 0.4,
    "double": 0.78,
    "doubleHold": 0.65,
    "triple": 0.82,
    "tripleHold": 1.4,
    "merge": 1.15,
    "end": 0.38
  }
};
function build(DS){
const pt=(x=0,y=0)=>({x,y}), clone=a=>a.map(p=>p?{...p}:null), ring=(r,a=-Math.PI/2)=>Array.from({length:5},(_,i)=>pt(r*Math.cos(a+i*2*Math.PI/5),r*Math.sin(a+i*2*Math.PI/5))), ease=t=>t*t*t*(t*(t*6-15)+10),mix=(a,b,t)=>pt(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t),slots=15;
const pose=entries=>{const a=Array(slots).fill(null);entries.forEach(([i,x,y])=>a[i]=pt(x,y));return a};
const p=DS.pitch,v=DS.verticalPitch;
const origin=pose([[2,0,0]]),triplet=pose([[0,-p,0],[2,0,0],[4,p,0]]),logo=pose([[0,-p,v/2],[1,-p,-v/2],[2,0,v/2],[3,p,-v/2],[4,p,v/2]]),line=pose([[1,-2*p,0],[0,-p,0],[2,0,0],[4,p,0],[3,2*p,0]]),cross=pose([[1,-p*1.1,0],[0,0,-p*1.1],[2,0,0],[4,0,p*1.1],[3,p*1.1,0]]);
const rr=ring(DS.ringRadii[0]),ids=[0,3,4,2,1],single=pose(ids.map((id,k)=>[id,rr[k].x,rr[k].y]));
function concentric(n){const a=clone(single);for(let j=1;j<n;j++)ring(DS.ringRadii[j]).forEach((q,k)=>a[j*5+k]=q);return a}
const double=concentric(2),triple=concentric(3),T=DS.timing,segments=[];let duration=0;
function add(name,seconds,from,to=from,opts={}){segments.push({name,start:duration,end:duration+seconds,from,to,...opts});duration+=seconds}
add('01 Origem',T.origin,origin);add('02 Divisão horizontal',T.triplet,origin,triplet,{birth:{0:2,4:2}});add('03 Divisão celular',T.split,triplet,logo,{birth:{1:0,3:4}});add('04 BoB',T.logo,logo);add('05 Linha',T.line,logo,line,{fall:true});add('05 Linha',T.lineHold,line);add('06 Núcleo',T.cross,line,cross);add('06 Núcleo',T.crossHold,cross);add('07 Anel',T.ring,cross,single);add('07 Anel',T.ringHold,single);add('08 Dois anéis',T.double,single,double,{birth:Object.fromEntries(ids.map((id,k)=>[5+k,id]))});add('08 Dois anéis',T.doubleHold,double);add('09 Três anéis',T.triple,double,triple,{birth:Object.fromEntries(ids.map((id,k)=>[10+k,5+k]))});add('09 Três anéis',T.tripleHold,triple);add('10 Fusão',T.merge,triple,origin,{collapse:true});add('01 Origem',T.end,origin);
const start=segments.find(s=>s.name==='07 Anel').start,dEnd=segments.find(s=>s.name==='08 Dois anéis').end,tEnd=segments.find(s=>s.name==='09 Três anéis').end,base=[-Math.PI/2,0,0];
const phase=(j,t)=>base[j]+DS.ringSpeeds[j]*(t-start);
base[1]=phase(0,dEnd)+DS.ringStagger-DS.ringSpeeds[1]*(dEnd-start);base[2]=phase(1,tEnd)+DS.ringStagger-DS.ringSpeeds[2]*(tEnd-start);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),index=i=>i<5?[0,ids.indexOf(i)]:[Math.floor(i/5),i%5],polar=(r,a)=>pt(r*Math.cos(a),r*Math.sin(a));
function orbital(i,t){const [j,k]=index(i);return polar(DS.ringRadii[j],phase(j,t)+k*2*Math.PI/5)}
function sample(t){const s=segments.find(k=>t<k.end)||segments.at(-1),raw=Math.max(0,Math.min(1,(t-s.start)/(s.end-s.start))),f=ease(raw);return Array.from({length:slots},(_,i)=>{let a=s.from[i],b=s.to[i];if(!a&&!b)return null;const born=!a;if(!a)a=s.from[s.birth?.[i]]||pt();if(!b)b=s.to[2]||pt();let q=mix(a,b,f);if(s.fall&&(i===1||i===3)){q.x=a.x+(b.x-a.x)*Math.sin(f*Math.PI/2);q.y=a.y+(b.y-a.y)*f-9*Math.sin(Math.PI*f)}if(s.name==='07 Anel')q=s.from===single?orbital(i,t):mix(a,orbital(i,t),f);if(s.name==='08 Dois anéis'||s.name==='09 Três anéis'){const [j,k]=index(i);if(born){const parent=phase(j-1,t)+k*2*Math.PI/5,target=phase(j,t)+k*2*Math.PI/5;q=polar(DS.ringRadii[j-1]+(DS.ringRadii[j]-DS.ringRadii[j-1])*f,parent+wrap(target-parent)*f)}else q=orbital(i,t)}if(s.collapse){const [j,k]=index(i);q=polar(DS.ringRadii[j]*(1-f),phase(j,t)+k*2*Math.PI/5)}if(!s.to[i]&&raw>=1)return null;return q})}
const filter=id=>`<filter id="${id}" x="-35%" y="-35%" width="170%" height="170%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="${DS.radius*DS.diffusionRatio}" result="field"/><feColorMatrix in="field" type="matrix" values="0 0 0 0 0.03137 0 0 0 0 0.03137 0 0 0 0 0.03137 0 0 0 ${DS.alphaGain} ${-DS.threshold*DS.alphaGain}"/></filter>`;
const circles=pts=>pts.filter(Boolean).map(q=>`<circle r="${DS.radius}" cx="${q.x}" cy="${q.y}"/>`).join("");
const shape=(pts,id)=>`<g fill="${DS.ink}" filter="url(#${id})">${circles(pts)}</g>`;
const root=(view,title,content)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" role="img" aria-label="${title}"><title>${title}</title>${content}</svg>`;
const markBody=id=>`<defs>${filter(id)}</defs><g transform="translate(94 57)">${shape(logo,id)}</g>`;
const mark=root("-2 -2 192 118","BoB — símbolo",markBody("mark-liquid"));
const lockup=root("-2 -2 650 118","BoB Media — assinatura horizontal",`<style>@import url('https://fonts.googleapis.com/css2?family=Geist:wght@300&amp;display=swap'); text{font-family:Geist,Arial,sans-serif;font-weight:300;letter-spacing:-2px}</style>${markBody("lockup-liquid")}<text x="212" y="114" font-size="74" fill="${DS.ink}">BoB Media</text>`);
const steps=Math.ceil(duration*24), times=Array.from({length:steps+1},(_,k)=>k/steps*duration);for(const s of segments)times.push(s.start,s.end);const ts=[...new Set(times.map(t=>+t.toFixed(7)))].sort((a,b)=>a-b),frames=ts.map(t=>sample(t)),key=ts.map(t=>(t/duration).toFixed(8)).join(';');
const anim=(attr,vals,mode='linear')=>`<animate attributeName="${attr}" dur="${duration.toFixed(2)}s" repeatCount="indefinite" calcMode="${mode}" keyTimes="${key}" values="${vals.join(';')}"/>`;
const cells=Array.from({length:slots},(_,i)=>{const pts=frames.map(f=>f[i]),visible=pts.map(q=>q?1:0),coords=pts.map((q,k)=>q||pts.slice(k+1).find(Boolean)||pts.slice(0,k).reverse().find(Boolean)||pt());return `<circle r="${DS.radius}" cx="${coords[0].x.toFixed(2)}" cy="${coords[0].y.toFixed(2)}" opacity="${visible[0]}">${anim('cx',coords.map(q=>q.x.toFixed(2)))}${anim('cy',coords.map(q=>q.y.toFixed(2)))}${anim('opacity',visible,'discrete')}</circle>`}).join('');
const motion=root("0 0 760 480","BoB Media — ciclo de divisão, órbitas e fusão",`<defs>${filter("motion-liquid")}</defs><g transform="translate(380 240)"><g fill="${DS.ink}" filter="url(#motion-liquid)">${cells}</g></g>`);
const stages=[["01","Origem",origin],["02","Divisão horizontal",triplet],["03","BoB",logo],["04","Linha",line],["05","Núcleo e satélites",cross],["06","Primeiro anel",single],["07","Dois anéis",ring(DS.ringRadii[0]).concat(ring(DS.ringRadii[1],-Math.PI/2+DS.ringStagger))],["08","Três anéis",ring(DS.ringRadii[0]).concat(ring(DS.ringRadii[1],-Math.PI/2+DS.ringStagger),ring(DS.ringRadii[2],-Math.PI/2+2*DS.ringStagger))],["09","Fusão",origin]];
const storyboard=stages.map(([n,name,pts])=>({n,name,svg:root("-240 -240 480 480",name,`<defs>${filter("stage-"+n)}</defs>${shape(pts,"stage-"+n)}`)}));
const structures=`<svg xmlns="http://www.w3.org/2000/svg"><defs>${filter("structure-liquid")}${stages.map(([n,name,pts])=>`<symbol id="stage-${n}" viewBox="-240 -240 480 480"><title>${name}</title>${shape(pts,"structure-liquid")}</symbol>`).join("")}<symbol id="bob-mark" viewBox="-2 -2 192 118"><g transform="translate(94 57)">${shape(logo,"structure-liquid")}</g></symbol></defs></svg>`;
return {mark,lockup,motion,structures,storyboard,duration,markBody,segments:segments.map(s=>({name:s.name,start:s.start,end:s.end}))};
}
const a=build(DS);
for(const [name,data] of Object.entries({ 'mark.svg':a.mark,'lockup.svg':a.lockup,'motion.svg':a.motion,'structures.svg':a.structures,'tokens.json':JSON.stringify({...DS,duration:a.duration,segments:a.segments},null,2)}))writeFileSync(new URL('./'+name,import.meta.url),data);
