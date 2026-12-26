# 題材のフォルダ dai を作る（1 回だけ流す）
mkdir dai && cd dai || exit 1
cat > add.js <<'X'
exports.add = (a, b) => a - b;
X
cat > add.test.js <<'X'
const test = require('node:test');
test('1 + 2', () => require('node:assert').equal(require('./add').add(1, 2), 3));
X
cat > package.json <<'X'
{ "scripts": { "test": "node --test --test-reporter=tap > test.log" } }
X
git init -q
git config user.name first-gate
git config user.email first-gate@example.com
git config core.autocrlf false
git add . && git commit -qm start && git tag start
