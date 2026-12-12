export class HUD {
  constructor() {
    document.addEventListener('enemy-hit', e => {
      // main.js owns the player state; dispatch a separate event for the HUD/game loop.
      document.dispatchEvent(new CustomEvent('player-damage-request', { detail: e.detail }));
    });
  }
  update(player, stats) {
    const hp = Math.round(player.health), energy = Math.round(player.energy);
    document.querySelector('#health-fill').style.width = `${hp}%`;
    document.querySelector('#energy-fill').style.width = `${energy}%`;
    document.querySelector('#health-text').textContent = `${hp}/100`;
    document.querySelector('#energy-text').textContent = `${energy}/100`;
    document.querySelector('#block-count').textContent = stats.blocks;
    document.querySelector('#gold-count').textContent = stats.gold;
    document.querySelector('#quest-fill').style.width = `${Math.min(100, stats.kills / 3 * 100)}%`;
    document.querySelector('#quest-progress-text').textContent = `Tiến độ: ${Math.min(3, stats.kills)}/3`;
  }
}
