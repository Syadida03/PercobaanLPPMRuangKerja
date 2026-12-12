import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ==========================================
// SCENE, KAMERA, RENDERER
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe2e8f0);

// Ruang berukuran 7.00 (sumbu X: -3.5 s/d +3.5) x 4.00 (sumbu Z: -2.0 s/d +2.0)
const ROOM_W = 7.0;
const ROOM_D = 4.0;
const WALL_H = 2.6;

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(0, 3.2, 5.8);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 0.9, 0);
controls.update();

// ==========================================
// PENCAHAYAAN & SHADING
// ==========================================
const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(0xfffbeb, 1.3);
mainLight.position.set(2.0, 5.0, 3.0);
mainLight.castShadow = true;
mainLight.shadow.mapSize.width = 1024;
mainLight.shadow.mapSize.height = 1024;
scene.add(mainLight);

// Lampu gantung di atas tengah meja U
const pendantBulbLight = new THREE.PointLight(0xffedd5, 0.8, 7);
pendantBulbLight.position.set(0.3, 2.05, 0);
scene.add(pendantBulbLight);

// ==========================================
// LANTAI KAYU, DINDING, JENDELA & AC
// ==========================================
// Tekstur lantai kayu procedural agar tidak bergantung file eksternal tambahan
function createWoodFloorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#d6c3a5";
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 32;
  const colors = ["#d2be9f", "#dcc9ab", "#cbb696", "#d7c4a6"];
  for (let y = 0; y < 512; y += plankH) {
    ctx.fillStyle = colors[(y / plankH) % colors.length];
    ctx.fillRect(0, y, 512, plankH - 2);
    ctx.fillStyle = "#b59d7c";
    ctx.fillRect(0, y + plankH - 2, 512, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(ROOM_W, ROOM_D),
  new THREE.MeshStandardMaterial({
    map: createWoodFloorTexture(),
    roughness: 0.7,
    metalness: 0.05,
  }),
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// Warna dinding hangat keemasan/tan sesuai gambar
const wallMat = new THREE.MeshStandardMaterial({
  color: 0xc2a366,
  roughness: 0.85,
  side: THREE.DoubleSide,
});

// Dinding belakang (z = -2.0, panjang 7.0)
const backWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, WALL_H), wallMat);
backWall.position.set(0, WALL_H / 2, -ROOM_D / 2);
backWall.receiveShadow = true;
scene.add(backWall);

// Dinding kiri (x = -3.5, panjang 4.0)
const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_D, WALL_H), wallMat);
leftWall.rotation.y = Math.PI / 2;
leftWall.position.set(-ROOM_W / 2, WALL_H / 2, 0);
leftWall.receiveShadow = true;
scene.add(leftWall);

// Dinding kanan (x = +3.5, panjang 4.0)
const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_D, WALL_H), wallMat);
rightWall.rotation.y = -Math.PI / 2;
rightWall.position.set(ROOM_W / 2, WALL_H / 2, 0);
rightWall.receiveShadow = true;
scene.add(rightWall);

// Dinding depan rendah (z = +2.0) agar tampak depan & kamera luar tetap terbuka
const frontLowWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, 0.35), wallMat);
frontLowWall.position.set(0, 0.175, ROOM_D / 2);
frontLowWall.receiveShadow = true;
scene.add(frontLowWall);

// Jendela di dinding belakang & dinding kiri
const windowGlassMat = new THREE.MeshStandardMaterial({
  color: 0xe2e8f0,
  roughness: 0.2,
  metalness: 0.1,
});
const frameDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });

// Jendela di dinding belakang (kanan)
const winBack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 0.06), windowGlassMat);
winBack.position.set(1.2, 1.55, -ROOM_D / 2 + 0.03);
scene.add(winBack);

// Jendela di dinding kiri
const winLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 1.2), frameDarkMat);
winLeft.position.set(-ROOM_W / 2 + 0.03, 1.45, 0.8);
const winLeftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.86, 1.06), windowGlassMat);
winLeftGlass.position.set(-ROOM_W / 2 + 0.035, 1.45, 0.8);
scene.add(winLeft, winLeftGlass);

