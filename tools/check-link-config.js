'use strict';
const { execFileSync } = require('node:child_process');
const path = require('node:path');

// Inspect the finished archive, including files ignored by git, before signing.
function checkLinkConfig(file) {
  const names = execFileSync('/usr/bin/unzip', ['-Z1', path.resolve(file)], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  if (names.split(/\r?\n/).some(n => /(^|[\\/])(?:\._)?link\.json/i.test(n.trim()))) {
    throw new Error('Private Link configuration in update. Remove link.json and rebuild.');
  }
}
module.exports = { checkLinkConfig };
