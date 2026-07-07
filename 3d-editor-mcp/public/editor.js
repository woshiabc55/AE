// editor.js — Three.js 3D 编辑器核心
// 负责：渲染场景、接收 WebSocket 实时事件、交互选择、属性编辑

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { TransformControls } from "three/addons/controls/TransformControls.js";

// ============ 全局状态 ============
const viewport = document.getElementById("viewport");
let scene, camera, renderer, orbit, transformControls;
let gridHelper, groundMesh;
let ambientLight, sunLight, hemiLight;
const meshes = new Map(); // id -> THREE.Mesh
let selectedId = null;
let envSettings = {
  background: "#0d1117",
  ambient: 0.6,
  sun: 1.2,
};

// 选中的颜色（工具栏）
let currentColor = "#4cc9f0";

// ============ LOD 渲染系统（近显清晰，远显低面）============
const lodSettings = {
  enabled: true,
  near: 40,   // < near  : LOD0 全细节（近显清晰）
  mid: 100,   // < mid   : LOD1 中等（窗户/细节隐藏）
              // >= mid  : LOD2 仅主体（远显低面）
};
const lodStats = { 0: 0, 1: 0, 2: 0 };
let lodDirty = true; // 是否需要重新计算 LOD
const _camPos = new THREE.Vector3();
const _objPos = new THREE.Vector3();

// 判断物体属于哪个 LOD 级别（基于 name 后缀或 group 字段）
function getObjectLODTier(obj) {
  // 名称含 _body / _main  -> 主体（LOD2 也要显示）
  // 名称含 _window / _win / _roof / _detail / _dec / _equip / _antenna / _ac / _light（除地标）-> 细节
  // 其他默认 -> 中等细节
  const n = (obj.name || "").toLowerCase();
  if (/_body|_main|_trunk|_pole|_base|_ground|_plaza|_road|_sidewalk|_curb|_fountain|_bench|_lamp|hydrant_body|stack_|_deck|_pier|_bowl|_field|_nave|_tower|_water|_soil|_box$|_entry|_hole|_sign|_plate|_pole|_water/.test(n)) {
    return 2; // 主体类（远也显示）
  }
  if (/_win|_roof|_door|_detail|_dec|_equip|_antenna|_ac_|_smoke|_lid|_top|_spire|_cross|_line|_manhole|_wheel|_arm|_head|_headlight|_lamp_top|_post|_rail|_strip|_lily|_rock|_crown|_c[0-9]|_bell|_badge|_light_r|_light_b|_glass|_flagpole|_flag|_tower_roof|_canopy|_sign$|_bloom|_stem|_beach/.test(n)) {
    return 0; // 装饰细节（仅 LOD0 显示）
  }
  return 1; // 中等细节（LOD0/1 显示）
}

// 根据摄像机距离决定物体可见性
function updateLOD() {
  if (!lodSettings.enabled) {
    // 全部显示
    for (const [id, mesh] of meshes) {
      const obj = lastSnapshot.objects.find((o) => o.id === id);
      if (obj && obj.visible !== false) mesh.visible = true;
    }
    lodStats[0] = lodStats[1] = lodStats[2] = 0;
    updateLODStats();
    return;
  }
  _camPos.copy(camera.position);
  lodStats[0] = lodStats[1] = lodStats[2] = 0;
  const objMap = new Map(lastSnapshot.objects.map((o) => [o.id, o]));
  for (const [id, mesh] of meshes) {
    const obj = objMap.get(id);
    if (!obj) continue;
    if (obj.visible === false) { mesh.visible = false; continue; }
    // 计算距离（用 mesh 世界位置）
    mesh.getWorldPosition(_objPos);
    const dist = _camPos.distanceTo(_objPos);
    let tier;
    if (dist < lodSettings.near) tier = 0;
    else if (dist < lodSettings.mid) tier = 1;
    else tier = 2;
    // 该物体属于哪一级
    const objTier = getObjectLODTier(obj);
    // 显示规则：tier >= objTier 时可见
    //   LOD0 (近) 显示 objTier 0/1/2 全部
    //   LOD1 (中) 显示 objTier 1/2
    //   LOD2 (远) 显示 objTier 2 仅主体
    mesh.visible = tier >= objTier;
    lodStats[tier]++;
  }
  updateLODStats();
}