// Unit AC di dinding belakang
const acBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 0.22), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 }));
acBody.position.set(-0.3, 2.22, -ROOM_D / 2 + 0.12);
scene.add(acBody);

// ==========================================
// TEKSTUR FOTO ANGGOTA KELOMPOK (3 BINGKAI DI DINDING KANAN)
// ==========================================
const textureLoader = new THREE.TextureLoader();
const groupPhotoTex = textureLoader.load("./textures/foto-kelompok.jpg");
groupPhotoTex.colorSpace = THREE.SRGBColorSpace;

const framePositionsZ = [-1.1, 0.0, 1.1];
framePositionsZ.forEach((zPos, idx) => {
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.72, 0.56), new THREE.MeshStandardMaterial({ color: idx === 1 ? 0x111827 : 0xe2e8f0, roughness: 0.5 }));
  frame.position.set(ROOM_W / 2 - 0.02, 1.62, zPos);
  scene.add(frame);

  // Bingkai tengah memakai tekstur foto anggota kelompok; lainnya bisa diganti foto lain
  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.62),
    new THREE.MeshStandardMaterial({
      map: idx === 1 ? groupPhotoTex : null,
      color: idx === 1 ? 0xffffff : idx === 0 ? 0x94a3b8 : 0xbae6fd,
      roughness: 0.6,
    }),
  );
  art.rotation.y = -Math.PI / 2;
  art.position.set(ROOM_W / 2 - 0.042, 1.62, zPos);
  scene.add(art);
});

// ==========================================
// OBJEK-OBJEK 3D SESUAI DENAH (BISA DITRANSFORMASI)
// ==========================================
const objects = {};

// Meja Rapat / Kerja Berbentuk U
const mejaU = new THREE.Group();
const topMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.6 });
const panelKayuMat = new THREE.MeshStandardMaterial({ color: 0xb8976a, roughness: 0.75 });

function buatBagianMeja(w, d, x, z) {
  const seg = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), topMat);
  top.position.y = 0.75;
  top.castShadow = true;
  top.receiveShadow = true;

  const panel = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.72, d - 0.04), panelKayuMat);
  panel.position.y = 0.36;
  panel.castShadow = true;
  panel.receiveShadow = true;

  seg.add(top, panel);
  seg.position.set(x, 0, z);
  return seg;
}

// Lengan atas (belakang, z = -0.85), lengan bawah (depan, z = +0.85), penghubung kiri (x = -1.35)
mejaU.add(buatBagianMeja(2.7, 0.62, 0.25, -0.85));
mejaU.add(buatBagianMeja(2.7, 0.62, 0.25, 0.85));
mejaU.add(buatBagianMeja(0.62, 2.32, -1.35, 0.0));
mejaU.position.set(0.1, 0, 0);
scene.add(mejaU);
objects.mejaU = mejaU;

// Deretan Kursi di Sisi Atas & Bawah Meja U
const kursiGroup = new THREE.Group();
const seatMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.75 });
const legMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.6 });

function buatKursi(x, z, rotY) {
  const c = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.44), seatMat);
  seat.position.y = 0.45;
  seat.castShadow = true;

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.06), seatMat);
  back.position.set(0, 0.68, 0.19);
  back.castShadow = true;

  const kakiCoords = [
    [-0.19, 0.22, -0.18],
    [0.19, 0.22, -0.18],
    [-0.19, 0.22, 0.18],
    [0.19, 0.22, 0.18],
  ];
  kakiCoords.forEach(([kx, ky, kz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.44, 0.045), legMat);
    leg.position.set(kx, ky, kz);
    leg.castShadow = true;
    c.add(leg);
  });

  c.add(seat, back);
  c.position.set(x, 0, z);
  c.rotation.y = rotY;
  return c;
}

