import * as THREE from 'three';

const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.92 });
const materials = {
  grass: mat(0x6e9b50), dirt: mat(0x8b6545), stone: mat(0x858d91),
  wood: mat(0x765033), leaves: mat(0x3d7848), sand: mat(0xcab477),
  water: new THREE.MeshStandardMaterial({ color: 0x368da7, roughness: 0.35, transparent: true, opacity: 0.82 })
};
const boxGeo = new THREE.BoxGeometry(1, 1, 1);

export function createWorld(scene) {
  const breakable = [];
  const colliders = [];
  const placed = new Set();
  const groundGeo = new THREE.PlaneGeometry(180, 180, 1, 1);
  const ground = new THREE.Mesh(groundGeo, materials.grass);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.position.y = -0.52;
  scene.add(ground);

  function block(x, y, z, material, canBreak = true) {
    const mesh = new THREE.Mesh(boxGeo, material);
    mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);
    if (canBreak) breakable.push(mesh);
    colliders.push(mesh);
    return mesh;
  }
  // Rocky ridges and scattered voxel terrain.
  for (let i = 0; i < 46; i++) {
    const a = Math.random() * Math.PI * 2, r = 13 + Math.random() * 43;
    const x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r);
    const h = 1 + Math.floor(Math.random() * 4);
    for (let y = 0; y < h; y++) block(x, y, z, y === h - 1 ? materials.stone : materials.dirt);
  }
  // Trees made from cubes.
  for (let i = 0; i < 58; i++) {
    const x = Math.round((Math.random() - .5) * 95), z = Math.round((Math.random() - .5) * 95);
    if (Math.hypot(x, z) < 8) continue;
    const trunk = 2 + Math.floor(Math.random() * 2);
    for (let y = 0; y < trunk; y++) block(x, y, z, materials.wood);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      for (let dy = trunk - 1; dy <= trunk + 1; dy++) {
        if (Math.abs(dx) + Math.abs(dz) + Math.abs(dy - trunk) < 4) block(x + dx, dy, z + dz, materials.leaves);
      }
    }
  }
  // Small lake.
  const lake = new THREE.Mesh(new THREE.BoxGeometry(18, .12, 12), materials.water);
  lake.position.set(22, -.39, -18); scene.add(lake);
  // Ruined stone gateway.
  for (let y = 0; y < 5; y++) {
    block(-7, y, -15, materials.stone, false);
    block(-1, y, -15, materials.stone, false);
  }
  for (let x = -7; x <= -1; x++) block(x, 5, -15, materials.stone, false);
  // Decorative rocks.
  for (let i = 0; i < 22; i++) {
    const x = (Math.random() - .5) * 70, z = (Math.random() - .5) * 70;
    const rock = new THREE.Mesh(boxGeo, materials.stone);
    rock.scale.set(.7 + Math.random(), .4 + Math.random() * .6, .7 + Math.random());
    rock.position.set(x, -.1, z); rock.rotation.y = Math.random() * Math.PI;
    rock.castShadow = true; rock.receiveShadow = true; scene.add(rock);
  }
  return {
    breakable, colliders,
    addPlacedBlock(x, z) {
      const key = `${x},${z}`;
      if (placed.has(key) || Math.hypot(x, z) < 2) return false;
      placed.add(key); block(x, .0, z, materials.dirt, true); return true;
    },
    removeBlock(mesh) {
      const index = breakable.indexOf(mesh);
      if (index < 0) return false;
      breakable.splice(index, 1); colliders.splice(colliders.indexOf(mesh), 1);
      scene.remove(mesh); mesh.geometry.dispose(); return true;
    }
  };
}