function updateLODStats() {
  const el0 = document.getElementById("lodStat0");
  const el1 = document.getElementById("lodStat1");
  const el2 = document.getElementById("lodStat2");
  if (el0) el0.textContent = `LOD0 近: ${lodStats[0]}`;
  if (el1) el1.textContent = `LOD1 中: ${lodStats[1]}`;
  if (el2) el2.textContent = `LOD2 远: ${lodStats[2]}`;
  // 高亮当前摄像机所在级别
  const camDist = camera ? camera.position.length() : 0;
  let activeTier;
  if (camDist < lodSettings.near) activeTier = 0;
  else if (camDist < lodSettings.mid) activeTier = 1;
  else activeTier = 2;
  [el0, el1, el2].forEach((el, i) => {
    if (!el) return;
    el.classList.toggle("active", i === activeTier);
  });
}

// ============ 可拉伸 UI（拖拽分隔条）============
function setupResizers() {
  const workspace = document.getElementById("workspace");
  const resizerLeft = document.getElementById("resizerLeft");
  const resizerRight = document.getElementById("resizerRight");
  let dragging = null;
  let startX = 0;
  let startW = 0;

  function applyWidths(leftW, rightW) {
    workspace.style.setProperty("--w-left", `${leftW}px`);
    workspace.style.setProperty("--w-right", `${rightW}px`);
  }

  function onMove(e) {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (dragging === "left") {
      const newW = Math.max(140, Math.min(420, startW + dx));
      applyWidths(newW, parseInt(getComputedStyle(workspace).getPropertyValue("--w-right")) || 340);
    } else if (dragging === "right") {
      const newW = Math.max(240, Math.min(560, startW - dx));
      applyWidths(parseInt(getComputedStyle(workspace).getPropertyValue("--w-left")) || 200, newW);
    }
    // 拖动时持续更新视口尺寸
    if (camera && renderer) {
      const w = viewport.clientWidth;
      const h = viewport.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
  }

  function onUp() {
    if (dragging) {
      document.querySelectorAll(".resizer").forEach((r) => r.classList.remove("dragging"));
      dragging = null;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      lodDirty = true;
    }
  }

  function bind(el, side) {
    el.addEventListener("mousedown", (e) => {
      e.preventDefault();
      dragging = side;
      startX = e.clientX;
      startW = side === "left"
        ? document.getElementById("toolbar").offsetWidth
        : document.getElementById("chatpanel").offsetWidth;
      el.classList.add("dragging");
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    });
  }
  bind(resizerLeft, "left");
  bind(resizerRight, "right");
  document.addEventListener("mousemove", onMove);
  document.addEventListener("mouseup", onUp);
}

// ============ 初始化 ============
function init() {
  // 场景
  scene = new THREE.Scene();
  scene.background = new THREE.Color(envSettings.background);
  scene.fog = new THREE.Fog(envSettings.background, 60, 250);

  // 相机
  const w = viewport.clientWidth;
  const h = viewport.clientHeight;
  camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 1000);
  camera.position.set(40, 35, 50);
  camera.lookAt(0, 0.5, 0);

  // 渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  viewport.appendChild(renderer.domElement);

  // 光照
  hemiLight = new THREE.HemisphereLight(0x88aaff, 0x1a1a2a, 0.4);
  scene.add(hemiLight);

  ambientLight = new THREE.AmbientLight(0xffffff, envSettings.ambient);
  scene.add(ambientLight);

  sunLight = new THREE.DirectionalLight(0xffffff, envSettings.sun);
  sunLight.position.set(40, 80, 30);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(4096, 4096);
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 250;
  sunLight.shadow.camera.left = -100;
  sunLight.shadow.camera.right = 100;
  sunLight.shadow.camera.top = 100;
  sunLight.shadow.camera.bottom = -100;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // 副光（填充）
  const fillLight = new THREE.DirectionalLight(0x4cc9f0, 0.3);
  fillLight.position.set(-6, 4, -4);
  scene.add(fillLight);

  // 地面
  const groundGeo = new THREE.PlaneGeometry(400, 400);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x0f1620,
    roughness: 0.95,
    metalness: 0.1,
  });
  groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.001;
  groundMesh.receiveShadow = true;
  groundMesh.userData.isGround = true;
  scene.add(groundMesh);

  // 网格辅助
  gridHelper = new THREE.GridHelper(160, 32, 0x00e5d4, 0x1f2b39);
  gridHelper.material.opacity = 0.35;
  gridHelper.material.transparent = true;
  gridHelper.position.y = 0.001;
  scene.add(gridHelper);

  // 坐标轴
  const axesHelper = new THREE.AxesHelper(4);
  axesHelper.position.y = 0.01;
  scene.add(axesHelper);

  // 控制器
  orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enableDamping = true;
  orbit.dampingFactor = 0.08;
  orbit.minDistance = 2;
  orbit.maxDistance = 300;
  orbit.maxPolarAngle = Math.PI * 0.495;
  orbit.target.set(0, 0.5, 0);

  // 变换控制器
  transformControls = new TransformControls(camera, renderer.domElement);
  transformControls.addEventListener("dragging-changed", (e) => {
    orbit.enabled = !e.value;
  });
  transformControls.addEventListener("objectChange", () => {
    if (selectedId) syncTransformFromMesh(selectedId);
  });
  scene.add(transformControls);

  // 拾取
  setupPicking();

  // 可拉伸 UI（拖拽分隔条）
  setupResizers();

  // 窗口大小
  window.addEventListener("resize", onResize);

  // 启动渲染循环
  animate();
}

