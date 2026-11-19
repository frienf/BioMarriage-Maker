import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createConfetti } from '../src/lib/order-confetti.ts';

test('a burst has varied, bounded particle trajectories', () => {
  let index = 0;
  const particles = createConfetti(() => (index++ % 10) / 10);
  assert.equal(particles.length, 24);
  assert.ok(new Set(particles.map(p => p.x)).size > 1);
  for (const particle of particles) {
    assert.ok(particle.x >= -180 && particle.x <= 180);
    assert.ok(particle.rise >= 70 && particle.rise <= 190);
    assert.ok(particle.fall >= 100 && particle.fall <= 260);
    assert.ok(particle.duration >= 1.2 && particle.duration <= 1.8);
  }
});
