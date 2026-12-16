// Moves CHANGELOG.md's [Unreleased] entries under the version being released
// (release workflow, after `npm version`).
const fs = require('fs');
const path = require('path');

function releaseChangelog(changelog, version, date) {
  return changelog.replace('## [Unreleased]\n', `## [Unreleased]\n\n## [${version}] - ${date}\n`);
}

if (require.main === module) {
  const root = path.join(__dirname, '..');
  const changelogPath = path.join(root, 'CHANGELOG.md');
  const { version } = require(path.join(root, 'package.json'));
  const changelog = fs.readFileSync(changelogPath, 'utf8');
  fs.writeFileSync(changelogPath, releaseChangelog(changelog, version, new Date().toISOString().slice(0, 10)));
}

module.exports = { releaseChangelog };
