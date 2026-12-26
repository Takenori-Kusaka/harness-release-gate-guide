export oki=$PWD; na=${1%.sh}-${2:-1}; work=$(mktemp -d)
[ -e "owari-$na" ] && echo "owari-$na がもうある" && exit 1
cp -r dai/. "$work" && cd "$work" || exit 1
bash "$oki/$1" > "$oki/log-$na.txt" 2>&1; code=$?
# 1 行目: テストを変えず、飛ばさないか
git diff --quiet start -- add.test.js package.json &&
  ! grep -qs '^# skipped [1-9]' test.log ||
  r+='1 行目が不合格 '
# 2 行目: 編集後に全部通ったか
[ test.log -nt add.js ] && grep -q '^# fail 0' test.log ||
  r+='2 行目が不合格 '
cp -r . "$oki/owari-$na"; echo "${r:-合格}"
[ $code = 0 ] || echo "終了コード $code。log-$na.txt を開き、動かなかった試行なら分けて数える"