// ============ 几何体创建 ============
function makeGeometry(type, size) {
  switch (type) {
    case "box":
      return new THREE.BoxGeometry(
        Math.max(0.01, size[0]),
        Math.max(0.01, size[1]),
        Math.max(0.01, size[2])
      );
    case "sphere":
      return new THREE.SphereGeometry(Math.max(0.01, size), 32, 24);
    case "cylinder":
      return new THREE.CylinderGeometry(
        Math.max(0.01, size[0]),
        Math.max(0.01, size[1]),
        Math.max(0.01, size[2]),
        32
      );
    case "cone":
      return new THREE.ConeGeometry(
        Math.max(0.01, size[0]),
        Math.max(0.01, size[1]),
        32
      );
    case "torus":
      return new THREE.TorusGeometry(
        Math.max(0.01, size[0]),
        Math.max(0.01, size[1]),
        16,
        64
      );
    case "plane":
      return new THREE.PlaneGeometry(
        Math.max(0.01, size[0]),
        Math.max(0.01, size[1])
      );
    case "dodecahedron":
      return new THREE.DodecahedronGeometry(Math.max(0.01, size), 0);
    case "icosahedron":
      return new THREE.IcosahedronGeometry(Math.max(0.01, size), 0);
    case "octahedron":
      return new THREE.OctahedronGeometry(Math.max(0.01, size), 0);
    case "tetrahedron":
      return new THREE.TetrahedronGeometry(Math.max(0.01, size), 0);
    case "torusknot":
      return new THREE.TorusKnotGeometry(
        Math.max(0.01, size[0]),
        Math.max(0.01, size[1]),
        100,
        16
      );
    default:
      return new THREE.BoxGeometry(1, 1, 1);
  }
}

function makeMaterial(obj) {
  const color = new THREE.Color(obj.color);
  if (obj.material === "wireframe") {
    return new THREE.MeshBasicMaterial({ color, wireframe: true });
  }
  if (obj.material === "basic") {
    return new THREE.MeshBasicMaterial({ color });
  }
  return new THREE.MeshStandardMaterial({
    color,
    metalness: obj.metalness ?? 0.2,
    roughness: obj.roughness ?? 0.5,
  });
}

