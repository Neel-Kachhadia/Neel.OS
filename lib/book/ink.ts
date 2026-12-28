// Flat inks and one light. The light comes in through the gap under the page's free edge, so the page's own shadow is worked out, not
// painted: a point is lit while its line to the light passes under that edge. As the page falls the shadow runs over the city.
import { Color, DoubleSide, MeshBasicMaterial, type Side, type Texture } from 'three';
export const INK = { ink: 0x13231c, deep: 0x16353a, teal: 0x1f4b55, sky: 0x3e7a80, ox: 0x7b1f24, red: 0x9a2a2b, brass: 0xb98f3f, lit: 0xd9c48b, paper: 0xc3cfbd, page: 0xccd6c5, cel: 0xc3d1bc, leaf: 0xe7c190, white: 0xb4bfae, skin: 0x8f5030, skinDark: 0x59301f, g1: 0x9aa79f, g2: 0x76867f, g3: 0x55665f, g4: 0x394a44 };
/** the free edge's height, the light's slope, and how dark the shadow is */
export const LIGHT = { uEdge: { value: 5.15 }, uRise: { value: 0.22 }, uShade: { value: new Color(0x5a7478) } };
type O = {
  map?: Texture | null; clear?: boolean; side?: Side; /** 0 = never in the page's shadow, 1 = fully */ takes?: number; /** ruled red lines, this many along v */ ruled?: number; /** how strong the red lines are */ faint?: number; fixed?: boolean; order?: boolean;
  /** a solid thing: its top lighter, its sides darker */ solid?: boolean;
  /** a turned thing (its axis is y) that wears its painted side view, from whichever side we look: the picture's middle, across; uv = half width, height */ round?: number;
};
export function ink(color: number, o: O = {}): MeshBasicMaterial {
  const m = new MeshBasicMaterial({ color, map: o.map ?? null, side: o.side ?? DoubleSide, transparent: !!o.clear, alphaTest: o.clear ? 0.02 : 0, depthWrite: !o.clear || o.order === true });
  const own = { uTakes: { value: o.takes ?? 1 }, uRuled: { value: o.ruled ?? 0 }, uFaint: { value: o.faint ?? 1 }, uFixed: { value: o.fixed ? 1 : 0 }, uDim: { value: 1 }, uSolid: { value: o.solid ? 1 : 0 }, uRound: { value: o.round ?? -1 }, uRed: { value: new Color(INK.red) }, uInk: { value: new Color(INK.ink) } }; m.userData.own = own;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, LIGHT, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec2 vR; uniform float uRound;').replace('#include <project_vertex>', `#include <project_vertex>
        vW = (modelMatrix * vec4(transformed, 1.0)).xyz; vR = uv;
        #ifdef USE_MAP
        if (uRound >= 0.0) { mat3 r = mat3(modelMatrix); vec3 axis = normalize(r * vec3(0.0, 1.0, 0.0)), across = normalize(cross(axis, cameraPosition - vW)); vec2 d = position.xz / max(length(position.xz), 1e-5); vMapUv = vec2(uRound + dot(normalize(r * vec3(d.x, 0.0, d.y)), across) * uv.x, uv.y); }
        #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec2 vR; uniform float uEdge, uRise, uTakes, uRuled, uFaint, uFixed, uDim, uSolid; uniform vec3 uShade, uRed, uInk;')
      .replace('#include <opaque_fragment>', `
        if (uRuled > 0.5) { float q = vR.y * uRuled, w = fwidth(q), d = abs(fract(q) - 0.5), line = smoothstep(0.5 - 0.035 - w, 0.5 - 0.035, d); line = min(line, 1.0); outgoingLight = mix(outgoingLight, uRed, uFaint * line * clamp(0.09 / max(w, 0.001), 0.25, 1.0)); if (vR.y > 1.001) outgoingLight = uInk; }
        if (uSolid > 0.5) { vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); outgoingLight *= 0.84 + 0.34 * abs(n.y) - 0.16 * abs(n.x); }
        if (uFixed < 0.5) { float over = uEdge - (vW.y + (vW.z + 6.0) * uRise), lit = smoothstep(-0.05, 0.05, over); outgoingLight *= mix(vec3(1.0), uShade, (1.0 - lit) * uTakes); }
        outgoingLight *= mix(uShade, vec3(1.0), uDim);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'book-ink'; return m;
}
export const dim = (m: MeshBasicMaterial, v: number) => { (m.userData.own.uDim as { value: number }).value = v; };
