const test = require('node:test');
const assert = require('node:assert/strict');
const { nextRelease } = require('../scripts/prepare-release');

const log = body => `# Changelog\n\n## [Unreleased]\n${body}\n## [1.1.0] - 2026-10-02\n- old\n`;

test('an empty Unreleased section releases nothing', () => {
  assert.equal(nextRelease(log('\n'), '1.1.0', '2026-12-16'), null);
});

test('Added bumps the minor version, anything else the patch version', () => {
  assert.equal(nextRelease(log('### Added\n- x\n'), '1.1.0', 'd').version, '1.2.0');
  assert.equal(nextRelease(log('### Fixed\n- x\n'), '1.1.0', 'd').version, '1.1.1');
});

test('the Unreleased entries move under the new version heading', () => {
  const { changelog } = nextRelease(log('### Fixed\n- x\n'), '1.1.0', '2026-12-16');
  assert.match(changelog, /## \[Unreleased\]\n\n## \[1\.1\.1\] - 2026-12-16\n### Fixed\n- x\n/);
});