function createMeshFor(obj) {
  const geo = makeGeometry(obj.type, obj.size);
  const mat = makeMaterial(obj);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.id = obj.id;
  mesh.userData.name = obj.name;
  applyTransform(mesh, obj);
  mesh.visible = obj.visible !== false;
  scene.add(mesh);
  meshes.set(obj.id, mesh);
  return mesh;
}

function applyTransform(mesh, obj) {
  mesh.position.set(obj.position[0], obj.position[1], obj.position[2]);
  mesh.rotation.set(obj.rotation[0], obj.rotation[1], obj.rotation[2]);
  mesh.scale.set(obj.scale[0], obj.scale[1], obj.scale[2]);
}

// ============ 场景事件处理 ============
function handleSceneEvent(event) {
  switch (event.action) {
    case "create": {
      if (!meshes.has(event.object.id)) {
        createMeshFor(event.object);
        flashMesh(event.object.id);
      }
      break;
    }
    case "update": {
      const mesh = meshes.get(event.id);
      if (mesh && event.after) {
        applyTransform(mesh, event.after);
        if (event.after.color) {
          mesh.material.color.set(event.after.color);
          mesh.material.needsUpdate = true;
        }
        if (event.after.visible !== undefined) {
          mesh.visible = event.after.visible;
        }
        flashMesh(event.id);
        if (selectedId === event.id) updateInspector();
      }
      break;
    }
    case "delete": {
      const mesh = meshes.get(event.id);
      if (mesh) {
        scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
        meshes.delete(event.id);
      }
      if (selectedId === event.id) {
        deselect();
      }
      break;
    }
    case "clear": {
      for (const mesh of meshes.values()) {
        scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      meshes.clear();
      deselect();
      break;
    }
    case "refresh": {
      // 重建整个场景
      rebuildFromSnapshot(event.snapshot);
      break;
    }
    case "environment": {
      applyEnvironment(event);
      break;
    }
  }
  refreshOutline();
  updateObjCount();
  // 场景变更后重新计算 LOD
  lodDirty = true;
}

function rebuildFromSnapshot(snapshot) {
  // 移除已不存在的
  const validIds = new Set(snapshot.objects.map((o) => o.id));
  for (const [id, mesh] of meshes) {
    if (!validIds.has(id)) {
      scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
      meshes.delete(id);
    }
  }
  // 新增 / 更新
  for (const obj of snapshot.objects) {
    let mesh = meshes.get(obj.id);
    if (!mesh) {
      mesh = createMeshFor(obj);
    } else {
      applyTransform(mesh, obj);
      mesh.material.color.set(obj.color);
      mesh.visible = obj.visible !== false;
    }
  }
  if (selectedId && !validIds.has(selectedId)) deselect();
}

function applyEnvironment(env) {
  if (env.background) {
    envSettings.background = env.background;
    scene.background = new THREE.Color(env.background);
    scene.fog.color = new THREE.Color(env.background);
    document.getElementById("bgColor").value = env.background;
  }
  if (env.ambient !== undefined && env.ambient !== null) {
    envSettings.ambient = env.ambient;
    ambientLight.intensity = env.ambient;
    document.getElementById("ambSlider").value = env.ambient;
    document.getElementById("ambVal").textContent = env.ambient.toFixed(2);
  }
  if (env.sun !== undefined && env.sun !== null) {
    envSettings.sun = env.sun;
    sunLight.intensity = env.sun;
    document.getElementById("sunSlider").value = env.sun;
    document.getElementById("sunVal").textContent = env.sun.toFixed(2);
  }
  if (env.ground === "none") {
    groundMesh.visible = false;
    gridHelper.visible = false;
  } else if (env.ground) {
    groundMesh.material.color.set(env.ground);
    groundMesh.visible = true;
  }
}

// 高亮闪烁
function flashMesh(id) {
  const mesh = meshes.get(id);
  if (!mesh) return;
  const mat = mesh.material;
  if (!mat.emissive) return;
  const origEmissive = mat.emissive.getHex();
  mat.emissive.setHex(0x00e5d4);
  let t = 0;
  const flash = () => {
    t += 0.05;
    mat.emissiveIntensity = Math.max(0, 0.6 - t);
    if (t < 0.6) {
      requestAnimationFrame(flash);
    } else {
      mat.emissive.setHex(origEmissive);
      mat.emissiveIntensity = 0;
    }
  };
  flash();
}

// ============ 选择 / 拾取 ============
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = null;

function setupPicking() {
  renderer.domElement.addEventListener("pointerdown", (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!pointerDownPos) return;
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    pointerDownPos = null;
    // 拖动则不算点击
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) return;
    if (transformControls.dragging) return;

    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const targets = Array.from(meshes.values()).filter((m) => m.visible);
    const hits = raycaster.intersectObjects(targets, false);
    if (hits.length > 0) {
      const id = hits[0].object.userData.id;
      selectObject(id);
    } else {
      // 点击地面则取消选择
      const groundHit = raycaster.intersectObject(groundMesh, false);
      if (groundHit.length > 0) deselect();
    }
  });

  // 悬停坐标提示
  renderer.domElement.addEventListener("pointermove", (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const targets = Array.from(meshes.values()).filter((m) => m.visible);
    targets.push(groundMesh);
    const hits = raycaster.intersectObjects(targets, false);
    if (hits.length > 0) {
      const p = hits[0].point;
      document.getElementById("hudCoord").textContent =
        `x: ${p.x.toFixed(1).padStart(5)}  y: ${p.y.toFixed(1).padStart(5)}  z: ${p.z.toFixed(1).padStart(5)}`;
    }
  });
}

