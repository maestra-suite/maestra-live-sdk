const test = require('node:test');
const assert = require('node:assert/strict');
const { releaseChangelog } = require('../scripts/prepare-release');

test('the Unreleased entries move under the released version', () => {
  const log = '# Changelog\n\n## [Unreleased]\n### Fixed\n- x\n\n## [1.1.0] - 2026-10-02\n- old\n';
  assert.match(releaseChangelog(log, '1.1.1', '2026-12-16'),
    /## \[Unreleased\]\n\n## \[1\.1\.1\] - 2026-12-16\n### Fixed\n- x\n\n## \[1\.1\.0\]/);
});
