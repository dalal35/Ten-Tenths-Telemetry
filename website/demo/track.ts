/**
 * The Purdue Grand Prix kart track and generated laps around it.
 *
 * Outline: OpenStreetMap way 283069992, © OpenStreetMap contributors (ODbL).
 * Direction (counterclockwise) comes from lapmeta.com/en/track/1262, which lists a 0.42 km lap.
 * The driven line below cuts the corners of that outline, as a kart does, and comes to 0.44 km.
 * LapMeta puts the start on the southwest straight, just before the first left-hand bends.
 * Its exact spot there is an estimate. Move it with START_METERS.
 *
 * Every speed, time and sensor value here is computed from the outline and a simple grip
 * model. Nothing comes from a recording.
 */
export const TRACK_NAME='Purdue Grand Prix';
export const SAMPLE_COUNT=601;
const START_METERS=42;
const GRID=(SAMPLE_COUNT-1)*2;
const outline:readonly (readonly [number,number])[]=[[-86.9450633,40.4378537],[-86.9450487,40.4378239],[-86.9450299,40.4378093],[-86.9441033,40.4373772],[-86.9440729,40.4373724],[-86.9440412,40.437375],[-86.9438509,40.4374189],[-86.9437751,40.4374411],[-86.9437545,40.4374537],[-86.9437434,40.437472],[-86.9437475,40.4376822],[-86.9437573,40.4382957],[-86.9437678,40.4383241],[-86.9437914,40.438352],[-86.9438386,40.4383713],[-86.9438812,40.4383712],[-86.9439228,40.4383578],[-86.9439524,40.4383375],[-86.9439658,40.4383097],[-86.9439641,40.438264],[-86.9439642,40.4382275],[-86.9439724,40.4382052],[-86.9439915,40.4381844],[-86.9441189,40.4381089],[-86.9441368,40.4380837],[-86.9441356,40.4380552],[-86.9440428,40.4379647],[-86.9440276,40.4379315],[-86.9440278,40.4379001],[-86.9440414,40.4378775],[-86.9440944,40.4378474],[-86.9441562,40.4378317],[-86.9442339,40.4378382],[-86.9443194,40.4378716],[-86.9443816,40.4379214],[-86.9444138,40.4379881],[-86.9444199,40.438055],[-86.9443598,40.4382582],[-86.9443612,40.4382863],[-86.9443726,40.438319],[-86.944394,40.4383455],[-86.9444388,40.4383678],[-86.9444924,40.4383815],[-86.944555,40.4383859],[-86.9446256,40.4383815],[-86.9446812,40.4383644],[-86.944721,40.438336],[-86.9447435,40.4382962],[-86.9447405,40.4382665],[-86.9446641,40.4381052],[-86.9446552,40.4380774],[-86.9446627,40.4380547],[-86.9446854,40.438036],[-86.9448501,40.4379828],[-86.9449946,40.4379403],[-86.9450409,40.437915],[-86.9450623,40.4378859]];
export const ORIGIN={lon:-86.9444,lat:40.43788};
export const METERS_PER_DEGREE={lat:111035,lon:111320*Math.cos(ORIGIN.lat*Math.PI/180)};
export interface Point {x:number;y:number}
const wrap=(i:number,n:number)=>((i%n)+n)%n;
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;

/** Evenly spaced points around a closed polyline, starting `offset` metres along it. */
function resample(points:Point[],count:number,offset=0):{points:Point[];length:number}{
 const lengths=points.map((p,i)=>Math.hypot(points[wrap(i+1,points.length)].x-p.x,points[wrap(i+1,points.length)].y-p.y)),length=lengths.reduce((a,b)=>a+b,0);
 return {length,points:Array.from({length:count},(_,k)=>{let d=wrap(offset+k*length/count,length),i=0;while(d>lengths[i]&&i<points.length-1)d-=lengths[i++];const a=points[i],b=points[wrap(i+1,points.length)],t=lengths[i]?d/lengths[i]:0;return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)};})};
}
/** Closed-loop Gaussian blur, `sigma` in samples. */
function blur(values:number[],sigma:number):number[]{
 const reach=Math.ceil(sigma*3),weights=Array.from({length:reach*2+1},(_,i)=>Math.exp(-(((i-reach)/sigma)**2)/2)),total=weights.reduce((a,b)=>a+b,0);
 return values.map((_,i)=>weights.reduce((sum,w,k)=>sum+w*values[wrap(i+k-reach,values.length)],0)/total);
}
const metres=outline.map(([lon,lat])=>({x:(lon-ORIGIN.lon)*METERS_PER_DEGREE.lon,y:(lat-ORIGIN.lat)*METERS_PER_DEGREE.lat}));
const centre=resample(metres,GRID,START_METERS).points;
/** A driven line: relax the outline like a stretched band, never straying past HALF_WIDTH from it. */
const HALF_WIDTH=3;
let driven=centre;
for(let pass=0;pass<60;pass++){const x=blur(driven.map(p=>p.x),5),y=blur(driven.map(p=>p.y),5);driven=centre.map((c,i)=>{const dx=x[i]-c.x,dy=y[i]-c.y,limit=Math.min(1,HALF_WIDTH/(Math.hypot(dx,dy)||1));return {x:c.x+dx*limit,y:c.y+dy*limit};});}
const smoothX=blur(driven.map(p=>p.x),5),smoothY=blur(driven.map(p=>p.y),5);
const line=resample(smoothX.map((x,i)=>({x,y:smoothY[i]})),GRID);
export const CIRCUIT_LENGTH=line.length;
const step=CIRCUIT_LENGTH/GRID;
/** Signed curvature in 1/m. Positive turns left. */
const curvature=blur(line.points.map((p,i)=>{const a=line.points[wrap(i-4,GRID)],b=line.points[wrap(i+4,GRID)],first=Math.atan2(p.y-a.y,p.x-a.x),second=Math.atan2(b.y-p.y,b.x-p.x);let turn=second-first;if(turn>Math.PI)turn-=2*Math.PI;if(turn<-Math.PI)turn+=2*Math.PI;return turn/(4*step);}),3);

