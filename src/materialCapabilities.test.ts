import {describe,expect,it} from 'vitest';
import {glassQuality} from './materialCapabilities';

describe('desktop glass quality policy',()=>{
  it('uses full glass on capable machines',()=>expect(glassQuality({blur:true,cores:8})).toBe('full'));
  it('uses static materials when blur is unavailable or the device has four or fewer logical cores',()=>{
    expect(glassQuality({blur:false,cores:8})).toBe('static');
    expect(glassQuality({blur:true,cores:4})).toBe('static');
    expect(glassQuality({blur:true,cores:2})).toBe('static');
  });
  it('uses full glass when the core count is unknown',()=>expect(glassQuality({blur:true,cores:undefined})).toBe('full'));
});
