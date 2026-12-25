import {glassQuality} from './materialCapabilities';

/** Desktop entry only. No render state, pointer listeners, per-control canvas,
 * resize work, or animation loop: the compositor owns these static filters. */
export function initializeGlassMaterials(){
  document.documentElement.dataset.glassQuality=glassQuality({cores:navigator.hardwareConcurrency,
    blur:CSS.supports('backdrop-filter','blur(1px)')||CSS.supports('-webkit-backdrop-filter','blur(1px)')});
}
