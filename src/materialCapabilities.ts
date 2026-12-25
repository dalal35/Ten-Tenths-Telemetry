export type GlassQuality='static'|'full';

/** Decided by the machine, never by the browser engine, so the Mac (WebKit) and
 * Windows (Chromium) apps draw the same glass. */
export function glassQuality({blur,cores}:{blur:boolean;cores:number|undefined}):GlassQuality {
  return !blur||(cores!==undefined&&cores>0&&cores<=4)?'static':'full';
}
