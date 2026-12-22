// The only parts of Three.js the site uses. esbuild tree-shakes the rest away
// (see scripts/build-three.sh), which keeps the vendored bundle small.
export {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh,
  Shape, ExtrudeGeometry, ShapeGeometry, PlaneGeometry, BufferGeometry, BufferAttribute, Points,
  MeshBasicMaterial, MeshStandardMaterial, ShaderMaterial,
  Color, TextureLoader, CanvasTexture, RepeatWrapping,
  SRGBColorSpace, ACESFilmicToneMapping, AdditiveBlending, PMREMGenerator,
  MathUtils,
} from 'three';
export { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
