// Flat inks and one light. The light comes in through the gap under the page's free edge, so the page's own shadow is worked out, not
// painted: a point is lit while its line to the light passes under that edge. As the page falls the shadow runs over the city.
import { Color, DoubleSide, MeshBasicMaterial, type Side, type Texture } from 'three';
export const INK = { ink: 0x13231c, deep: 0x16353a, teal: 0x1f4b55, sky: 0x3e7a80, ox: 0x7b1f24, red: 0x9a2a2b, brass: 0xa9853f, lit: 0xd9c48b, paper: 0xd5dfce, cel: 0xc3d1bc, skin: 0xad6238, skinDark: 0x6e3b2a, g1: 0x9aa79f, g2: 0x76867f, g3: 0x55665f, g4: 0x394a44 };
/** the free edge's height, the light's slope, and how dark the shadow is */
export const LIGHT = { uEdge: { value: 5.15 }, uRise: { value: 0.22 }, uShade: { value: new Color(0x5a7478) } };
type O = { map?: Texture | null; clear?: boolean; side?: Side; /** 0 = never in the page's shadow, 1 = fully */ takes?: number; /** ruled red lines, this many along v */ ruled?: number; /** how strong the red lines are */ faint?: number; fixed?: boolean; order?: boolean };
export function ink(color: number, o: O = {}): MeshBasicMaterial {
  const m = new MeshBasicMaterial({ color, map: o.map ?? null, side: o.side ?? DoubleSide, transparent: !!o.clear, alphaTest: o.clear ? 0.02 : 0, depthWrite: !o.clear || o.order === true });
  const own = { uTakes: { value: o.takes ?? 1 }, uRuled: { value: o.ruled ?? 0 }, uFaint: { value: o.faint ?? 1 }, uFixed: { value: o.fixed ? 1 : 0 }, uDim: { value: 1 }, uRed: { value: new Color(INK.red) } }; m.userData.own = own;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, LIGHT, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec2 vR;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz; vR = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec2 vR; uniform float uEdge, uRise, uTakes, uRuled, uFaint, uFixed, uDim; uniform vec3 uShade, uRed;')
      .replace('#include <opaque_fragment>', `
        if (uRuled > 0.5) { float q = vR.y * uRuled, w = fwidth(q), d = abs(fract(q) - 0.5), line = smoothstep(0.5 - 0.035 - w, 0.5 - 0.035, d); line = min(line, 1.0); outgoingLight = mix(outgoingLight, uRed, uFaint * line * clamp(0.09 / max(w, 0.001), 0.25, 1.0)); }
        if (uFixed < 0.5) { float over = uEdge - (vW.y + (vW.z + 6.0) * uRise), lit = smoothstep(-0.05, 0.05, over); outgoingLight *= mix(vec3(1.0), uShade, (1.0 - lit) * uTakes); }
        outgoingLight *= mix(uShade, vec3(1.0), uDim);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'book-ink'; return m;
}
export const dim = (m: MeshBasicMaterial, v: number) => { (m.userData.own.uDim as { value: number }).value = v; };
