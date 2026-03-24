import { createCarInstance, getCarById, MAX_UPGRADE_LEVEL, upgradeCostForLevel } from './data/cars.js';

const PLAYER_KEY = 'radr_player_v1';

const DEFAULT = {
  name: 'Player',
  money: 1000,
  garage: [],
  // default starting car is a unique instance
  car: createCarInstance('crimson'),
};

export function loadState() {
  const raw = localStorage.getItem(PLAYER_KEY);
  if (!raw) savePlayer(JSON.parse(JSON.stringify(DEFAULT)));
}

export function getPlayer() {
  const raw = localStorage.getItem(PLAYER_KEY);
  if (!raw) return JSON.parse(JSON.stringify(DEFAULT));
  try { return JSON.parse(raw); } catch (e) { return JSON.parse(JSON.stringify(DEFAULT)); }
}

export function savePlayer(player) {
  localStorage.setItem(PLAYER_KEY, JSON.stringify(player));
}

export function updatePlayer(updater) {
  const p = getPlayer();
  const next = updater(p);
  savePlayer(next);
}

// Buy a car by base id. Returns result with success flag and either car or reason.
export function buyCar(baseId) {
  const p = getPlayer();
  const base = getCarById(baseId);
  if (!base) return { success: false, reason: 'not_found' };
  if (p.money < base.price) return { success: false, reason: 'not_enough_money' };

  const inst = createCarInstance(baseId);
  p.money -= base.price;
  p.garage.push(inst);
  savePlayer(p);
  return { success: true, car: inst };
}

// Sell a car instance by its instanceId. Gives 50% of base price plus value for upgrades.
export function sellCar(instanceId) {
  const p = getPlayer();
  const idx = p.garage.findIndex(c => c.instanceId === instanceId);
  if (idx === -1) return { success: false, reason: 'not_found' };
  const inst = p.garage.splice(idx, 1)[0];
  const upgradeValue = ((inst.upgrades?.speed || 0) + (inst.upgrades?.handling || 0) + (inst.upgrades?.braking || 0)) * 100;
  const gain = Math.round((inst.price || 0) * 0.5) + upgradeValue;
  p.money += gain;
  savePlayer(p);
  return { success: true, money: gain, car: inst };
}

// Upgrade a stat (speed|handling|braking) on a car instance. Costs increase per level.
export function upgradeCar(instanceId, stat) {
  const p = getPlayer();
  const car = p.garage.find(c => c.instanceId === instanceId);
  if (!car) return { success: false, reason: 'not_found' };
  if (!['speed', 'handling', 'braking'].includes(stat)) return { success: false, reason: 'invalid_stat' };

  const level = car.upgrades?.[stat] || 0;
  if (level >= MAX_UPGRADE_LEVEL) return { success: false, reason: 'maxed' };
  const cost = upgradeCostForLevel(level);
  if (p.money < cost) return { success: false, reason: 'not_enough_money' };

  p.money -= cost;
  car.upgrades[stat] = level + 1;
  car.stats[stat] = (car.stats?.[stat] || 0) + 1; // apply a +1 per upgrade
  savePlayer(p);
  return { success: true, newLevel: car.upgrades[stat], cost };
}

// Helpers
export function getGarage() {
  return getPlayer().garage;
}

export function getCarInstance(instanceId) {
  const p = getPlayer();
  return p.garage.find(c => c.instanceId === instanceId) || null;
}
