import * as THREE from 'three';

export class EnemyManager {
  constructor(scene) {
    this.scene = scene; this.enemies = [];
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x8d4f46 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffd26a, emissive: 0x6b2c12 });
    for (let i = 0; i < 9; i++) {
      const group = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(.85, .95, .75), bodyMat);
      body.position.y = .75; body.castShadow = true; group.add(body);
      const head = new THREE.Mesh(new THREE.BoxGeometry(.65, .55, .65), bodyMat);
      head.position.y = 1.45; head.castShadow = true; group.add(head);
      for (const x of [-.18, .18]) {
        const eye = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .08), eyeMat);
        eye.position.set(x, 1.5, -.34); group.add(eye);
      }
      const angle = i * Math.PI * 2 / 9, radius = 12 + (i % 3) * 5;
      group.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      scene.add(group);
      this.enemies.push({ group, hp: 60, alive: true, cooldown: Math.random() * 2 });
    }
  }
  update(dt, playerPosition) {
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.cooldown -= dt;
      const d = e.group.position.distanceTo(playerPosition);
      if (d < 11 && d > 1.35) {
        const dir = playerPosition.clone().sub(e.group.position).normalize();
        e.group.position.addScaledVector(dir, dt * (d < 5 ? 1.8 : .9));
        e.group.rotation.y = Math.atan2(dir.x, dir.z);
      }
      if (d < 1.7 && e.cooldown <= 0) {
        e.cooldown = 1.6;
        // Enemy attacks are telegraphed visually; player HP is reduced by a small amount.
        document.dispatchEvent(new CustomEvent('enemy-hit', { detail: { damage: 7 } }));
      }
    }
  }
  getTargetInFront(position, forward) {
    let best = null;
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const offset = enemy.group.position.clone().sub(position);
      const distance = offset.length();
      const dot = offset.normalize().dot(forward);
      if (dot > .35 && (!best || distance < best.distance)) best = { enemy, distance };
    }
    return best;
  }
  damage(enemy, amount) {
    enemy.hp -= amount;
    enemy.group.scale.setScalar(Math.max(.55, enemy.hp / 60));
    if (enemy.hp <= 0) {
      enemy.alive = false; this.scene.remove(enemy.group); return true;
    }
    return false;
  }
}
