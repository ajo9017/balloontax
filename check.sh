#!/usr/bin/env bash
# 문법 검사와 24일 자동 진행 검사
set -e
for f in 규칙.js 대사.js 모양.js 모양2.js 요청.js; do node --check "$f"; done
t=$(mktemp -d); sed -n '/<script type="module">/,/<\/script>/p' index.html | sed '1d;$d' > "$t/game.mjs"; node --check "$t/game.mjs"
node -e '
const { Game, CFG } = require("./규칙.js"); let win = 0;
for (let i = 0; i < 300; i++) { const g = new Game(); for (;;) { while (g.b || g.next()) { let n = 0; while (g.b && g.canPuff() && g.b.level < 6 && n++ < 99) g.puff(); if (g.b) g.sell(); } if (!Number.isFinite(g.cash) || g.cash < 0) throw Error("돈 계산 오류"); g.settle(); if (g.over) break; g.nextDay(); } win += g.over === "win"; }
if (CFG.rent.length !== 24) throw Error("24일이 아님"); console.log("검사 통과");'
