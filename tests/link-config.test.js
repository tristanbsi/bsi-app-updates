'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const { checkLinkConfig } = require('../tools/check-link-config');

test('reject device settings even in a nested or mixed-case path', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'feed-check-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'payload.zip');
  fs.mkdirSync(path.join(dir, 'code'));
  for (const name of ['link.js', 'LINK.Json']) {
    fs.writeFileSync(path.join(dir, 'code', name), '{}');
    execFileSync('zip', ['-q', file, 'code/' + name], { cwd: dir });
    if (name === 'link.js') checkLinkConfig(file);
    else assert.throws(() => checkLinkConfig(file), /Private Link/);
  }
});

test('every published archive excludes device Link settings', () => {
  for (const id of ['patchmap', 'loader', 'standby', 'readback', 'trusstape']) {
    const dir = path.join(__dirname, '..', id);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).filter(n => /update$/i.test(n)))
      checkLinkConfig(path.join(dir, file));
  }
});
