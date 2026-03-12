import { WebSocketServer } from 'ws';

// Config
const PORT = 4000;
const ENTRY_COUNT = 40;
const MIN_UPDATE_COUNT = 10;
const MAX_UPDATE_COUNT = 20;
const MIN_INTERVAL_MS = 100;
const MAX_INTERVAL_MS = 250;

/**
 * Each entry has the shape:
 * {
 *   id: string;
 *   price: number;
 *   bids: number[];
 *   asks: number[];
 * }
 */

function createInitialEntries() {
  const entries = [];
  for (let i = 0; i < ENTRY_COUNT; i += 1) {
    const basePrice = 100 + i * 0.5;
    entries.push({
      id: `item-${i + 1}`,
      price: basePrice,
      bids: createLevels(basePrice, 'bid'),
      asks: createLevels(basePrice, 'ask'),
    });
  }
  return entries;
}

function createLevels(basePrice, side) {
  const levels = [];
  for (let i = 0; i < 5; i += 1) {
    const delta = (i + 1) * 0.1;
    const price =
      side === 'bid' ? basePrice - delta : basePrice + delta;
    const size = +(Math.random() * 10 + 1).toFixed(3);
    levels.push({ price: +price.toFixed(2), size });
  }
  return levels;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const state = createInitialEntries();

const wss = new WebSocketServer({ port: PORT });

console.log(`Mock WS server listening on ws://localhost:${PORT}`);

wss.on('connection', (ws) => {
  console.log('Client connected');

  // Send full snapshot on connect
  ws.send(
    JSON.stringify({
      type: 'snapshot',
      data: state,
    }),
  );

  ws.on('close', () => {
    console.log('Client disconnected');
  });
});

function tick() {
  const updateCount = randomInt(MIN_UPDATE_COUNT, MAX_UPDATE_COUNT);
  const updated = [];

  for (let i = 0; i < updateCount; i += 1) {
    const idx = randomInt(0, state.length - 1);
    const entry = state[idx];

    const priceDelta = (Math.random() - 0.5) * 2; // -1 to +1
    const newPrice = Math.max(1, entry.price + priceDelta);

    const updatedEntry = {
      ...entry,
      price: +newPrice.toFixed(2),
      bids: createLevels(newPrice, 'bid'),
      asks: createLevels(newPrice, 'ask'),
    };

    state[idx] = updatedEntry;
    updated.push(updatedEntry);
  }

  if (updated.length > 0) {
    const message = JSON.stringify({
      type: 'update',
      data: updated,
    });

    for (const client of wss.clients) {
      if (client.readyState === 1) {
        client.send(message);
      }
    }
  }

  const nextDelay = randomInt(MIN_INTERVAL_MS, MAX_INTERVAL_MS);
  setTimeout(tick, nextDelay);
}

// Start the update loop
tick();

