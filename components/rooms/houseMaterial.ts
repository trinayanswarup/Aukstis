import { ShaderMaterial, Vector3 } from "three";
import { EYES } from "./direction";
import type { Stop } from "./stops";

// The material that wraps the pictures around the apartment. "stops" are the rooms
// you walk through, and "others" are what you see through open doors.
export function houseMaterial(stops: Stop[], others: Stop[]) {
  const uniforms: Record<string, { value: unknown }> = {};
  [...stops, ...others].forEach(({ texture, distances, spot: [x, z], turn }, i) => {
    uniforms[`picture${i}`] = { value: texture };
    uniforms[`distances${i}`] = { value: distances };
    uniforms[`spot${i}`] = { value: new Vector3(x, EYES, z) };
    uniforms[`turn${i}`] = { value: turn };
  });
  const fragmentShader = wrapPictures(stops.length, stops.length + others.length);
  return new ShaderMaterial({ uniforms, vertexShader, fragmentShader });
}

// Draws nothing, but remembers what is in front.
export function invisibleMaterial() {
  return new ShaderMaterial({ vertexShader, fragmentShader: "void main() {}", colorWrite: false });
}

const vertexShader = /* glsl */ `
  attribute vec3 color;
  varying vec3 point;
  varying vec3 plainColor;
  void main() {
    point = position;
    plainColor = color;
    gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
  }
`;

// Finds the colour of every point, in up to four steps:
// 1. From the rooms you walk through, mostly from the picture taken closest to you.
// 2. Not in those pictures? Then from a small picture of another room.
// 3. In none of them, for example behind a lamp? Then the colour right beside it.
// 4. Still nothing? Then a plain colour.
function wrapPictures(main: number, all: number) {
  const repeat = (from: number, to: number, code: (i: number) => string) =>
    Array.from({ length: to - from }, (_, i) => code(from + i)).join("\n");

  return /* glsl */ `
    varying vec3 point;
    varying vec3 plainColor;
    ${repeat(0, all, (i) => `
      uniform sampler2D picture${i};
      uniform samplerCube distances${i};
      uniform vec3 spot${i};
      uniform float turn${i};
    `)}

    const float CIRCLE = 6.28318530718;
    // The strips are 6144 x 2634 pixels, so they reach this far up and down.
    const float HEIGHT = CIRCLE * 2634.0 / 6144.0;

    // textureLod, because with plain texture lookups the graphics card does all steps
    // for every point, also when the first step was enough.
    vec3 colorIn(sampler2D picture, vec3 direction, float turn) {
      float left = atan(-direction.x, -direction.z) - turn;
      return textureLod(picture, vec2(fract(0.5 - left / CIRCLE), 0.5 + asin(direction.y) / HEIGHT), 0.0).rgb;
    }

    // 1 when nothing stands in front of the point, seen from the spot of the picture.
    float isFree(samplerCube distances, vec3 direction, float away) {
      float inStrip = step(abs(asin(direction.y)), HEIGHT * 0.49);
      return inStrip * step(away, textureLod(distances, direction, 0.0).r * 1.03 + 0.06);
    }

    // Also 1 when the point is close to the edge of something in front of it.
    float isNearEdge(samplerCube distances, vec3 direction, float away) {
      vec3 side = normalize(cross(direction, vec3(0.01, 1.0, 0.0))) * 0.015;
      vec3 up = cross(side, direction);
      return 1.0 - isFree(distances, direction + side, away) * isFree(distances, direction - side, away)
        * isFree(distances, direction + up, away) * isFree(distances, direction - up, away);
    }

    // The colour a little to the side, if the same wall or floor is visible there.
    void lookBeside(sampler2D picture, samplerCube distances, vec3 direction, float away, float turn, inout vec4 sum) {
      vec3 side = normalize(cross(direction, vec3(0.01, 1.0, 0.0)));
      vec3 up = cross(side, direction);
      for (int i = 0; i < 16; i++) {
        float angle = float(i) * 1.5708;
        float reach = i < 4 ? 0.05 : i < 8 ? 0.12 : i < 12 ? 0.25 : 0.45;
        vec3 beside = normalize(direction + (side * cos(angle) + up * sin(angle)) * reach);
        float seen = textureLod(distances, beside, 0.0).r;
        if (abs(seen - away) < away * 0.2 + 0.05) sum += vec4(colorIn(picture, beside, turn), 1.0) / (reach * reach * away);
      }
    }

    void main() {
      vec4 sum = vec4(0.0);
      ${repeat(0, main, (i) => `{
        vec3 way = point - spot${i};
        float away = length(way);
        vec3 direction = way / away;
        float close = distance(cameraPosition, spot${i});
        float weight = isFree(distances${i}, direction, away) / (pow(close, 4.0) + 0.00001);
        // The edges in a picture are never exactly where our boxes have them. From
        // further away you would notice, so then another picture is better.
        if (weight > 0.0 && close > 0.4 && isNearEdge(distances${i}, direction, away) > 0.5) {
          weight *= mix(1.0, 0.02, smoothstep(0.4, 1.6, close));
        }
        if (weight > 0.0) sum += vec4(colorIn(picture${i}, direction, turn${i}), 1.0) * weight;
      }`)}

      if (sum.a == 0.0) {
        ${repeat(main, all, (i) => `{
          vec3 way = point - spot${i};
          float away = length(way);
          if (isFree(distances${i}, way / away, away) > 0.5) {
            sum += vec4(colorIn(picture${i}, way / away, turn${i}), 1.0) / pow(away, 4.0);
          }
        }`)}
      }

      if (sum.a == 0.0) {
        ${repeat(0, all, (i) => `{
          vec3 way = point - spot${i};
          float away = length(way);
          lookBeside(picture${i}, distances${i}, way / away, away, turn${i}, sum);
        }`)}
      }

      gl_FragColor = vec4(sum.a > 0.0 ? sum.rgb / sum.a : plainColor * 0.6, 1.0);
      #include <colorspace_fragment>
    }
  `;
}