/** Reads a per-grid-step table at lap fraction p, joining the end of the lap to the start. */
function read(table:readonly number[],p:number):number{const at=p*GRID,i=Math.floor(at+1e-9),t=Math.max(0,at-i);return lerp(table[wrap(i,GRID)],table[wrap(i+1,GRID)],t);}
const xs=line.points.map(p=>p.x),ys=line.points.map(p=>p.y);
export const circuitPoint=(p:number):Point=>({x:read(xs,p),y:read(ys,p)});
export const curvatureAt=(p:number)=>read(curvature,p);

export interface Section {kind:'straight'|'corner';label:string;start:number;end:number}
/** Section edges as lap fractions, alternating straight and corner. Checked against the outline by tests. */
export const SECTION_CUTS:readonly number[]=[.105,.15,.172,.206,.385,.435,.485,.511,.528,.636,.685,.786,.812,.843,.888,.93];
export const sections:readonly Section[]=[0,...SECTION_CUTS].map((start,i)=>({start,end:SECTION_CUTS[i]??1,kind:i%2?'corner':'straight',label:i%2?`Turn ${(i+1)/2}`:i===0?'Start / finish':`Straight ${i/2}`}));

const GRAVITY=9.81;
/** One generated driver per lap: overall grip, drive and braking, plus how well each turn went. */
const driverFor=(lap:number,session:number)=>({
 grip:19.2+Math.min(lap,4)*.22-session*.25,drive:6.3+Math.min(lap,4)*.06-session*.05,braking:9.2+Math.min(lap,4)*.12,
 turn:(index:number)=>1+.055*Math.sin(lap*2.3+index*1.9+session*.8)+.02*Math.sin(lap*5.1+index*.7)
});
const speedTables=new Map<string,number[]>();
/** Speed in m/s around the lap: the corner limit, then what braking and drive allow. */
function speedTable(lap:number,session:number):number[]{
 const key=`${lap}/${session}`,known=speedTables.get(key);if(known)return known;
 const driver=driverFor(lap,session),corners=sections.filter(s=>s.kind==='corner');
 const grip=blur(Array.from({length:GRID},(_,i)=>{const p=i/GRID,turn=corners.findIndex(c=>p>=c.start-.02&&p<=c.end+.012);return driver.grip*(turn<0?1:driver.turn(turn));}),8);
 const speed=curvature.map((k,i)=>Math.min(25,Math.sqrt(grip[i]/Math.max(1e-3,Math.abs(k)))));
 /** Grip left for braking or drive while cornering, as a share of the full amount. */
 const spare=(at:number,v:number)=>Math.sqrt(Math.max(.02,1-(v*v*Math.abs(curvature[at])/grip[at])**2));
 // Two trips each way so the end of the lap carries into the start.
 for(let i=GRID*2;i>0;i--){const at=wrap(i-1,GRID),next=speed[wrap(i,GRID)];speed[at]=Math.min(speed[at],Math.sqrt(next*next+2*driver.braking*spare(wrap(i,GRID),next)*step));}
 for(let i=1;i<=GRID*2;i++){const at=wrap(i,GRID),v=speed[wrap(i-1,GRID)];speed[at]=Math.min(speed[at],Math.sqrt(v*v+2*Math.max(0,driver.drive*(1-(v/29)**2))*spare(wrap(i-1,GRID),v)*step));}
 const table=blur(speed,3);speedTables.set(key,table);return table;
}
/** Speed in km/h at lap fraction p. */
export const speedAt=(p:number,lap:number,session=0)=>read(speedTable(lap,session),p)*3.6;
/** Acceleration along the track in g at lap fraction p. */
export const longitudinalAt=(p:number,lap:number,session=0)=>{const table=speedTable(lap,session),d=2/GRID,ahead=read(table,p+d),behind=read(table,p-d);return (ahead*ahead-behind*behind)/(2*4*step*GRAVITY);};
/** Cornering load in g at lap fraction p. Positive turns left. */
export const lateralAt=(p:number,lap:number,session=0)=>{const v=read(speedTable(lap,session),p);return v*v*curvatureAt(p)/GRAVITY;};
export const positions=Array.from({length:SAMPLE_COUNT},(_,i)=>i/(SAMPLE_COUNT-1));
/** Elapsed time at every sample position, in seconds. */
export function lapTimes(lap:number,session=0):number[]{const times=[0];for(let i=1;i<SAMPLE_COUNT;i++)times.push(times[i-1]+CIRCUIT_LENGTH/(SAMPLE_COUNT-1)/(speedAt((i-.5)/(SAMPLE_COUNT-1),lap,session)/3.6));return times;}