const xKursi = [-0.65, -0.1, 0.45, 1.0, 1.55];
xKursi.forEach((xk) => {
  kursiGroup.add(buatKursi(xk, -1.35, Math.PI)); // Baris atas menghadap ke bawah
  kursiGroup.add(buatKursi(xk, 1.35, 0)); // Baris bawah menghadap ke atas
});
scene.add(kursiGroup);
objects.kursi = kursiGroup;

// Lemari / Kredensa Kayu di Sisi Kiri
const lemariKayu = new THREE.Group();
const badanLemari = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 1.85), new THREE.MeshStandardMaterial({ color: 0x8b6239, roughness: 0.7 }));
badanLemari.position.y = 0.475;
badanLemari.castShadow = true;
badanLemari.receiveShadow = true;
lemariKayu.add(badanLemari);
lemariKayu.position.set(-3.1, 0, -0.65);
scene.add(lemariKayu);
objects.lemari = lemariKayu;

// Lampu Gantung di Tengah Ruang
const lampuGantung = new THREE.Group();
const kabel = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
kabel.position.y = 0.25;

const kapLampu = new THREE.Mesh(
  new THREE.CylinderGeometry(0.18, 0.22, 0.12, 24),
  new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x451a03,
    emissiveIntensity: 0.5,
    roughness: 0.4,
  }),
);
kapLampu.castShadow = true;

lampuGantung.add(kabel, kapLampu);
lampuGantung.position.set(0.3, 2.15, 0);
scene.add(lampuGantung);
objects.lampu = lampuGantung;

// ==========================================
// TRANSFORMASI OBJEK (POSISI, ROTASI, SKALA)
// ==========================================
window.ubahTransform = (jenis, sumbu, nilai) => {
  const nama = document.getElementById("objectSelect").value;
  const target = objects[nama];
  if (!target) return;

  if (jenis === "pos") {
    target.position[sumbu] += nilai;
  } else if (jenis === "rot") {
    target.rotation[sumbu] += nilai;
  } else if (jenis === "scale") {
    const skalaBaru = Math.max(0.25, Math.min(2.5, target.scale.x + nilai));
    target.scale.set(skalaBaru, skalaBaru, skalaBaru);
  }
};

// ==========================================
// TOMBOL SUDUT PANDANG KAMERA
// ==========================================
document.getElementById("btnFront").addEventListener("click", () => {
  camera.position.set(0, 1.65, 5.2);
  controls.target.set(0, 1.0, 0);
  controls.update();
});

document.getElementById("btnTop").addEventListener("click", () => {
  camera.position.set(0, 8.2, 0.01);
  controls.target.set(0, 0, 0);
  controls.update();
});

// ==========================================
// KONTROL PENCAHAYAAN & MODE SIANG/MALAM
// ==========================================
const sliderInt = document.getElementById("lightIntensity");
const valInt = document.getElementById("valInt");
const inputColor = document.getElementById("lightColor");
const btnDayNight = document.getElementById("btnDayNight");

let isNight = false;

sliderInt.addEventListener("input", (e) => {
  const v = parseFloat(e.target.value);
  valInt.textContent = v.toFixed(1);
  if (!isNight) {
    mainLight.intensity = v;
  } else {
    mainLight.intensity = Math.min(v, 0.5);
  }
});

inputColor.addEventListener("input", (e) => {
  mainLight.color.set(e.target.value);
  pendantBulbLight.color.set(e.target.value);
});

btnDayNight.addEventListener("click", () => {
  isNight = !isNight;
  if (isNight) {
    scene.background = new THREE.Color(0x0f172a);
    ambientLight.intensity = 0.18;
    mainLight.intensity = 0.3;
    mainLight.color.set(0x93c5fd);
    pendantBulbLight.intensity = 1.6;
    btnDayNight.textContent = "Mode: Malam";
  } else {
    scene.background = new THREE.Color(0xe2e8f0);
    ambientLight.intensity = 0.65;
    mainLight.intensity = parseFloat(sliderInt.value);
    mainLight.color.set(inputColor.value);
    pendantBulbLight.intensity = 0.8;
    btnDayNight.textContent = "Mode: Siang";
  }
});

// ==========================================
// RESIZE & RENDER LOOP
// ==========================================
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
