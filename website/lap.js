/* The lap every drawing on the page follows, compared with its reference lap. */
import {SAMPLE_COUNT, lapTimes, positions, sections, speedAt} from './demo/track';

export const PRIMARY = 4;
export const REFERENCE = 2;
export const MPH = 0.621371;
export const GAIN = [51, 203, 209];
export const LOSS = [239, 179, 91];
const EVEN = [150, 172, 178];
const EVEN_WITHIN = 0.005; // seconds; below this a section counts as level

export const primary = lapTimes(PRIMARY);
export const reference = lapTimes(REFERENCE);
/** Elapsed time at lap fraction p. */
export const timeAt = (times, p) => {
  const at = p * (SAMPLE_COUNT - 1), i = Math.min(SAMPLE_COUNT - 2, Math.floor(at));
  return times[i] + (times[i + 1] - times[i]) * (at - i);
};
/** Time ahead (negative) or behind (positive) the reference lap at lap fraction p. */
export const differenceAt = p => timeAt(primary, p) - timeAt(reference, p);
/** Lap fraction reached after `seconds`. */
export function fractionAt(seconds) {
  let i = 1;
  while (i < SAMPLE_COUNT - 1 && primary[i] < seconds) i++;
  return Math.min(1, (i - 1 + (seconds - primary[i - 1]) / (primary[i] - primary[i - 1])) / (SAMPLE_COUNT - 1));
}
/** Every section with its time against the reference lap. Negative is faster. */
export const lapSections = sections.map(section => ({...section, delta: differenceAt(section.end) - differenceAt(section.start)}));
export const corners = lapSections.filter(s => s.kind === 'corner');
export const sectionAt = p => lapSections.find(s => p < s.end) ?? lapSections.at(-1);
/** The figures under the hero, so the page and the drawings always agree. */
export const lapFigures = {
  primary: primary.at(-1),
  reference: reference.at(-1),
  gained: lapSections.reduce((sum, s) => sum + Math.min(0, s.delta), 0),
  lost: lapSections.reduce((sum, s) => sum + Math.max(0, s.delta), 0)
};
export const signed = value => `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(3)}`;
export const colourOf = delta => delta > EVEN_WITHIN ? LOSS : delta < -EVEN_WITHIN ? GAIN : EVEN;
export const rgba = (colour, alpha) => `rgba(${colour.join(',')},${alpha})`;
export const speeds = positions.map(p => ({p, primary: speedAt(p, PRIMARY) * MPH, reference: speedAt(p, REFERENCE) * MPH}));
