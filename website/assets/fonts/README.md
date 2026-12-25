# Landing fonts

Self-hosted Latin WOFF2 files, so the page never requests a font from another host.
The SIL Open Font License for each family is included alongside.

- `saira-condensed-latin.woff2`: lap times, readouts and canvas labels. Saira with its width axis fixed
  at 82 and its weight limited to 600-700, which cuts the file from 99 kB to 22 kB.
  Source: https://fonts.gstatic.com/s/saira/v23/memwYa2wxmKQyNknTZM.woff2, then
  `fonttools varLib.instancer <file> wdth=82 wght=600:700`.
- `inter-latin.woff2`: headlines and text on devices without San Francisco, variable weight.
  Source: https://fonts.gstatic.com/s/inter/v21/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7.woff2
- Licenses: https://github.com/google/fonts/tree/main/ofl

Downloaded 2026-12-25.
