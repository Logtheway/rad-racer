const CARS = [
  { id: 'crimson', name: 'Crimson Flash', speed: 8, accel: 6, handling: 5, braking: 5, durability: 6, price: 500 },
  { id: 'neon', name: 'Neon Glide', speed: 7, accel: 7, handling: 6, braking: 6, durability: 5, price: 600 },
  { id: 'pixel', name: 'Pixel Runner', speed: 6, accel: 5, handling: 8, braking: 7, durability: 7, price: 400 },
];

export const MAX_UPGRADE_LEVEL = 5;

export function loadCars() {
  // placeholder: could fetch assets or remote data
}

export function getAvailableCars() {
  return CARS;
}

export function getCarById(id) {
  return CARS.find(c=>c.id===id);
}

// Create a unique car instance when a player buys a car.
// Each instance has slight stat variation so bought cars can differ.
export function createCarInstance(id) {
  const base = getCarById(id);
  if (!base) return null;

  // small random variation -1..+1 for primary stats
  const vary = (v) => Math.max(1, v + (Math.floor(Math.random()*3) - 1));

  const stats = {
    speed: vary(base.speed),
    handling: vary(base.handling),
    braking: vary(base.braking),
    accel: base.accel,
    durability: base.durability,
  };

  const instanceId = `${id}_${Date.now()}_${Math.floor(Math.random()*1000)}`;

  return {
    instanceId,
    baseId: id,
    name: base.name,
    price: base.price,
    stats,
    upgrades: { speed: 0, handling: 0, braking: 0 },
  };
}

// Cost formula for upgrades: base 200 * (level+1)
export function upgradeCostForLevel(level) {
  return 200 * (level + 1);
}