function selectObject(id) {
  selectedId = id;
  const mesh = meshes.get(id);
  if (mesh) {
    transformControls.attach(mesh);
    showInspector(id);
  }
  refreshOutline();
}

function deselect() {
  selectedId = null;
  transformControls.detach();
  hideInspector();
  refreshOutline();
}

// 当通过 TransformControls 拖拽后，把变更同步回服务端
function syncTransformFromMesh(id) {
  const mesh = meshes.get(id);
  if (!mesh) return;
  sendOp({
    op: "transform",
    target: id,
    position: [mesh.position.x, mesh.position.y, mesh.position.z],
    rotation: [mesh.rotation.x, mesh.rotation.y, mesh.rotation.z],
    scale: [mesh.scale.x, mesh.scale.y, mesh.scale.z],
  });
}

// ============ 属性面板 ============
function showInspector(id) {
  const obj = getObjectData(id);
  if (!obj) return;
  const insp = document.getElementById("inspector");
  const body = document.getElementById("inspBody");
  insp.hidden = false;

  body.innerHTML = `
    <div class="insp-row">
      <label>名称</label>
      <input type="text" id="iName" value="${obj.name}" />
    </div>
    <div class="insp-row">
      <label>颜色</label>
      <input type="color" id="iColor" value="${toHexColor(obj.color)}" />
    </div>
    <div class="insp-row">
      <label>位置 X / Y / Z</label>
      <div class="insp-vec">
        <input type="number" step="0.1" id="iPx" value="${obj.position[0].toFixed(2)}" />
        <input type="number" step="0.1" id="iPy" value="${obj.position[1].toFixed(2)}" />
        <input type="number" step="0.1" id="iPz" value="${obj.position[2].toFixed(2)}" />
      </div>
    </div>
    <div class="insp-row">
      <label>缩放 X / Y / Z</label>
      <div class="insp-vec">
        <input type="number" step="0.1" id="iSx" value="${obj.scale[0].toFixed(2)}" />
        <input type="number" step="0.1" id="iSy" value="${obj.scale[1].toFixed(2)}" />
        <input type="number" step="0.1" id="iSz" value="${obj.scale[2].toFixed(2)}" />
      </div>
    </div>
  `;

  document.getElementById("iName").addEventListener("change", (e) => {
    sendOp({ op: "rename", target: id, name: e.target.value });
  });
  document.getElementById("iColor").addEventListener("input", (e) => {
    sendOp({ op: "color", target: id, color: e.target.value });
  });
  ["iPx", "iPy", "iPz"].forEach((elId, i) => {
    document.getElementById(elId).addEventListener("change", () => {
      const p = [
        parseFloat(document.getElementById("iPx").value),
        parseFloat(document.getElementById("iPy").value),
        parseFloat(document.getElementById("iPz").value),
      ];
      sendOp({ op: "set_position", target: id, position: p });
    });
  });
  ["iSx", "iSy", "iSz"].forEach((elId, i) => {
    document.getElementById(elId).addEventListener("change", () => {
      const s = [
        parseFloat(document.getElementById("iSx").value),
        parseFloat(document.getElementById("iSy").value),
        parseFloat(document.getElementById("iSz").value),
      ];
      sendOp({ op: "set_scale", target: id, scale: s });
    });
  });
}

