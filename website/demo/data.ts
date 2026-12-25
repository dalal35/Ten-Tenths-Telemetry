/** Deterministic synthetic telemetry. No customer data or native XRK decoding. */
import type {Channel, Lap, Session} from '../../src/types';
import {CIRCUIT_LENGTH,METERS_PER_DEGREE,ORIGIN,SAMPLE_COUNT,TRACK_NAME,circuitPoint,curvatureAt,lapTimes,lateralAt,longitudinalAt,positions,speedAt} from './track';
export {CIRCUIT_LENGTH,SAMPLE_COUNT,circuitPoint,lapTimes,positions,speedAt};
export const channelDefinitions=[['gps-speed','GPS Speed','km/h'],['rpm','Engine RPM','rpm'],['throttle','Throttle Position','%'],['brake','Brake Pressure','bar'],['lateral','Lateral Acceleration','g'],['longitudinal','Longitudinal Acceleration','g'],['gear','Gear',''],['steering','Steering Angle','deg'],['water','Water Temperature','°C'],['gps-lat','GPS Latitude','deg'],['gps-lon','GPS Longitude','deg']] as const;
/** Illustrative six-speed shifter kart, driven in gears 3 to 6: speed in km/h at each upshift. */
const SHIFT_SPEEDS=[54,64,74,Infinity],SHIFT_RPM=11800;
const clamp=(v:number,low:number,high:number)=>Math.max(low,Math.min(high,v));
export function sampleValue(id:string,p:number,lap:number,session=0):number {
 const speed=speedAt(p,lap,session),pull=longitudinalAt(p,lap,session),gear=3+SHIFT_SPEEDS.findIndex(limit=>speed<limit);
 switch(id){case 'gps-speed':return speed;case 'rpm':return SHIFT_RPM*speed/(24+gear*10)+45*Math.sin(p*340+lap);case 'throttle':return clamp(38+pull*190,0,100);case 'brake':return clamp((-pull-.12)*62,0,60);case 'lateral':return lateralAt(p,lap,session);case 'longitudinal':return pull;case 'gear':return gear;case 'steering':return curvatureAt(p)*195+1.4*Math.sin(p*90+lap);case 'water':return 52+session+lap*.3+1.2*Math.sin(p*7);case 'gps-lat':return ORIGIN.lat+circuitPoint(p).y/METERS_PER_DEGREE.lat;case 'gps-lon':return ORIGIN.lon+circuitPoint(p).x/METERS_PER_DEGREE.lon;default:return 0;}
}
export function makeSession(index:number):Session {
 let start=0;const laps:Lap[]=Array.from({length:6},(_,i)=>{const duration=lapTimes(i+1,index).at(-1)!;const lap={id:`demo-${index}-lap-${i+1}`,number:i+1,start,end:start+duration,duration,complete:true};start+=duration;return lap;});
 const channels:Channel[]=channelDefinitions.map(([id,name,unit])=>({id,name,unit,times:laps.flatMap(l=>lapTimes(l.number,index).map(t=>t+l.start)),values:laps.flatMap(l=>positions.map(p=>sampleValue(id,p,l.number,index)))}));
 return {id:`demo-session-${index}`,name:index?'Afternoon · Race pace':'Morning · Baseline',source:`Synthetic / ${index?'afternoon':'morning'}.xrk`,driver:'Alex Morgan · Demo driver',track:TRACK_NAME,recordedAt:`2026-06-14 ${index?'14:20':'09:40'}:00`,channels,laps,warnings:['Synthetic sample session on the Purdue Grand Prix track. Laps and sensor values are generated, not a recorded XRK file. Track outline © OpenStreetMap contributors.']};
}
export const sampleSessions=[makeSession(0),makeSession(1)];
