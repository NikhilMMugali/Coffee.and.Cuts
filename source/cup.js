// The Shutter Cup as a live 3D object. Shapes: blades.json (from video-editor/brand/source), sizes from cup3d.py.
import {
  ACESFilmicToneMapping, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, LatheGeometry,
  Mesh, MeshBasicMaterial, MeshPhysicalMaterial, NoBlending, NormalBlending, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial,
  Shape, SRGBColorSpace, RepeatWrapping, TubeGeometry, CatmullRomCurve3, Vector2, Vector3, WebGLRenderer, BoxGeometry, BackSide, LinearFilter,
} from 'three';
import blades from './blades.json';

const H = 1.12, rad = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;

function studio(renderer) {                       // soft boxes in a warm dark room: what the metal reflects
  const s = new Scene();
  const box = (w, h, d, x, y, z, col, k) => {
    const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(col).multiplyScalar(k), side: DoubleSide }));
    m.position.set(x, y, z), m.lookAt(0, 0, 0), s.add(m);
  };
  s.add(new Mesh(new BoxGeometry(30, 30, 30), new MeshBasicMaterial({ color: new Color('#3b1d10').multiplyScalar(.9), side: BackSide })));
  box(7, 5, .1, -7, 9, 6, '#fff1dc', 5.2);          // big key, top left, near the viewer
  box(3, 11, .1, 11, 2, 3, '#ffb27a', 5);         // warm strip on the right
  box(12, 2, .1, 0, 10, -6, '#ffe2c0', 5);        // back edge light
  box(10, 5, .1, 0, -11, 4, '#7a3a1c', 1.4);      // glow from the table
  box(2.2, 7, .1, -12, 0, -2, '#ffffff', 3);
  box(8, 5, .1, -5, 5, 13, '#ffd2a6', 1.6);       // behind the viewer: keeps the blades alive seen from above
  const g = new PMREMGenerator(renderer), t = g.fromScene(s, .03).texture;
  g.dispose();
  return t;
}