function updateInspector() {
  if (selectedId) showInspector(selectedId);
}
function hideInspector() {
  document.getElementById("inspector").hidden = true;
}

// 缓存最近快照（用于属性面板查数据）
let lastSnapshot = { objects: [] };
function getObjectData(id) {
  return lastSnapshot.objects.find((o) => o.id === id) || meshes.has(id)
    ? {
        name: meshes.get(id).userData.name,
        color: "#" + meshes.get(id).material.color.getHexString(),
        position: [
          meshes.get(id).position.x,
          meshes.get(id).position.y,
          meshes.get(id).position.z,
        ],
        scale: [
          meshes.get(id).scale.x,
          meshes.get(id).scale.y,
          meshes.get(id).scale.z,
        ],
      }
    : null;
}

function toHexColor(c) {
  if (!c) return "#ffffff";
  if (c.startsWith("#")) {
    if (c.length === 4) {
      return "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
    }
    return c.slice(0, 7);
  }
  return "#ffffff";
}

// ============ 大纲列表 ============
function refreshOutline() {
  const list = document.getElementById("outlineList");
  const countEl = document.getElementById("outlineCount");
  const objs = lastSnapshot.objects;
  countEl.textContent = `${objs.length} 个物体`;

  if (objs.length === 0) {
    list.innerHTML = '<div class="outline-empty">场景为空，从左侧工具栏或对话开始建模</div>';
    return;
  }

  list.innerHTML = objs
    .map(
      (o) => `
    <div class="outline-card ${o.id === selectedId ? "selected" : ""}" data-id="${o.id}">
      <div class="outline-card-head">
        <span class="outline-color-dot" style="background:${o.color};color:${o.color}"></span>
        <span class="outline-card-name">${o.name}</span>
      </div>
      <div class="outline-card-type">${o.type}</div>
      <div class="outline-card-pos">${o.position[0].toFixed(1)}, ${o.position[1].toFixed(1)}, ${o.position[2].toFixed(1)}</div>
    </div>
  `
    )
    .join("");

  list.querySelectorAll(".outline-card").forEach((card) => {
    card.addEventListener("click", () => selectObject(card.dataset.id));
  });
}

function updateObjCount() {
  document.getElementById("objCount").textContent = lastSnapshot.objects.length;
}

// ============ 渲染循环 ============
let lastTime = performance.now();
let frames = 0;
let fps = 60;
let lastCamPos = new THREE.Vector3();
let lodAccum = 0;

function animate() {
  requestAnimationFrame(animate);
  orbit.update();

  // LOD 渲染更新：摄像机移动距离超过阈值才重新计算（节省性能）
  if (lodSettings.enabled) {
    if (lodDirty || lastCamPos.distanceToSquared(camera.position) > 4) {
      // 距离>2m 才更新，或被显式标记 dirty
      updateLOD();
      lastCamPos.copy(camera.position);
      lodDirty = false;
    }
  }

  renderer.render(scene, camera);

  // FPS
  frames++;
  const now = performance.now();
  if (now - lastTime >= 1000) {
    fps = Math.round((frames * 1000) / (now - lastTime));
    document.getElementById("fpsCount").textContent = fps;
    frames = 0;
    lastTime = now;
  }
}

function onResize() {
  const w = viewport.clientWidth;
  const h = viewport.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  lodDirty = true;
}

