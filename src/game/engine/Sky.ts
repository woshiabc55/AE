// 环带天空：大气渐变穹顶 + 对侧环带弧墙 + 太阳/月亮 + 星空
import * as THREE from "three";

const SKY_RADIUS = 1000;

export class Sky {
  group: THREE.Group;
  dome: THREE.Mesh;
  ringBand: THREE.Mesh;
  sun: THREE.DirectionalLight;
  sunMesh: THREE.Mesh;
  moonMesh: THREE.Mesh;
  stars: THREE.Points;
  ambient: THREE.AmbientLight;
  hemisphere: THREE.HemisphereLight;

  // 时间 0..1（0=午夜，0.25=日出，0.5=正午，0.75=日落）
  private timeOfDay = 0.4;
  // 环带朝向轴：环带宽度沿 X 轴，弧线在 YZ 平面
  // 太阳沿 X 轴方向运动（垂直于环带弧线）

  constructor(scene: THREE.Scene) {
    this.group = new THREE.Group();
    scene.add(this.group);

    // 1. 大气穹顶（自定义着色器渐变）
    const domeGeo = new THREE.SphereGeometry(SKY_RADIUS, 32, 16);
    const domeMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x1a3a6a) },
        horizonColor: { value: new THREE.Color(0x9fc4e8) },
        sunDir: { value: new THREE.Vector3(0, 1, 0) },
        sunColor: { value: new THREE.Color(0xffe8b0) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vWorldPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        uniform vec3 sunDir;
        uniform vec3 sunColor;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 col = mix(horizonColor, topColor, pow(h, 0.8));
          // 太阳辉光
          float sun = max(dot(dir, normalize(sunDir)), 0.0);
          col += sunColor * pow(sun, 64.0) * 0.8;
          col += sunColor * pow(sun, 8.0) * 0.12;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.dome = new THREE.Mesh(domeGeo, domeMat);
    this.dome.frustumCulled = false;
    this.group.add(this.dome);

    // 2. 对侧环带弧墙（跨越天穹的弧形条带）
    this.ringBand = this.buildRingBand();
    this.group.add(this.ringBand);

    // 3. 太阳光（方向光，提供阴影方向）
    this.sun = new THREE.DirectionalLight(0xfff0d0, 1.2);
    this.sun.position.set(50, 200, 0);
    scene.add(this.sun);

    // 4. 环境光与半球光
    this.ambient = new THREE.AmbientLight(0x607080, 0.5);
    scene.add(this.ambient);
    this.hemisphere = new THREE.HemisphereLight(0xa0c4e8, 0x4a3a2a, 0.6);
    scene.add(this.hemisphere);

    // 5. 太阳/月亮贴片
    const sunGeo = new THREE.SphereGeometry(20, 16, 16);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xfff2b0, fog: false });
    this.sunMesh = new THREE.Mesh(sunGeo, sunMat);
    this.sunMesh.frustumCulled = false;
    this.group.add(this.sunMesh);

    const moonMat = new THREE.MeshBasicMaterial({ color: 0xd0d8e8, fog: false });
    this.moonMesh = new THREE.Mesh(sunGeo, moonMat);
    this.moonMesh.frustumCulled = false;
    this.group.add(this.moonMesh);

    // 6. 星空
    this.stars = this.buildStars();
    this.group.add(this.stars);
  }

  // 构建对侧环带弧墙
  private buildRingBand(): THREE.Mesh {
    const R = SKY_RADIUS * 0.95;
    const W = 220; // 环带宽度（视觉占比）
    const segs = 96;
    const widthSegs = 8;

    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= segs; i++) {
      // θ 从 -π/2 到 π/2（地平到地平，过天顶）
      const t = i / segs;
      const theta = -Math.PI / 2 + t * Math.PI;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      for (let j = 0; j <= widthSegs; j++) {
        const w = (j / widthSegs) * 2 - 1; // -1..1
        const x = w * W;
        const y = R * cosT;
        const z = R * sinT;
        positions.push(x, y, z);
        // 法线朝向中心（-position 归一）
        const len = Math.sqrt(x * x + y * y + z * z);
        normals.push(-x / len, -y / len, -z / len);
        uvs.push(t, j / widthSegs);
      }
    }
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < widthSegs; j++) {
        const a = i * (widthSegs + 1) + j;
        const b = a + widthSegs + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);

    const tex = this.makeRingTexture();
    const mat = new THREE.MeshLambertMaterial({
      map: tex,
      side: THREE.DoubleSide,
      fog: false,
      emissive: 0x335577,
      emissiveMap: tex,
      emissiveIntensity: 0.25,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    return mesh;
  }

  // 对侧环带纹理：地形 + 云层 + 247个聚变堆发光点
  private makeRingTexture(): THREE.Texture {
    const w = 1024;
    const h = 128;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;

    // 大气底色
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(60,90,120,0.0)");
    grad.addColorStop(0.5, "rgba(120,150,170,0.35)");
    grad.addColorStop(1, "rgba(60,90,120,0.0)");
    ctx.fillStyle = "#5a7a92";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const rand = (s: number) => {
      const x = Math.sin(s) * 43758.5453;
      return x - Math.floor(x);
    };

    // 地形条带（中部）
    const terrainTop = h * 0.3;
    const terrainBot = h * 0.7;
    for (let x = 0; x < w; x++) {
      // 用多层噪声生成起伏轮廓
      let y = terrainTop;
      const n1 = rand(x * 0.05) * 20;
      const n2 = rand(x * 0.13 + 5) * 10;
      const n3 = rand(x * 0.31 + 9) * 4;
      y += n1 + n2 + n3;
      const y2 = terrainBot + (rand(x * 0.07 + 2) - 0.5) * 16;
      // 上半地形
      ctx.fillStyle = "#3a5a3a";
      ctx.fillRect(x, y, 1, h / 2 - y);
      ctx.fillStyle = "#2a4a2a";
      ctx.fillRect(x, y, 1, 4);
      // 下半地形（镜像）
      ctx.fillStyle = "#3a5a3a";
      ctx.fillRect(x, h / 2, 1, y2 - h / 2);
      ctx.fillStyle = "#2a4a2a";
      ctx.fillRect(x, y2 - 4, 1, 4);
    }

    // 云层
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 60; i++) {
      const cx = rand(i * 3.1) * w;
      const cy = rand(i * 7.7) * h;
      const r = 6 + rand(i * 5.3) * 14;
      ctx.fillStyle = "rgba(230,240,250,0.7)";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 247 个聚变堆发光点（散布在地形带上）
    for (let i = 0; i < 247; i++) {
      const cx = rand(i * 11.3 + 1) * w;
      const cy = terrainTop + rand(i * 13.7) * (terrainBot - terrainTop);
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 5);
      glow.addColorStop(0, "rgba(120,255,240,1)");
      glow.addColorStop(0.4, "rgba(60,220,210,0.8)");
      glow.addColorStop(1, "rgba(40,180,170,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildStars(): THREE.Points {
    const count = 800;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // 随机分布在半球
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.7 + 0.05); // 偏上半球
      const r = SKY_RADIUS * 0.9;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.5,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0,
      fog: false,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    return pts;
  }

  setTimeOfDay(t: number) {
    this.timeOfDay = t;
  }

  // 每帧更新：太阳位置、光照强度、颜色
  update(cameraPos: THREE.Vector3) {
    const t = this.timeOfDay;
    // 太阳角度：t=0.25 日出(东, +X), t=0.5 正午(顶), t=0.75 日落(西, -X), t=0 午夜(底)
    const sunAngle = (t - 0.25) * Math.PI * 2; // 0 at sunrise
    const sunDir = new THREE.Vector3(
      Math.cos(sunAngle),
      Math.sin(sunAngle),
      0
    );
    const sunHeight = Math.max(0, Math.sin(sunAngle));

    // 太阳/月亮位置
    const sunDist = SKY_RADIUS * 0.8;
    this.sunMesh.position.copy(cameraPos).addScaledVector(sunDir, sunDist);
    this.moonMesh.position.copy(cameraPos).addScaledVector(sunDir, -sunDist);

    // 方向光
    this.sun.position.copy(cameraPos).addScaledVector(sunDir, 300);
    this.sun.target.position.copy(cameraPos);
    this.sun.target.updateMatrixWorld();

    // 日夜颜色与强度
    const dayFactor = THREE.MathUtils.clamp(sunHeight * 1.5, 0, 1);
    // 日出/日落暖色
    const horizonness = 1 - Math.abs(Math.sin(sunAngle));
    const warm = Math.pow(horizonness, 3) * (sunHeight > -0.1 ? 1 : 0);

    const sunColor = new THREE.Color(0xfff0d0).lerp(new THREE.Color(0xff8848), warm);
    this.sun.color.copy(sunColor);
    this.sun.intensity = 0.2 + dayFactor * 1.3;

    this.ambient.intensity = 0.25 + dayFactor * 0.4;
    this.hemisphere.intensity = 0.3 + dayFactor * 0.5;

    // 穹顶颜色
    const domeMat = this.dome.material as THREE.ShaderMaterial;
    const topColor = new THREE.Color(0x0a0e1a).lerp(new THREE.Color(0x2a5a9a), dayFactor);
    const horizonColor = new THREE.Color(0x1a2238)
      .lerp(new THREE.Color(0x9fc4e8), dayFactor)
      .lerp(new THREE.Color(0xff9a5a), warm * 0.6);
    (domeMat.uniforms.topColor.value as THREE.Color).copy(topColor);
    (domeMat.uniforms.horizonColor.value as THREE.Color).copy(horizonColor);
    (domeMat.uniforms.sunDir.value as THREE.Vector3).copy(sunDir);
    (domeMat.uniforms.sunColor.value as THREE.Color).copy(sunColor);

    // 星空透明度（夜间显现）
    const starsMat = this.stars.material as THREE.PointsMaterial;
    starsMat.opacity = THREE.MathUtils.clamp(1 - dayFactor * 1.4, 0, 1);

    // 太阳/月亮可见性
    this.sunMesh.visible = sunHeight > -0.05;
    this.moonMesh.visible = sunHeight < 0.05;

    // 整个天空组跟随相机
    this.group.position.copy(cameraPos);
  }

  get dayFactor(): number {
    return THREE.MathUtils.clamp(Math.sin((this.timeOfDay - 0.25) * Math.PI * 2) * 1.5, 0, 1);
  }
}