window.makeCup = makeCup;
async function makeCup(canvas, rest) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.debug.checkShaderErrors = false;       // asking for errors makes the browser wait for the graphics chip
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = .92;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, .05, 60);
  await rest();
  scene.environment = studio(renderer);
  await rest();
  cam.position.z = 10;

  const cream = new MeshPhysicalMaterial({ color: '#fbe6c6', roughness: .36, clearcoat: .75, clearcoatRoughness: .12, envMapIntensity: .95 });
  const coffee = new MeshPhysicalMaterial({ color: '#160703', roughness: .3, clearcoat: .5, clearcoatRoughness: .25, envMapIntensity: .32 });
  const hole = new ShaderMaterial({ blending: NoBlending, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}' });

  const place = new Group(), tilt = new Group(), cup = new Group();
  scene.add(place), place.add(tilt), tilt.add(cup);
  cup.position.y = -.62;                           // turns round its middle
  const shade = m => (m.castShadow = m.receiveShadow = true, m);

  // body: outside, rim, inside, floor
  const p = [], bez = (a, b, c, d, n) => { for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; p.push(new Vector2(u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1])); } };
  p.push(new Vector2(.001, 0), new Vector2(.43, 0), new Vector2(.47, .006));
  bez([.50, .03], [.86, .05], [.99, .42], [1, H - .065], 36);
  for (let i = 1; i < 14; i++) p.push(new Vector2(.935 + .065 * Math.cos(Math.PI * i / 14), H - .065 + .065 * Math.sin(Math.PI * i / 14)));
  bez([.87, H - .065], [.87, .46], [.76, .14], [.44, .1], 26);
  p.push(new Vector2(.001, .1));
  const body = new Group();
  body.add(shade(new Mesh(new LatheGeometry(p, 128), cream)));
  const arm = new CatmullRomCurve3([[.93, .90], [1.16, .935], [1.40, .845], [1.475, .64], [1.36, .43], [1.12, .325], [.86, .27]].map(q => new Vector3(q[0], q[1], 0)), false, 'centripetal');
  const tube = new Mesh(new TubeGeometry(arm, 72, .09, 22), cream);
  tube.scale.z = 1.15;
  body.add(shade(tube));
  cup.add(body);

  const disc = new Mesh(new CircleGeometry(.872, 96), coffee);
  disc.rotation.x = -Math.PI / 2;
  disc.receiveShadow = true;
  const layer = new Group();                      // coffee as its own layer: a thin round slab
  layer.add(disc);
  const edge = new Mesh(new CylinderGeometry(.872, .872, .05, 96, 1, true), coffee);
  edge.position.y = -.025;
  layer.add(edge);
  cup.add(layer);

  // copper with the logo's own light: a slanted band of light and dark across all three blades
  const tc = document.createElement('canvas');
  tc.width = tc.height = 512;
  const tx = tc.getContext('2d'), tg = tx.createLinearGradient(130, 40, 420, 480);
  [['#ffb37a', 0], ['#ea7f40', .24], ['#b84c17', .5], ['#e67a3c', .72], ['#973a10', 1]].forEach(([k, a]) => tg.addColorStop(a, k));
  tx.fillStyle = tg, tx.fillRect(0, 0, 512, 512);
  const metal = new CanvasTexture(tc);
  metal.colorSpace = SRGBColorSpace, metal.repeat.set(.56, .56), metal.offset.set(.5, .5), metal.anisotropy = 4;

  const parts = blades.map((q, i) => {
    const ring = q[0], pts = ring.filter((_, j) => j % 2 === 0 || j < 2);
    const g = new ExtrudeGeometry(new Shape(pts.map(v => new Vector2(v[0], v[1]))), { depth: .045, bevelEnabled: true, bevelThickness: .018, bevelSize: .016, bevelOffset: -.014, bevelSegments: 4, curveSegments: 1 });
    g.rotateX(-Math.PI / 2);
    const m = new MeshPhysicalMaterial({ color: '#ffffff', map: metal, metalness: .72, roughness: .36, clearcoat: .16, clearcoatRoughness: .3, envMapIntensity: .95, emissive: '#ff7a33', emissiveIntensity: 0 });
    const mesh = shade(new Mesh(g, m)), n = pts.length;
    const c = pts.reduce((s, v) => [s[0] + v[0] / n, s[1] + v[1] / n], [0, 0]), l = Math.hypot(...c);
    mesh.userData.dir = [c[0] / l, -c[1] / l];
    cup.add(mesh);
    return mesh;
  });

  // what lies in front is drawn first: the graphics chip then skips everything hidden behind it (three times faster seen from above)
  parts.forEach(m => { m.renderOrder = 1; }), disc.renderOrder = edge.renderOrder = 2, body.children.forEach(m => { m.renderOrder = 3; });

  // soft shadow under the cup, for light backgrounds
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const x = cv.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(42,19,10,.62)'), gr.addColorStop(.42, 'rgba(42,19,10,.34)'), gr.addColorStop(1, 'rgba(42,19,10,0)');
  x.fillStyle = gr, x.fillRect(0, 0, 128, 128);
  const blob = new Mesh(new PlaneGeometry(3.5, 3.5), new MeshBasicMaterial({ map: new CanvasTexture(cv), transparent: true, depthWrite: false, toneMapped: false }));
  blob.rotation.x = -Math.PI / 2, blob.position.set(.12, -.05, .1), blob.renderOrder = -1;
  cup.add(blob);

  // steam: clouds from one small picture of noise
  const nc = document.createElement('canvas');
  nc.width = nc.height = 64;
  const nx = nc.getContext('2d'), nd = nx.createImageData(64, 64);
  for (let i = 0; i < 4096; i++) nd.data[i * 4] = nd.data[i * 4 + 1] = nd.data[i * 4 + 2] = Math.random() * 255, nd.data[i * 4 + 3] = 255;
  nx.putImageData(nd, 0, 0);
  const noise = new CanvasTexture(nc);
  noise.wrapS = noise.wrapT = RepeatWrapping, noise.generateMipmaps = false, noise.minFilter = LinearFilter;
  const steam = new Mesh(new PlaneGeometry(1.7, 2.9, 1, 1), new ShaderMaterial({
    transparent: true, depthWrite: false, blending: NormalBlending, uniforms: { t: { value: 0 }, a: { value: 0 }, m: { value: noise } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float t,a;uniform sampler2D m;
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(m,(i+f+.5)/64.).r;}
      float fb(vec2 p){return .55*n(p)+.28*n(p*2.1+3.)+.17*n(p*4.3+7.);}
      void main(){vec2 u=v;float y=u.y;u.x+=(fb(vec2(y*1.6,t*.22))-.5)*.55*y;
        float f=fb(vec2(u.x*4.2,y*1.9-t*.34)+fb(vec2(u.x*2.,y*2.-t*.2)));
        float k=smoothstep(.0,.30,y)*smoothstep(1.,.35,y)*smoothstep(.5,.12,abs(u.x-.5)*(1.35-.45*y));
        gl_FragColor=vec4(1.,.93,.84,smoothstep(.42,.86,f)*k*a);}`,
  }));
  place.add(steam);

  const key = new DirectionalLight('#ffe9cf', 2.1);
  key.position.set(-4, 5.5, 5.5), key.castShadow = true, key.shadow.mapSize.setScalar(innerWidth <= 760 ? 512 : 1024), key.shadow.radius = 5, key.shadow.bias = -.0006, key.shadow.normalBias = .02;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3.4, bottom: -3, near: 1, far: 16 });
  const rim = new DirectionalLight('#ff9a5c', 1.1);
  rim.position.set(5, 2, -3);
  scene.add(key, rim);

  let W = 1, V = 1, hw = 1, hh = 1;
  const v = new Vector3();
  const toScreen = (obj, a, b, c) => (v.set(a, b, c), obj.localToWorld(v), v.project(cam), [(v.x * .5 + .5) * W, (.5 - v.y * .5) * V, v.z]);

  await rest();
  // every material is made ready now, so nothing has to stop and wait in the middle of a scroll
  try { await renderer.compileAsync(scene, cam); disc.material = hole; await renderer.compileAsync(scene, cam); key.castShadow = false; await renderer.compileAsync(scene, cam); disc.material = coffee; key.castShadow = true; } catch (e) { /* compiled at the first picture instead */ }

  return {
    ok: true,
    size(w, h, dpr) {
      W = w, V = h;
      renderer.setPixelRatio(dpr), renderer.setSize(w, h, false);
      cam.aspect = w / h, cam.updateProjectionMatrix();
      hh = Math.tan(cam.fov * rad / 2) * cam.position.z, hw = hh * cam.aspect;
    },
    // s: x y (-1..1 of the half screen) r (radius in half short sides) tilt spin (degrees) open explode drop1..3 lift hole steam shadow roll
    draw(s, time, on) {
      const k = s.r * Math.min(hw, hh);
      // in the dive the cup fills the screen: its fine shadows fade out and are then left off
      key.shadow.intensity = Math.min(1, Math.max(0, (1.1 - s.r) / .35)), key.castShadow = key.shadow.intensity > .01;
      place.scale.setScalar(k);
      place.position.set(s.x * hw, s.y * hh, 0);
      place.rotation.z = s.roll * rad;
      tilt.rotation.x = s.tilt * rad;
      cup.rotation.y = s.spin * rad;
      const ex = s.explode, top = H - .125 + .008;
      body.position.y = -1.2 * ex;
      layer.position.y = H - .235 + (-.62) * ex;
      parts.forEach((m, i) => {
        const [dx, dz] = m.userData.dir, d = s['drop' + (i + 1)], o = s.open, far = 1 - d;
        m.position.set(dx * (o * 1.25 + far * 2.6), top + ex * (.12 + i * .56) + far * far * 1.6 + Math.sin(time * 1.3 + i * 2) * .025 * ex, dz * (o * 1.25 + far * 2.6));
        m.rotation.set(far * dz * 1.4, o * .5 + far * 1.1, -far * dx * 1.4);
        m.visible = d > .01;
        m.material.emissiveIntensity += ((on === i + 2 ? .42 : 0) - m.material.emissiveIntensity) * .1;
        m.material.envMapIntensity += ((on < 0 || on === i + 2 ? .95 : .4) - m.material.envMapIntensity) * .1;
      });
      disc.material = s.hole > .5 ? hole : coffee;
      edge.visible = ex > .01;
      cream.envMapIntensity += ((on < 0 || on === 0 ? .95 : .42) - cream.envMapIntensity) * .1;
      blob.material.opacity = s.shadow, blob.visible = s.shadow > .01;
      steam.material.uniforms.t.value = time, steam.material.uniforms.a.value = s.steam, steam.visible = s.steam > .01;
      steam.position.set(0, .42 + 1.35, -.1);
      renderer.render(scene, cam);
    },
    // outline of the coffee, in screen pixels: the reel is shown inside it
    mouth() {
      const o = [];
      for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, q = toScreen(cup, .868 * Math.cos(a), H - .235, .868 * Math.sin(a)); if (q[2] > 1) return null; o.push(q); }
      return o;
    },
    // where a part is on the screen: 0 body, 1 coffee, 2-4 blades
    spot(i) {
      if (i === 0) return toScreen(body, -.93, .62, .25);
      if (i === 1) return toScreen(layer, -.84, 0, .15);
      const m = parts[i - 2], [a, b] = m.userData.dir;
      return toScreen(m, a * .55, .06, b * .55);
    },
    clear() { renderer.clear(); },
    renderer,
  };
}