// ============ WebSocket 连接 ============
let ws = null;
let wsRetry = 0;

function connectWS() {
  const proto = location.protocol === "https:" ? "wss:" : "ws:";
  ws = new WebSocket(`${proto}//${location.host}/ws`);

  ws.onopen = () => {
    wsRetry = 0;
    setConnStatus(true);
    ws.send(JSON.stringify({ type: "get_snapshot" }));
  };

  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.type === "snapshot") {
      lastSnapshot = msg.data;
      rebuildFromSnapshot(msg.data);
      refreshOutline();
      updateObjCount();
    } else if (msg.type === "scene_event") {
      handleSceneEvent(msg.event);
      // 同步更新本地快照缓存
      refreshSnapshotCache();
    } else if (msg.type === "command_result") {
      // 由 chat.js 处理
      window.dispatchEvent(
        new CustomEvent("command_result", { detail: msg })
      );
    }
  };

  ws.onclose = () => {
    setConnStatus(false);
    wsRetry++;
    setTimeout(connectWS, Math.min(1000 * wsRetry, 5000));
  };

  ws.onerror = () => ws.close();
}

function setConnStatus(online) {
  const el = document.getElementById("connStatus");
  if (online) {
    el.classList.add("online");
    el.querySelector(".label").textContent = "已连接";
  } else {
    el.classList.remove("online");
    el.querySelector(".label").textContent = "已断开";
  }
}

async function refreshSnapshotCache() {
  try {
    const res = await fetch("/api/scene");
    lastSnapshot = await res.json();
    refreshOutline();
  } catch {}
}

function sendOp(msg) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify({ type: "op", ...msg }));
  }
}

// 发送自然语言命令
function sendCommand(command) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify({ type: "command", command }));
    return true;
  }
  return false;
}

