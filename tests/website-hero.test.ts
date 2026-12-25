import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {heroFigures,heroSections,signed} from '../website/hero.js';
import {analyzeSession} from '../website/demo/bridge';
import {sampleSessions} from '../website/demo/data';
const html=readFileSync(new URL('../website/index.html',import.meta.url),'utf8');
const figure=(id:string)=>new RegExp(`id="${id}">([^<]+)<`).exec(html)?.[1];
describe('homepage lap figures',()=>{
 it('match the generated laps the hero draws',()=>{
  expect(figure('figure-primary')).toBe(heroFigures.primary.toFixed(3));
  expect(figure('figure-reference')).toBe(heroFigures.reference.toFixed(3));
  expect(figure('figure-gained')).toBe(`${signed(heroFigures.gained)} s`);
  expect(figure('figure-lost')).toBe(`${signed(heroFigures.lost)} s`);
  expect(heroFigures.gained+heroFigures.lost).toBeCloseTo(heroFigures.primary-heroFigures.reference,9);
  const worst=[...heroSections].sort((a,b)=>b.delta-a.delta).slice(0,2);
  expect(worst.map(s=>s.label).sort()).toEqual(['Turn 5','Turn 6']);
  expect(worst[0].delta+worst[1].delta).toBeGreaterThan(heroFigures.lost*.85);
 });
 it('match the same laps in the demo workspace',async()=>{
  const session=sampleSessions[0],analysis=await analyzeSession(session.id,session.laps[3].id,session.laps[1].id,'distance',['gps-speed']);
  for(const [i,segment] of analysis.segments.entries()){
   expect(segment.label).toBe(heroSections[i].label);
   expect(segment.deltaSeconds).toBeCloseTo(heroSections[i].delta,9);
  }
 });
});
