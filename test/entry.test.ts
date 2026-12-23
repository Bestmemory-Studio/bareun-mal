import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);

describe('dist', () => {
  it('require', () => {
    const cls = require('../dist/index.js');
    expect(typeof cls).toBe('function');
    expect(cls.default).toBe(cls);
    expect(new cls().checkSync('시발').isProfane).toBe(true);
  });

  it('import', async () => {
    const mod = await import('../dist/index.mjs' as string);
    expect(mod.default).toBe(mod.bareunMal);
    expect(mod.default).toBe(require('../dist/index.js'));
  });
});
