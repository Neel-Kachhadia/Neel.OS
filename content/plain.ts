// No evidence here: client code (Segs, the rooms) imports plain() without pulling content/evidence.json into the bundle.
/** A README line as readers see it: no markdown emphasis, code ticks, link syntax or table pipes. */
export const plain = (md: string) => md
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/(\*\*|__)(.+?)\1/g, '$2').replace(/`([^`]*)`/g, '$1')
  .replace(/^\s*\|\s*|\s*\|\s*$/g, '').replace(/\s*\|\s*/g, ' · ');
