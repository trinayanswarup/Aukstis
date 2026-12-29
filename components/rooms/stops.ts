import {
  CubeCamera,
  HalfFloatType,
  Mesh,
  NearestFilter,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  WebGLCubeRenderTarget,
  type BufferGeometry,
  type CubeTexture,
  type Texture,
  type WebGLRenderer,
} from "three";
import type { Room } from "@/lib/planLayouts";
import { EYES, firstLook } from "./direction";
import { houseMaterial } from "./houseMaterial";
import { loadPicture, removePicture } from "./loadPicture";

// Everything about one picture that is needed to wrap it around the apartment.
export type Stop = {
  room: Room;
  texture: Texture;
  // The spot where it was taken (x, z) and the direction in its middle.
  spot: [number, number];
  turn: number;
  // How far you can see from that spot, in all directions.
  distances: CubeTexture;
};

const SMALL = 1536; // pixels wide

// Prepares the pictures for a walk, and remembers what can be used again.
export function createStops(gl: WebGLRenderer, shape: BufferGeometry) {
  const measured = new Map<Room, WebGLCubeRenderTarget>();
  const small = new Map<string, Texture>();
  const prepared: ShaderMaterial[] = [];

  function distancesFrom(room: Room) {
    let cube = measured.get(room);
    if (!cube) {
      cube = measureDistances(gl, shape, room);
      measured.set(room, cube);
    }
    return cube.texture;
  }

  function stopIn(room: Room, texture: Texture): Stop {
    const [x, z] = room.view!;
    return { room, texture, spot: [x, z], turn: firstLook(room).turn, distances: distancesFrom(room) };
  }

  return {
    stopIn,
    // Small pictures of the other rooms, for what you see through open doors.
    async loadSmall(room: Room, url: string) {
      distancesFrom(room);
      if (small.has(url)) return;
      const texture = await loadPicture(url, SMALL);
      if (small.has(url)) return removePicture(texture);
      gl.initTexture(texture);
      small.set(url, texture);
    },
    smallStopIn(room: Room, url: string) {
      const texture = small.get(url);
      return texture ? [stopIn(room, texture)] : [];
    },
    // Lets the graphics card prepare for walks past one or two doors, so that the
    // first walk starts smoothly.
    async prepare(stops: Stop[]) {
      if (prepared.length > 0) return;
      const scene = new Scene();
      for (const count of [2, 3]) {
        const material = houseMaterial(stops.slice(0, count), stops.slice(count));
        prepared.push(material);
        scene.add(new Mesh(shape, material));
      }
      await gl.compileAsync(scene, new PerspectiveCamera());
    },
    remove() {
      prepared.splice(0).forEach((material) => material.dispose());
      measured.forEach((cube) => cube.dispose());
      small.forEach(removePicture);
      measured.clear();
      small.clear();
    },
  };
}

function measureDistances(gl: WebGLRenderer, shape: BufferGeometry, room: Room) {
  const cube = new WebGLCubeRenderTarget(512, {
    type: HalfFloatType,
    magFilter: NearestFilter,
    minFilter: NearestFilter,
  });
  const material = new ShaderMaterial({ vertexShader, fragmentShader });
  const scene = new Scene();
  scene.add(new Mesh(shape, material));
  const camera = new CubeCamera(0.02, 100, cube);
  camera.position.set(room.view![0], EYES, room.view![1]);
  camera.update(gl, scene);
  material.dispose();
  return cube;
}

const vertexShader = /* glsl */ `
  varying vec3 point;
  void main() {
    point = position;
    gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 point;
  void main() {
    gl_FragColor = vec4(distance(point, cameraPosition), 0.0, 0.0, 1.0);
  }
`;
