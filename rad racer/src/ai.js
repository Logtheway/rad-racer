import { getAvailableCars } from './data/cars.js';

export function getAIDrivers(n = 3) {
  const cars = getAvailableCars();
  const drivers = [];
  for (let i = 0; i < n; i++) {
    const car = cars[i % cars.length];
    drivers.push({ name: `Rival ${i+1}`, car });
  }
  return drivers;
}
