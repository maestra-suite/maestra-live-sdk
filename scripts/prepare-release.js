// Turns CHANGELOG.md's [Unreleased] section into the next version for the
// release workflow. Nothing under [Unreleased] means nothing to release, so a
// merge that only touches tests or repo docs publishes nothing. An "### Added"
// entry bumps the minor version, anything else the patch version.
const fs = require('fs');
const path = require('path');

function nextRelease(changelog, version, date) {
  const match = changelog.match(/^## \[Unreleased\]\n([\s\S]*?)(?=^## \[)/m);
  if (!match || !match[1].trim()) return null;
  const [major, minor, patch] = version.split('.').map(Number);
  const next = /^### Added/m.test(match[1]) ? `${major}.${minor + 1}.0` : `${major}.${minor}.${patch + 1}`;
  return {
    version: next,
    changelog: changelog.replace('## [Unreleased]\n', `## [Unreleased]\n\n## [${next}] - ${date}\n`),
  };
}

if (require.main === module) {
  const root = path.join(__dirname, '..');
  const changelogPath = path.join(root, 'CHANGELOG.md');
  const { version } = require(path.join(root, 'package.json'));
  const release = nextRelease(fs.readFileSync(changelogPath, 'utf8'), version, new Date().toISOString().slice(0, 10));
  if (release) fs.writeFileSync(changelogPath, release.changelog);
  // The workflow reads this line; empty means skip.
  console.log(release ? release.version : '');
}

module.exports = { nextRelease };
