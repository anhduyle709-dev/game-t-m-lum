import * as THREE from 'three';
import { createWorld } from './world.js';
import { Player } from './player.js';
import { EnemyManager } from './enemies.js';
import { HUD } from './ui.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc8d3);
scene.fog = new THREE.Fog(0x9bc8d3, 35, 105);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 180);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.querySelector('#game').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9f1ff, 0x566044, 1.55));
const sun = new THREE.DirectionalLight(0xffe4b5, 2.1);
sun.position.set(-25, 42, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -55; sun.shadow.camera.right = 55;
sun.shadow.camera.top = 55; sun.shadow.camera.bottom = -55;
scene.add(sun);

const world = createWorld(scene);
const player = new Player(scene, camera, world);
const enemies = new EnemyManager(scene, world);
const hud = new HUD();

let paused = false;
let dayTime = 0.22;
let selectedSlot = 0;
let blocks = 24;
let gold = 0;
let kills = 0;
let lastTime = performance.now();

const raycaster = new THREE.Raycaster();
const center = new THREE.Vector2(0, 0);
const keys = {};
const clock = new THREE.Clock();

function toast(message) {
  const el = document.querySelector('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}
document.addEventListener('player-damage-request', e => {
  if (!paused) {
    player.damage(e.detail.damage);
    if (player.health <= 0) {
      player.respawn();
      toast('Bạn đã bị hạ gục và được hồi sinh');
    }
  }
});

function updateHUD() {
  hud.update(player, { blocks, gold, kills });
}
function chooseSlot(n) {
  selectedSlot = n;
  document.querySelectorAll('.slot').forEach((el, i) => el.classList.toggle('selected', i === n));
  const names = ['Kiếm gỗ', 'Rìu đá', 'Khối đất', 'Hạt giống', 'Bình hồi phục'];
  toast(`Đã chọn: ${names[n]}`);
}
document.querySelectorAll('.slot').forEach(el => el.addEventListener('click', () => chooseSlot(Number(el.dataset.slot))));
document.querySelector('#attack-btn').addEventListener('click', () => attack());
document.querySelector('#build-btn').addEventListener('click', () => placeBlock());
document.querySelector('#pause-btn').addEventListener('click', togglePause);
document.querySelector('#resume-btn').addEventListener('click', togglePause);
document.querySelectorAll('.mode-option').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.mode-option').forEach(x => x.classList.remove('active'));
  btn.classList.add('active');
  const mode = btn.dataset.mode;
  document.querySelector('#mode-name').textContent = mode;
  togglePause();
  toast(mode === 'SURVIVAL WORLD' || mode === 'CREATIVE WORLD'
    ? `Đã chọn ${mode}` : `${mode}: khu vực thử nghiệm, chưa có trận đấu hoàn chỉnh`);
}));
function togglePause() {
  paused = !paused;
  document.querySelector('#pause-menu').classList.toggle('hidden', !paused);
  if (paused) document.exitPointerLock?.();
}
function attack() {
  if (paused) return;
  if (selectedSlot === 4) {
    player.heal(35); toast('Đã sử dụng bình hồi phục +35 HP'); updateHUD(); return;
  }
  const target = enemies.getTargetInFront(player.position, player.forward);
  if (target && target.distance < 3.6) {
    const dead = enemies.damage(target.enemy, selectedSlot === 1 ? 34 : 24);
    toast(dead ? 'Đã đánh bại sinh vật! +10 vàng' : 'Đòn đánh trúng mục tiêu!');
    if (dead) { gold += 10; kills++; }
  } else {
    toast('Không có mục tiêu trong tầm đánh');
  }
  updateHUD();
}
function placeBlock() {
  if (paused) return;
  if (selectedSlot !== 2) { toast('Hãy chọn khối đất ở ô số 3'); return; }
  if (blocks <= 0) { toast('Bạn đã hết khối xây dựng'); return; }
  const p = player.position.clone().add(player.forward.clone().multiplyScalar(2.8));
  p.y = Math.max(0.5, Math.floor(p.y) + 0.5);
  const x = Math.round(p.x), z = Math.round(p.z);
  if (world.addPlacedBlock(x, z)) { blocks--; toast('Đã đặt một khối đất'); updateHUD(); }
  else toast('Không thể đặt block tại vị trí này');
}
function breakBlock() {
  if (paused) return;
  raycaster.setFromCamera(center, camera);
  const hits = raycaster.intersectObjects(world.breakable, false);
  if (hits.length && hits[0].distance < 6) {
    const obj = hits[0].object;
    if (world.removeBlock(obj)) {
      blocks += 1; toast('Đã thu thập 1 khối'); updateHUD();
    }
  } else {
    attack();
  }
}

addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code.startsWith('Digit') && Number(e.code.slice(5)) >= 1 && Number(e.code.slice(5)) <= 5) chooseSlot(Number(e.code.slice(5)) - 1);
  if (e.code === 'Escape') togglePause();
});
addEventListener('keyup', e => keys[e.code] = false);
renderer.domElement.addEventListener('click', () => {
  if (!paused && document.pointerLockElement !== renderer.domElement) renderer.domElement.requestPointerLock?.();
});
renderer.domElement.addEventListener('mousedown', e => {
  if (paused) return;
  if (e.button === 0) breakBlock();
  if (e.button === 2) { e.preventDefault(); placeBlock(); }
});
renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());
let mouseDown = false;
addEventListener('mousemove', e => {
  if (document.pointerLockElement === renderer.domElement && !paused) player.rotateCamera(e.movementX, e.movementY);
});

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  if (!paused) {
    player.update(dt, keys);
    enemies.update(dt, player.position);
    dayTime = (dayTime + dt * 0.002) % 1;
    const daylight = 0.55 + Math.max(0, Math.sin(dayTime * Math.PI * 2)) * 0.5;
    sun.intensity = 0.45 + daylight * 1.7;
    scene.background.setHSL(0.55, 0.28, 0.28 + daylight * 0.22);
    scene.fog.color.copy(scene.background);
    camera.position.copy(player.cameraPosition);
    camera.lookAt(player.position.x, player.position.y + 1.2, player.position.z);
    if (player.position.y < -8) { player.respawn(); toast('Bạn đã được hồi sinh'); }
    updateHUD();
  }
  renderer.render(scene, camera);
}
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
setTimeout(() => document.querySelector('#loading-screen').classList.add('done'), 1500);
animate(performance.now());
