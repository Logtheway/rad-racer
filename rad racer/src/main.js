import { loadState, getPlayer, savePlayer, updatePlayer, buyCar, sellCar, upgradeCar, getGarage } from './storage.js';
import { getAvailableCars } from './data/cars.js';
import { getAIDrivers } from './ai.js';

// Initialize
loadState();

const app = document.getElementById('app');

function fmtMoney(n) { return `$${n}`; }

function el(tag, props = {}, ...children) {
  const e = document.createElement(tag);
  for (const k in props) {
    if (k.startsWith('on') && typeof props[k] === 'function') e.addEventListener(k.slice(2), props[k]);
    else if (k === 'html') e.innerHTML = props[k];
    else e.setAttribute(k, props[k]);
  }
  for (const c of children) {
    if (typeof c === 'string') e.appendChild(document.createTextNode(c));
    else if (c) e.appendChild(c);
  }
  return e;
}

function render() {
  const player = getPlayer();
  app.innerHTML = '';

  const header = el('div', { class: 'menu' },
    el('h1', {}, 'Rad Racer'),
    el('div', {}, `Player: ${player.name}`),
    el('div', { id: 'money' }, `Money: ${fmtMoney(player.money)}`)
  );

  // Active car
  const active = el('div', { class: 'screen' }, el('h2', {}, 'Active Car'));
  if (player.car) {
    const c = player.car;
    const stats = c.stats || {};
    active.appendChild(el('div', { class: 'car-card' },
      el('div', {}, `${c.name}`),
      el('div', {}, `Speed: ${stats.speed} | Handling: ${stats.handling} | Braking: ${stats.braking}`),
      el('div', {}, `Upgrades: speed ${c.upgrades?.speed||0}, handling ${c.upgrades?.handling||0}, braking ${c.upgrades?.braking||0}`)
    ));
  } else {
    active.appendChild(el('div', {}, 'No active car'));
  }

  // Shop
  const shop = el('div', { class: 'screen' }, el('h2', {}, 'Shop'));
  const cars = getAvailableCars();
  cars.forEach(base => {
    const item = el('div', { class: 'car-card' },
      el('div', {}, `${base.name} — Price: ${fmtMoney(base.price)}`),
      el('div', {}, `Base stats: speed ${base.speed}, handling ${base.handling}, braking ${base.braking || 'n/a'}`),
      el('div', {},
        el('button', { onClick: async () => {
          const res = buyCar(base.id);
          if (res.success) {
            // auto-equip purchased car
            updatePlayer(p => { p.car = res.car; return p; });
            render();
          } else {
            alert('Cannot buy: ' + res.reason);
          }
        } }, 'Buy')
      )
    );
    shop.appendChild(item);
  });

  // Garage
  const garage = el('div', { class: 'screen' }, el('h2', {}, 'Garage'));
  const g = getGarage();
  if (g.length === 0) garage.appendChild(el('div', {}, 'Garage empty'));
  g.forEach(inst => {
    const card = el('div', { class: 'car-card' },
      el('div', {}, `${inst.name}`),
      el('div', {}, `Stats: speed ${inst.stats.speed}, handling ${inst.stats.handling}, braking ${inst.stats.braking}`),
      el('div', {}, `Upgrades: speed ${inst.upgrades.speed}, handling ${inst.upgrades.handling}, braking ${inst.upgrades.braking}`),
      el('div', {},
        el('button', { onClick: () => { updatePlayer(p => { p.car = inst; return p; }); render(); } }, 'Set Active'),
        el('button', { onClick: () => { const r = sellCar(inst.instanceId); if (r.success) { render(); } else alert('Sell failed: ' + r.reason); } }, 'Sell'),
        el('button', { onClick: () => { const r = upgradeCar(inst.instanceId, 'speed'); handleUpgradeResult(r); } }, 'Upgrade Speed'),
        el('button', { onClick: () => { const r = upgradeCar(inst.instanceId, 'handling'); handleUpgradeResult(r); } }, 'Upgrade Handling'),
        el('button', { onClick: () => { const r = upgradeCar(inst.instanceId, 'braking'); handleUpgradeResult(r); } }, 'Upgrade Braking')
      )
    );
    garage.appendChild(card);
  });

  // Race
  const race = el('div', { class: 'screen' }, el('h2', {}, 'Race'));
  race.appendChild(el('div', {},
    el('button', { onClick: () => startRace() }, 'Start Race')
  ));

  app.appendChild(header);
  app.appendChild(active);
  app.appendChild(shop);
  app.appendChild(garage);
  app.appendChild(race);
}

function handleUpgradeResult(res) {
  if (!res) return;
  if (res.success) {
    alert(`Upgrade purchased: level ${res.newLevel} (cost ${fmtMoney(res.cost)})`);
    render();
  } else {
    if (res.reason === 'not_enough_money') alert('Not enough money');
    else if (res.reason === 'maxed') alert('Already max level');
    else alert('Upgrade failed: ' + res.reason);
  }
}

function startRace() {
  const player = getPlayer();
  if (!player.car) { alert('No active car'); return; }

  const ai = getAIDrivers(3);

  function perfFromStats(s) {
    return (s.speed || 0) * 1.5 + (s.accel || 0) * 1.2 + (s.handling || 0) * 1.3 + (s.braking || 0) * 1.1 + (s.durability || 0) * 0.5;
  }

  const competitors = [];
  competitors.push({ name: player.name, stats: player.car.stats, perf: perfFromStats(player.car.stats) + Math.random() * 3 });
  ai.forEach(a => {
    // AI uses base car stats, add small variation
    const s = a.car;
    const baseStats = { speed: s.speed, accel: s.accel, handling: s.handling, braking: s.braking || 5, durability: s.durability };
    competitors.push({ name: a.name, stats: baseStats, perf: perfFromStats(baseStats) + (Math.random() * 6 - 1) });
  });

  competitors.sort((a,b)=>b.perf-a.perf);
  const winner = competitors[0];
  const playerWon = (winner.name === player.name);

  if (playerWon) {
    const reward = 300;
    updatePlayer(p => { p.money += reward; return p; });
    alert(`You won! Prize ${fmtMoney(reward)}`);
  } else {
    const loss = 50;
    updatePlayer(p => { p.money = Math.max(0, p.money - loss); return p; });
    alert(`You lost. Winner: ${winner.name}. Lost ${fmtMoney(loss)}.`);
  }
  render();
}

render();

// Expose for debugging in console
window._rad = { getPlayer, buyCar, sellCar, upgradeCar, getGarage, render };
