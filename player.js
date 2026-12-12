import * as THREE from 'three';

export class Player {
  constructor(scene, camera, world) {
    this.scene = scene; this.camera = camera; this.world = world;
    this.position = new THREE.Vector3(0, 0, 5);
    this.velocity = new THREE.Vector3();
    this.forward = new THREE.Vector3(0, 0, -1);
    this.yaw = 0; this.pitch = -0.12;
    this.health = 100; this.maxHealth = 100; this.energy = 100;
    this.onGround = true;
    this.group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3d7890, roughness: .8 });
    const skin = new THREE.MeshStandardMaterial({ color: 0xe3b78e });
    const dark = new THREE.MeshStandardMaterial({ color: 0x263441 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(.72, 1, .42), bodyMat);
    body.position.y = 1.15; body.castShadow = true; this.group.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(.48, .48, .48), skin);
    head.position.y = 1.9; head.castShadow = true; this.group.add(head);
    const hair = new THREE.Mesh(new THREE.BoxGeometry(.5, .18, .5), dark);
    hair.position.y = 2.18; this.group.add(hair);
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(.25, .68, .3), dark);
      leg.position.set(side * .2, .34, 0); leg.castShadow = true; this.group.add(leg);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(.22, .72, .25), skin);
      arm.position.set(side * .49, 1.2, 0); arm.castShadow = true; this.group.add(arm);
    }
    scene.add(this.group);
    this.cameraPosition = new THREE.Vector3(0, 3, 9);
    this.cameraDistance = 6;
    this.sword = new THREE.Mesh(new THREE.BoxGeometry(.12, .85, .12), new THREE.MeshStandardMaterial({color:0xc5d2d7,metalness:.6,roughness:.3}));
    this.sword.position.set(.52, 1.1, -.25); this.sword.rotation.z = -.35; this.group.add(this.sword);
  }
  rotateCamera(dx, dy) {
    this.yaw -= dx * .003;
    this.pitch = Math.max(-.65, Math.min(.35, this.pitch + dy * .002));
  }
  update(dt, keys) {
    const moving = keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD;
    const running = keys.ShiftLeft || keys.ShiftRight;
    const speed = running && this.energy > 0 ? 8.2 : 5.2;
    if (running && moving) this.energy = Math.max(0, this.energy - dt * 18);
    else this.energy = Math.min(100, this.energy + dt * 10);
    const direction = new THREE.Vector3();
    if (keys.KeyW) direction.z -= 1;
    if (keys.KeyS) direction.z += 1;
    if (keys.KeyA) direction.x -= 1;
    if (keys.KeyD) direction.x += 1;
    direction.normalize();
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    const dx = direction.x * cos - direction.z * sin;
    const dz = direction.x * sin + direction.z * cos;
    this.position.x += dx * speed * dt;
    this.position.z += dz * speed * dt;
    this.forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    if (moving) this.group.rotation.y = Math.atan2(dx, dz);
    if (keys.Space && this.onGround) { this.velocity.y = 8.2; this.onGround = false; }
    this.velocity.y -= 22 * dt;
    this.position.y += this.velocity.y * dt;
    if (this.position.y <= 0) { this.position.y = 0; this.velocity.y = 0; this.onGround = true; }
    this.group.position.copy(this.position);
    const camDir = new THREE.Vector3(Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch));
    const desired = this.position.clone().add(new THREE.Vector3(0, 2.2, 0)).add(camDir.multiplyScalar(this.cameraDistance));
    this.cameraPosition.lerp(desired, 1 - Math.pow(.001, dt));
  }
  heal(amount) { this.health = Math.min(this.maxHealth, this.health + amount); }
  damage(amount) { this.health = Math.max(0, this.health - amount); }
  respawn() { this.position.set(0, 0, 5); this.velocity.set(0, 0, 0); this.health = this.maxHealth; }
}