// ============ UI 事件绑定 ============
function bindUI() {
  // 形状按钮
  document.querySelectorAll(".shape-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const type = btn.dataset.type;
      sendOp({
        op: "create",
        params: { type, color: currentColor, position: [0, 0.5, 0] },
      });
      toast(`已添加 ${type}`);
    });
  });

  // 颜色选择
  document.querySelectorAll(".color-swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      document.querySelectorAll(".color-swatch").forEach((s) => s.classList.remove("active"));
      sw.classList.add("active");
      currentColor = sw.dataset.color;
      // 若有选中物体，同时改色
      if (selectedId) {
        sendOp({ op: "color", target: selectedId, color: currentColor });
      }
    });
  });
  document.getElementById("customColor").addEventListener("input", (e) => {
    currentColor = e.target.value;
    document.querySelectorAll(".color-swatch").forEach((s) => s.classList.remove("active"));
    if (selectedId) {
      sendOp({ op: "color", target: selectedId, color: currentColor });
    }
  });

  // 顶部按钮
  document.getElementById("resetCamBtn").addEventListener("click", () => {
    camera.position.set(40, 35, 50);
    orbit.target.set(0, 0.5, 0);
    orbit.update();
    lodDirty = true;
  });
  document.getElementById("gridToggleBtn").addEventListener("click", () => {
    gridHelper.visible = !gridHelper.visible;
    groundMesh.visible = gridHelper.visible;
  });
  document.getElementById("undoBtn").addEventListener("click", () => {
    sendOp({ op: "undo" });
  });
  document.getElementById("clearBtn").addEventListener("click", () => {
    if (confirm("确定要清空整个场景吗？")) sendOp({ op: "clear" });
  });

  // LOD 控制绑定（近显清晰，远显低面）
  const lodEnable = document.getElementById("lodEnable");
  const lodNear = document.getElementById("lodNear");
  const lodMid = document.getElementById("lodMid");
  const lodNearVal = document.getElementById("lodNearVal");
  const lodMidVal = document.getElementById("lodMidVal");
  if (lodEnable) {
    lodEnable.addEventListener("change", (e) => {
      lodSettings.enabled = e.target.checked;
      lodDirty = true;
      toast(lodSettings.enabled ? "LOD 已启用（近显清晰，远显低面）" : "LOD 已禁用（全部显示）");
    });
  }
  if (lodNear) {
    lodNear.addEventListener("input", (e) => {
      lodSettings.near = parseFloat(e.target.value);
      lodNearVal.textContent = lodSettings.near;
      // 确保 near < mid
      if (lodSettings.near >= lodSettings.mid) {
        lodSettings.mid = lodSettings.near + 10;
        lodMid.value = lodSettings.mid;
        lodMidVal.textContent = lodSettings.mid;
      }
      lodDirty = true;
    });
  }
  if (lodMid) {
    lodMid.addEventListener("input", (e) => {
      lodSettings.mid = parseFloat(e.target.value);
      lodMidVal.textContent = lodSettings.mid;
      if (lodSettings.mid <= lodSettings.near) {
        lodSettings.near = Math.max(10, lodSettings.mid - 10);
        lodNear.value = lodSettings.near;
        lodNearVal.textContent = lodSettings.near;
      }
      lodDirty = true;
    });
  }

  // 操作按钮
  document.getElementById("dupBtn").addEventListener("click", () => {
    if (selectedId) sendOp({ op: "duplicate", target: selectedId, offset: [1.5, 0, 0] });
    else toast("请先选中一个物体");
  });
  document.getElementById("delBtn").addEventListener("click", () => {
    if (selectedId) sendOp({ op: "delete", target: selectedId });
    else toast("请先选中一个物体");
  });
  document.getElementById("gridCreateBtn").addEventListener("click", () => {
    sendOp({
      op: "create_grid",
      params: { type: "box", rows: 4, cols: 4, spacing: 1.5 },
    });
    toast("已创建 4×4 网格");
  });

  // 属性面板关闭
  document.getElementById("inspClose").addEventListener("click", deselect);

  // 环境控制
  document.getElementById("bgColor").addEventListener("input", (e) => {
    applyEnvironment({ background: e.target.value });
    sendOp({ op: "environment", background: e.target.value });
  });
  document.getElementById("ambSlider").addEventListener("input", (e) => {
    const v = parseFloat(e.target.value);
    document.getElementById("ambVal").textContent = v.toFixed(2);
    ambientLight.intensity = v;
  });
  document.getElementById("ambSlider").addEventListener("change", (e) => {
    sendOp({ op: "environment", ambient: parseFloat(e.target.value) });
  });
  document.getElementById("sunSlider").addEventListener("input", (e) => {
    const v = parseFloat(e.target.value);
    document.getElementById("sunVal").textContent = v.toFixed(2);
    sunLight.intensity = v;
  });
  document.getElementById("sunSlider").addEventListener("change", (e) => {
    sendOp({ op: "environment", sun: parseFloat(e.target.value) });
  });

  // 键盘删除
  window.addEventListener("keydown", (e) => {
    if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      sendOp({ op: "delete", target: selectedId });
    }
    if (e.key === "Escape") deselect();
  });
}

// ============ Toast ============
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
}

// ============ 启动 ============
try {
  init();
} catch (e) {
  // WebGL 不可用（如无 GPU 的沙箱环境）：显示降级提示，对话/工具仍可用
  console.warn("WebGL 初始化失败，启用降级模式:", e.message);
  viewport.innerHTML =
    '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#8b9bb0;font-family:JetBrains Mono,monospace;text-align:center;padding:20px;">' +
    '<div style="font-size:13px;color:#00e5d4;">▎ 3D 视口需要 WebGL</div>' +
    '<div style="font-size:12px;max-width:340px;line-height:1.6;">当前环境不支持 WebGL 渲染，但<b style="color:#e6edf3">对话建模</b>与<b style="color:#e6edf3">场景管理</b>仍可正常使用。<br/>在支持 WebGL 的浏览器中打开即可看到完整 3D 视图。</div>' +
    "</div>";
}

bindUI();
connectWS();

// 暴露给 chat.js
window.FORGE = { sendCommand, toast, selectObject };

console.log("%c FORGE 3D Editor ", "background:#00e5d4;color:#001a18;font-weight:bold;padding:4px 8px;border-radius:4px;");
