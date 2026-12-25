import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {lapFigures,lapSections,signed} from '../website/lap.js';
import {analyzeSession} from '../website/demo/bridge';
import {sampleSessions} from '../website/demo/data';
const html=readFileSync(new URL('../website/index.html',import.meta.url),'utf8');
const figure=(id:string)=>new RegExp(`id="${id}">([^<]+)<`).exec(html)?.[1];
describe('homepage lap figures',()=>{
 it('match the generated laps the hero draws',()=>{
  expect(figure('figure-primary')).toBe(lapFigures.primary.toFixed(3));
  expect(figure('figure-reference')).toBe(lapFigures.reference.toFixed(3));
  expect(figure('figure-gained')).toBe(`${signed(lapFigures.gained)} s`);
  expect(figure('figure-lost')).toBe(`${signed(lapFigures.lost)} s`);
  expect(lapFigures.gained+lapFigures.lost).toBeCloseTo(lapFigures.primary-lapFigures.reference,9);
  const worst=[...lapSections].sort((a,b)=>b.delta-a.delta).slice(0,2);
  expect(worst.map(s=>s.label).sort()).toEqual(['Turn 5','Turn 6']);
  expect(worst[0].delta+worst[1].delta).toBeGreaterThan(lapFigures.lost*.85);
 });
 it('match the same laps in the demo workspace',async()=>{
  const session=sampleSessions[0],analysis=await analyzeSession(session.id,session.laps[3].id,session.laps[1].id,'distance',['gps-speed']);
  for(const [i,segment] of analysis.segments.entries()){
   expect(segment.label).toBe(lapSections[i].label);
   expect(segment.deltaSeconds).toBeCloseTo(lapSections[i].delta,9);
  }
 });
});
