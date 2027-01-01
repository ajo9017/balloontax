/* 103단계부터 199단계까지 3단계마다 바뀌는 풍선 모양 33가지. 그리는 도구와 좌표는 모양.js와 같다.
   흐름: 유원지 음식과 동물 → 미국 풍경 → 장난감과 축제 → 우주 → 유원지가 통째로 떠오름 */
window.BalloonForms2 = ({ THREE, M, mesh, shiny, foil, glass, glow, pic, stripes, starShape, heartShape, mat }) => {
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, H = PI / 2, TAU = PI * 2, S = [-1, 1];
  const { BK, WH, PK, CR, GOLD, BROWN } = mat;
  const rr = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const poly = pts => { const s = new THREE.Shape(); pts.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](...p)); s.closePath(); return s; };
  const wear = (m, map, em = 0x2a1008) => { m.map = map; m.color.set(0xffffff); m.emissive.set(em); };   // 무늬 입히기
  const flag = (K, x, y, z, c, p) => { const f = K.grp(x, y, z, p); K.c(.012, .012, .34, GOLD, 0, .17, 0, null, f); K.puff(poly([[0, 0], [.24, .08], [0, .16]]), shiny(c), .01, .012, .02, .17, 0, f); K.sway(f, 'y', .35, 3); return f; };
  const RB = [0xff5a5a, 0xff9a3a, 0xffe04a, 0x5ad07a, 0x4aa8f0, 0xa070e8];

  return [
    ['고무 오리', '왕이 목욕하다 두고 갔습니다. 목욕물은 아직 따뜻합니다.', 0xffd02a, (K, m) => {
      const o = shiny(0xff8a2a), b = shiny(0x3a7ad0);
      K.s(.86, m, 0, .85, -.05, [1.05, .8, 1.05]); K.cone(.3, .55, m, 0, 1.2, -.85, [-.9, 0, 0]);
      for (const q of S) { const w = K.grp(q * .82, .95, -.05); K.s(.42, m, 0, 0, 0, [.38, .7, 1], w); K.sway(w, 'z', .2, 2.6, q); }
      K.s(.58, m, 0, 1.75, .12); K.s(.24, o, 0, 1.6, .7, [1.35, .34, 1.05]); K.s(.2, o, 0, 1.53, .66, [1.1, .28, .9]);
      K.face(m, { y: 1.88, z: .52, k: .82, gap: .3, mood: 'none', drop: .3 });
      K.c(.36, .3, .17, WH, 0, 2.3, .06); K.tor(.31, .05, b, 0, 2.22, .06, [H, 0, 0]); K.s(.07, b, 0, 2.42, .06);
    }],
    ['팝콘 상자', '톡톡 튀는 소리는 팝콘입니다. 팝콘이어야 합니다.', 0xe8402e, (K, m) => {
      wear(m, stripes('popc', '#fff4dc', '#d8382e', 16)); K.c(.84, .6, 1.35, m, 0, .85, 0); K.tor(.84, .05, CR, 0, 1.52, 0, [H, 0, 0]);
      const A = shiny(0xfff2c4), B = shiny(0xffdc8a);
      for (let i = 0; i < 46; i++) { const r = Math.sqrt(i / 46) * .78, a = i * 2.4; K.s(.15 + i % 3 * .025, i % 4 ? A : B, cos(a) * r, 1.58 + .5 * (1 - (r / .78) ** 2) + i % 2 * .05, sin(a) * r); }
      for (let i = 0; i < 5; i++) { const g = K.grp(0, 1.5, 0); K.s(.1, i % 2 ? A : B, -.7 + i * .35, .78 + i % 2 * .16, .2, null, g); K.sway(g, 'z', .12, 3 + i * .5, i); }
      const t = K.c(.47, .47, .05, CR, 0, .92, .71, [H - .17, 0, 0]); t.scale.z = .86; K.face(CR, { y: 1.02, z: .76, k: .7, gap: .28, rx: -.05, bend: .05 });
    }],
    ['펭귄', '정장을 입고 왔습니다. 여기 면접 보러 온 겁니다.', 0x2f4470, (K, m) => {
      const w = shiny(0xfdf8ee), o = shiny(0xff9a2e), r = shiny(0xd8342e);
      K.s(.8, m, 0, 1.15, 0, [1, 1.32, .92]); K.s(.66, w, 0, 1.0, .19, [.95, 1.2, .86]); for (const q of S) K.s(.33, w, q * .22, 1.68, .42, [1, 1.05, .8]);
      K.cone(.13, .3, o, 0, 1.52, .84, [H, 0, 0]); K.face(m, { y: 1.72, z: .62, k: .72, gap: .3, mood: 'none', drop: .32 });
      for (const q of S) { const f = K.grp(q * .76, 1.4, 0); K.s(.4, m, q * .1, -.35, 0, [.3, 1.1, .7], f).rotation.z = q * .3; K.sway(f, 'z', .22, 3, q); K.s(.24, o, q * .32, .13, .3, [1, .35, 1.35]); K.cone(.13, .26, r, q * .14, 1.24, .76, [0, 0, q * H]); }
      K.s(.07, r, 0, 1.24, .8);
      K.c(.42, .42, .04, BK, 0, 2.17, 0); K.c(.28, .28, .3, BK, 0, 2.33, 0); K.c(.285, .285, .07, r, 0, 2.23, 0);
    }],
    ['핫도그', '길이를 재지 마세요. 본인이 예민해합니다.', 0xd0562e, (K, m) => {
      const b = shiny(0xe8b068), y = shiny(0xffd42a);
      for (const q of S) { K.cap(.4, 1.1, b, q * .42, 1.2, -.12); K.cap(.1, .22, BROWN, q * .24, .2, .1); K.s(.14, BK, q * .24, .08, .18, [1, .6, 1.4]); }
      K.cap(.4, 1.5, m, 0, 1.38, .12); const z = (a, c, n) => { const p = []; for (let i = 0; i <= n; i++) p.push([(i % 2 ? .19 : -.19), a + (c - a) * i / n, .5]); K.tube(p, .05, y); }; z(.6, 1.22, 5); z(2.0, 2.3, 2);
      K.face(m, { y: 1.78, z: .46, k: .62, gap: .3, bend: .22 });
      for (const q of S) { const a = K.grp(q * .78, 1.25, .05); K.tube([[0, 0, 0], [q * .2, -.08, .1], [q * .34, .14, .16]], .05, BROWN, a); K.s(.13, WH, q * .36, .2, .17, null, a); K.sway(a, 'z', .25, 2.8, q); }
    }],
    ['양', '세어 보세요. 한 마리입니다. 다시 세어 보세요.', 0xfff6ea, (K, m) => {
      const d = shiny(0x5a4658), pk = shiny(0xffa8b8);
      K.s(.72, m, 0, 1.15, -.1); for (let i = 0; i < 46; i++) { const y = 1 - (i + .5) / 23, r = Math.sqrt(1 - y * y), a = i * 2.4; if (sin(a) * r > .74) continue; K.s(.24, m, cos(a) * r * .74, 1.15 + y * .68, -.1 + sin(a) * r * .72); }
      for (const q of S) for (const z of [.3, -.4]) K.cap(.1, .25, d, q * .36, .25, z);
      K.s(.44, d, 0, 1.38, .58, [.95, 1.1, .75]); for (const q of S) { const e = K.grp(q * .42, 1.55, .5); K.s(.2, d, q * .16, 0, 0, [1.25, .5, .5], e); K.s(.12, pk, q * .18, -.02, .07, [1.2, .45, .4], e); K.sway(e, 'z', .2, 2, q); }
      for (let i = 0; i < 6; i++) K.s(.19, m, cos(i * 1.05) * .24, 1.9 + sin(i * 1.05) * .09, .52);
      for (const q of S) { const e = K.tor(.11, .028, WH, q * .17, 1.46, .9, [0, 0, PI], PI); e.castShadow = false; } K.tube([[-.12, 1.2, .9], [0, 1.15, .93], [.12, 1.2, .9]], .022, WH);
      K.s(.13, GOLD, 0, .84, .72); K.s(.04, BK, 0, .78, .84);
    }],
    ['햄버거', '주문하신 분을 기다립니다. 1958년부터요.', 0xe0963e, (K, m) => {
      const b = shiny(0xe8a850), g = shiny(0x6cc24a), c = shiny(0xffc62a), t = shiny(0xe0402e);
      K.lathe([[.001, .28], [.78, .28], [.94, .42], [.94, .62]], b); K.c(.97, .97, .22, M({ color: 0x6a3a20, roughness: .9 }), 0, .74, 0); K.box(1.42, .05, 1.42, c, 0, .88, 0, [0, PI / 4, 0]);
      for (let i = 0; i < 22; i++) K.s(.19, g, cos(i * .2856) * .88, 1.0 + i % 2 * .05, sin(i * .2856) * .88, [1, .4, 1]); K.c(.9, .9, .12, t, 0, 1.11, 0);
      K.lathe([[.96, 1.17], [1.02, 1.32], [.97, 1.6], [.78, 1.9], [.46, 2.1], [.001, 2.18]], m);
      for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .18 + i / 26 * .6; if (sin(a) > .35 && r > .45) continue; const y = 2.17 - r * r * .46; K.s(.045, CR, cos(a) * r, y, sin(a) * r, [1.5, .6, 1]).rotation.y = i; }
      K.face(m, { y: 1.58, z: .84, k: .78, gap: .34, rx: -.18 }); flag(K, 0, 2.14, 0, 0xd8302e);
    }],
    ['코끼리', '공 위에서 삼십 년째입니다. 내려오는 법은 안 배웠습니다.', 0x9fb0d8, (K, m) => {
      const r = shiny(0xd8382e), k = shiny(0xffb0c0); const bl = shiny(0xffffff); wear(bl, stripes('ball', '#ffd24a', '#3a8ad0', 12), 0x181008); K.s(.5, bl, 0, .5, 0);
      K.s(.6, m, 0, 1.28, -.15); for (const q of S) { K.cap(.16, .16, m, q * .3, .98, .22); K.s(.05, WH, q * .3, .88, .4); K.cap(.13, .2, m, q * .5, 1.3, .25, [-.9, 0, q * .4]); }
      K.s(.56, m, 0, 1.86, .1); for (const q of S) { const e = K.grp(q * .46, 1.95, 0); K.s(.46, m, q * .34, 0, 0, [1, 1.1, .22], e); K.s(.34, k, q * .36, -.02, .07, [1, 1.1, .18], e); K.sway(e, 'y', .3, 2.2, q * 1.5); }
      const t = K.grp(0, 1.75, .5); K.tube([[0, 0, 0], [0, -.25, .28], [.08, -.5, .32], [.28, -.52, .36], [.4, -.34, .38]], .12, m, t); K.s(.13, m, .4, -.34, .38, null, t); K.sway(t, 'z', .14, 1.8);
      K.face(m, { y: 1.98, z: .5, k: .68, gap: .36, mood: 'none', drop: .34 }); K.c(.26, .3, .1, GOLD, 0, 2.36, .08); K.cone(.24, .4, r, 0, 2.6, .08); K.s(.07, GOLD, 0, 2.82, .08);
    }],
    ['풍선껌 기계', '동전을 넣으면 껌이 나옵니다. 이름을 넣으면 안 됩니다.', 0xd8302e, (K, m) => {
      K.lathe([[.001, .12], [.68, .12], [.66, .26], [.46, .42], [.5, .9], [.62, .98]], m); for (let i = 0; i < 62; i++) { const a = i * 2.4, y = -.95 + (i % 31) / 31 * 1.35, R = Math.sqrt(Math.max(.02, 1 - y * y)) * .6 * (.45 + i % 4 * .18); K.s(.115, shiny(RB[i % 6]), cos(a) * R, 1.62 + y * .58, sin(a) * R); }
      K.s(.78, glass(0xe8faff, .2), 0, 1.62, 0); K.tor(.58, .07, GOLD, 0, 1.04, 0, [H, 0, 0]); K.lathe([[.5, 2.2], [.46, 2.32], [.16, 2.44], [.001, 2.46]], m); K.tor(.48, .05, GOLD, 0, 2.21, 0, [H, 0, 0]); K.s(.09, GOLD, 0, 2.52, 0);
      K.face(m, { y: 1.75, z: .72, k: .78, gap: .3, bend: .22 }); const h = K.grp(0, .74, .5); K.c(.14, .14, .08, GOLD, 0, 0, 0, [H, 0, 0], h); K.box(.3, .06, .05, GOLD, 0, 0, .07, null, h); K.spin(h, 'z', .8); K.box(.24, .16, .1, BK, 0, .42, .47); K.s(.09, shiny(0x4aa8f0), .02, .4, .56);
    }],
    ['꿀벌', '하루 종일 일합니다. 월급은 꿀입니다. 진짜 꿀이요.', 0xffc42a, (K, m) => {
      wear(m, pic('bee', 32, 256, (g, w, h) => { for (let i = 0; i < 7; i++) { g.fillStyle = i === 4 || i === 6 ? '#3a2418' : '#ffc42a'; g.fillRect(0, i * h / 7, w, h / 7 + 1); } }), 0x2a1a00);
      K.s(.86, m, 0, 1.25, 0, [1, 1.12, .95]); K.cone(.13, .3, BK, 0, .25, 0, [PI, 0, 0]);
      const gl = glass(0xdaf4ff, .5); for (const q of S) { for (const u of [0, 1]) { const w = K.grp(q * .45, 1.7 - u * .3, -.45); K.s(.52 - u * .12, gl, q * .5, .25 - u * .3, 0, [1.1, .62, .12], w).rotation.z = q * (.45 - u * .6); K.sway(w, 'y', .4, 16, q); } K.tube([[q * .16, 2.1, .2], [q * .24, 2.4, .25], [q * .4, 2.55, .32]], .025, BK); K.s(.08, BK, q * .4, 2.55, .32); K.s(.12, BK, q * .8, 1.02, .35); }
      K.face(shiny(0xffc42a), { y: 1.8, z: .76, gap: .32, k: .88, bend: .24, drop: .32, rx: -.12 }); const p = K.grp(.55, .55, .55); K.s(.22, shiny(0xc87a3a), 0, 0, 0, [1, .9, 1], p); K.c(.17, .17, .06, GOLD, 0, .17, 0, null, p); K.sway(p, 'z', .25, 2);
    }],
    ['관람차', '꼭대기에서 멈추면 덤입니다. 멈추는 게 먼저지만요.', 0x3f86e0, (K, m) => {
      const r = shiny(0xe8485a); for (const q of S) for (const z of [-.28, .28]) K.tube([[0, 1.35, z], [q * .38, .7, z], [q * .74, .08, z]], .05, r); K.box(1.7, .1, .8, BROWN, 0, .05, 0);
      const w = K.grp(0, 1.38, 0), v = .32; for (const z of [-.16, .16]) { K.tor(.98, .045, m, 0, 0, z, null, TAU, w); K.tor(.55, .025, GOLD, 0, 0, z, null, TAU, w); }
      for (let i = 0; i < 8; i++) { const a = i * PI / 4; for (const z of [-.16, .16]) K.c(.018, .018, .98, WH, cos(a) * .49, sin(a) * .49, z, [0, 0, a - H], w); K.s(.05, glow(i % 2 ? 0xffe27a : 0xff8ab0), cos(a + .39) * .98, sin(a + .39) * .98, .22, null, w);
        const g = K.grp(cos(a) * .98, sin(a) * .98, 0, w), c = shiny(RB[i % 6]); K.c(.17, .13, .17, c, 0, -.2, 0, null, g); K.cone(.2, .12, c, 0, .0, 0, null, g); K.s(.07, i % 2 ? CR : BROWN, 0, -.08, .03, null, g); K.spin(g, 'z', -v); }
      K.spin(w, 'z', v); K.s(.42, m, 0, 1.38, .12); K.face(m, { y: 1.45, z: .46, k: .5, gap: .32, bend: .2 });
    }],
    ['거북이', '천막을 지고 이사 다닙니다. 이사가 아직 안 끝났습니다.', 0x6cc060, (K, m) => {
      const sh = shiny(0x8a4a26), y = shiny(0xffe0a0); K.s(.95, sh, 0, .82, -.15, [1.1, .72, .95]); K.tor(.98, .1, y, 0, .68, -.15, [H, 0, 0]).scale.set(1.06, .94, 1);
      for (let i = 0; i < 9; i++) K.s(.17, shiny(0xc88a4a), sin(i * .7 - 2.8) * .82, .98, -.15 + cos(i * .7 - 2.8) * .72, [1, .8, .8]);
      for (const q of S) { K.cap(.18, .12, m, q * .62, .3, .4); K.cap(.18, .12, m, q * .62, .3, -.6); } const h = K.grp(0, .95, .75); K.s(.46, m, 0, .12, .12, [1, .95, .95], h); K.face(m, { y: .22, z: .46, k: .66, gap: .3, p: h }); K.sway(h, 'z', .1, 1.4);
      const t = M({ map: stripes('ttent', '#fff0cc', '#d8402e', 14), roughness: .75 }); K.c(.46, .46, .45, t, 0, 1.62, -.25); K.cone(.64, .55, t, 0, 2.1, -.25); K.box(.18, .3, .03, BK, 0, 1.56, .21); K.tor(.47, .035, GOLD, 0, 1.84, -.25, [H, 0, 0]); flag(K, 0, 2.34, -.25, 0x3a8ad0);
    }],
    ['카우보이', '말은 없습니다. 말이 먼저 퇴사했습니다.', 0xf0a06a, (K, m) => {
      const hat = M({ color: 0x8a5228, roughness: .75 }), r = shiny(0xd8302e), b = shiny(0x3a66b8); K.s(.78, m, 0, 1.32, 0, [1, 1, .94]);
      const br = mesh(new THREE.SphereGeometry(1.12, 36, 14), hat, K.grp(0, 1.9, 0)); br.scale.set(1, .09, .72); const p = br.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.abs(p.getX(i)) ** 2.4 * 3.2); br.geometry.computeVertexNormals();
      K.lathe([[.56, 1.9], [.55, 2.1], [.46, 2.42], [.3, 2.5], [.001, 2.42]], hat); K.tor(.56, .05, r, 0, 2.0, 0, [H, 0, 0]); K.puff(starShape(5, .13, .06), GOLD, .02, .03, 0, 2.04, .58);
      K.face(m, { y: 1.5, z: .66, k: .82, gap: .3, mood: 'none', drop: .32 }); for (const q of S) K.tube([[0, 1.2, .8], [q * .2, 1.14, .8], [q * .42, 1.2, .68], [q * .5, 1.36, .6]], .075, hat); K.s(.12, PK, 0, 1.32, .8);
      const n = K.cone(.55, .6, r, 0, .72, .22, [PI, 0, 0]); n.scale.z = .75; K.s(.62, r, 0, .86, 0, [1, .28, .95]); for (const q of S) { K.cap(.13, .2, b, q * .24, .36, 0); K.s(.17, hat, q * .26, .14, .1, [1, .7, 1.5]); }
    }],
    ['자유의 여신상', '자유를 환영합니다. 자릿세는 별도입니다.', 0x6fc4aa, (K, m) => {
      K.box(1.0, .2, .8, M({ color: 0xb8a888, roughness: .9 }), 0, .12, 0); K.lathe([[.001, .2], [.6, .22], [.52, .7], [.42, 1.15], [.34, 1.38], [.001, 1.46]], m); for (let i = 0; i < 9; i++) { const a = i * .698; K.tube([[cos(a) * .58, .25, sin(a) * .58], [cos(a + .15) * .5, .8, sin(a + .15) * .5], [cos(a + .4) * .36, 1.3, sin(a + .4) * .36]], .05, m); }
      K.s(.42, m, 0, 1.75, .05, [.95, 1.05, .95]); K.tor(.4, .06, m, 0, 1.98, .03, [H - .15, 0, 0]); for (let i = 0; i < 7; i++) { const a = (i - 3) * .36; K.cone(.05, .36, m, sin(a) * .56, 2.02 + cos(a) * .32, .05, [0, 0, -a]); }
      K.face(m, { y: 1.83, z: .38, k: .52, gap: .3, bend: .22 }); const a = K.grp(.34, 1.3, 0); K.tube([[0, 0, 0], [.28, .22, .05], [.4, .7, .05]], .11, m, a); K.cone(.12, .3, GOLD, .41, .88, .05, [PI, 0, 0], a); const f = K.grp(.41, 1.06, .05, a); K.s(.13, glow(0xffa83a), 0, .06, 0, [1, 1.5, 1], f); K.s(.07, glow(0xfff0a0), 0, .04, .08, [1, 1.4, 1], f); K.sway(f, 'z', .22, 6); K.sway(a, 'z', .05, 1.5);
      K.tube([[-.34, 1.28, .05], [-.52, 1.0, .2], [-.3, .9, .42]], .1, m); K.box(.34, .46, .09, CR, -.34, 1.04, .46, [0, .25, .12]);
    }],
    ['주크박스', '신청곡을 받습니다. 아는 노래는 하나뿐입니다.', 0xd0408a, (K, m) => {
      const s = new THREE.Shape(); s.moveTo(-.78, .2); s.lineTo(.78, .2); s.lineTo(.78, 1.5); s.absarc(0, 1.5, .78, 0, PI, false); s.closePath(); K.puff(s, m, .55, .12, 0, 0, 0);
      [[.84, 0xffd84a], [.7, 0x5ae0f0], [.56, 0xff7ab8]].forEach(([R, c], i) => { const g = glow(c), z = .42 + i * .012; K.tor(R, .04, g, 0, 1.5, z, null, PI); for (const q of S) K.c(.04, .04, 1.15 - i * .28, g, q * R, .93 + i * .14, z); });
      const d = K.grp(0, 1.72, .4); K.c(.3, .3, .03, BK, 0, 0, 0, [H, 0, 0], d); K.c(.11, .11, .04, shiny(0xffb42a), 0, 0, 0, [H, 0, 0], d); K.box(.03, .17, .05, WH, 0, .2, .003, null, d); K.spin(d, 'z', -2.2);
      K.face(m, { y: 1.22, z: .44, k: .68, gap: .3, bend: .02 }); for (let i = 0; i < 5; i++) K.box(.12, .08, .06, i % 2 ? CR : GOLD, -.32 + i * .16, .62, .44); for (let i = 0; i < 4; i++) K.box(.7, .03, .05, GOLD, 0, .5 - i * .07, .42);
      for (const q of S) { const n = K.grp(q * 1.05, 2.0, .2); K.s(.1, BK, 0, -.12, 0, [1.25, .9, .8], n); K.c(.02, .02, .36, BK, .1, .06, 0, null, n); K.box(.16, .06, .03, BK, .17, .22, 0, [0, 0, -.4], n); K.sway(n, 'z', .35, 3.4, q * 2); }
    }],
    ['스쿨버스', '지각입니다. 몇 년 지각인지는 묻지 않습니다.', 0xffb41e, (K, m) => {
      K.puff(rr(1.5, 1.5, .25), m, .7, .16, 0, 1.3, -.1); const gl = shiny(0x9ad8f0), d = M({ color: 0x2a2a30, roughness: .8 }); K.puff(rr(1.3, .62, .12), gl, .04, .03, 0, 1.68, .42); K.box(.05, .62, .1, m, 0, 1.68, .45);
      K.face(m, { y: 1.68, z: .46, k: .86, gap: .36, mood: 'none', cheek: false }); K.tube([[-.34, 1.14, .5], [0, 1.0, .53], [.34, 1.14, .5]], .045, BK); for (const q of S) { K.s(.15, glow(0xfff4c8), q * .58, 1.06, .46, [1, 1, .4]); K.tor(.16, .035, GOLD, q * .58, 1.06, .48); K.s(.09, glow(0xff4a3a), q * .55, 2.2, .3); K.c(.24, .24, .24, d, q * .56, .34, .25, [0, 0, H]); K.s(.1, PK, q * .46, 1.28, .5, [1.3, .7, .3]); }
      K.box(1.5, .12, .14, d, 0, .62, .5); for (let i = 0; i < 6; i++) K.box(.035, .22, .03, d, -.2 + i * .08, .82, .5); const st = K.grp(-.95, 1.3, .3); K.c(.25, .25, .04, shiny(0xd8302e), -.2, 0, 0, [H, 0, 0], st); K.box(.26, .06, .03, WH, -.2, 0, .03, null, st); K.sway(st, 'y', .5, 1.6);
    }],
    ['잠수함', '바다가 없어도 잠수합니다. 전화도 안 받습니다.', 0x2fa7b0, (K, m) => {
      const o = shiny(0xff8a4a); K.s(.98, m, 0, 1.1, 0, [1.12, .82, .9]); K.tor(.82, .05, GOLD, 0, 1.1, 0, [0, H, 0]).scale.set(.95, 1, 1); K.c(.34, .42, .42, m, 0, 1.96, -.05); K.tor(.34, .05, GOLD, 0, 2.16, -.05, [H, 0, 0]);
      const p = K.grp(0, 2.15, -.05); K.tube([[0, 0, 0], [0, .38, 0], [0, .46, .06], [0, .46, .22]], .06, GOLD, p); K.s(.07, glow(0xbff4ff), 0, .46, .25, null, p); K.sway(p, 'y', .9, 1.1);
      K.face(m, { y: 1.28, z: .76, gap: .34, bend: .24 }); for (const q of S) { K.tor(.15, .035, GOLD, q * .8, 1.1, .54, [0, q * .75, 0]); K.s(.13, glow(0xffe9a0), q * .79, 1.1, .52, [1, 1, .5]); } const pr = K.grp(1.18, 1.05, 0); K.s(.09, GOLD, 0, 0, 0, null, pr); for (let i = 0; i < 3; i++) K.s(.2, GOLD, 0, cos(i * 2.09) * .2, sin(i * 2.09) * .2, [.2, 1, .5], pr).rotation.x = i * 2.09; K.spin(pr, 'x', 5);
      const r = K.grp(0, .75, 0); for (let i = 0; i < 4; i++) { const f = K.grp(cos(i * 1.57) * 1.25, i % 2 * .5, sin(i * 1.57) * 1.0, r); f.rotation.y = -i * 1.57 - H; K.s(.13, o, 0, 0, 0, [1.4, 1, .5], f); K.cone(.1, .14, o, -.2, 0, 0, [0, 0, -H], f); } K.spin(r, 'y', -.6);
    }],
    ['해적선', '보물 지도가 있습니다. X 표시는 당신 자리입니다.', 0xa8642e, (K, m) => {
      const s = new THREE.Shape(); s.moveTo(-1.02, 1.02); s.quadraticCurveTo(-.9, .32, -.42, .28); s.lineTo(.42, .28); s.quadraticCurveTo(.9, .32, 1.02, 1.02); s.lineTo(.62, .86); s.lineTo(-.62, .86); s.closePath(); K.puff(s, m, .5, .12, 0, 0, 0);
      for (const y of [.45, .66]) K.box(1.35 + (y - .45) * 1.3, .035, .03, GOLD, 0, y, .4); for (let i = 0; i < 3; i++) { K.c(.1, .1, .12, BK, -.42 + i * .42, .56, .4, [H, 0, 0]); K.tor(.1, .025, GOLD, -.42 + i * .42, .56, .46); }
      K.c(.045, .05, 1.7, BROWN, 0, 1.68, 0); const w = shiny(0xfff2d8); wear(w, stripes('sail', '#fff2d8', '#e8c8b0', 10), 0x1a1408); const sl = K.grp(0, 1.58, .06); K.s(.68, w, 0, 0, 0, [1.12, .78, .32], sl); K.face(w, { y: .1, z: .2, k: .8, gap: .32, bend: .12, p: sl }); K.sway(sl, 'y', .1, 1.6); for (const y of [1.06, 2.12]) K.c(.035, .035, 1.25, BROWN, 0, y, .04, [0, 0, H]);
      const f = K.grp(0, 2.3, 0); K.puff(rr(.5, .3, .03), BK, .01, .015, .28, .1, 0, f); for (const q of S) K.s(.03, WH, .28 + q * .07, .14, .03, null, f); K.tube([[.2, .05, .03], [.28, .02, .03], [.36, .05, .03]], .014, WH, f); K.sway(f, 'y', .4, 3);
      const b = shiny(0x4ab0e8, { opacity: .9 }); for (let i = 0; i < 9; i++) { const g = K.grp(0, .2, 0); K.s(.22, b, -.96 + i * .24, 0, .32 + i % 2 * .12, [1, .6, 1], g); K.sway(g, 'z', .05, 2.5, i); }
    }],
    ['유니콘', '믿으면 보입니다. 안 믿어도 저기 있습니다.', 0xfdf0ff, (K, m) => {
      const p = shiny(0xffc0dc); K.s(.6, m, 0, .88, -.2, [1, .92, 1.1]); for (const q of S) for (const z of [.18, -.55]) { K.cap(.13, .24, m, q * .33, .32, z); K.c(.14, .15, .12, GOLD, q * .33, .1, z); }
      K.cap(.28, .35, m, 0, 1.3, .1, [.3, 0, 0]); K.s(.5, m, 0, 1.78, .22, [.95, 1, 1]); K.s(.33, p, 0, 1.58, .58, [1.05, .72, .8]); for (const q of S) { K.s(.03, BK, q * .1, 1.62, .84); K.cone(.11, .28, m, q * .3, 2.26, .15, [0, 0, -q * .25]); }
      for (let i = 0; i < 6; i++) K.tor(.115 - i * .016, .035, i % 2 ? GOLD : WH, 0, 2.25 + i * .09, .42 + i * .02, [H, 0, 0]); K.cone(.1, .62, GOLD, 0, 2.5, .47, [.2, 0, 0]);
      RB.forEach((c, i) => { const g = K.grp(0, 2.25 - i * .22, -.1 - i * .03), h = shiny(c); K.s(.2, h, -.24 - i * .03, 0, 0, null, g); K.s(.18, h, .24 + i * .03, -.05, -.05, null, g); K.sway(g, 'z', .1, 2, i * .6); const t = K.grp(.3, .95, -.75); K.tube([[0, 0, 0], [.35 + i * .04, .3 - i * .05, -.02], [.62, .0 - i * .07, 0], [.72 + i * .02, -.4 - i * .03, .05]], .055, h, t); K.sway(t, 'z', .12, 2.2, i * .2); });
      K.face(m, { y: 1.86, z: .6, k: .66, gap: .36, mood: 'none', drop: .32 });
    }],
    ['증기 기관차', '다음 역은 없습니다. 이번 역도 방금 지나쳤습니다.', 0xc8342e, (K, m) => {
      const d = M({ color: 0x2e323c, roughness: .5, metalness: .4 }); K.c(.7, .7, 1.1, d, 0, 1.25, -.25, [H, 0, 0]); K.c(.76, .76, .14, m, 0, 1.25, .32, [H, 0, 0]); K.tor(.74, .06, GOLD, 0, 1.25, .4); K.s(.64, m, 0, 1.25, .34, [1, 1, .22]); K.face(m, { y: 1.36, z: .46, k: .86, gap: .32, bend: .04 });
      K.box(1.3, .75, .5, m, 0, 1.5, -.85); K.box(1.5, .1, .7, GOLD, 0, 1.92, -.85); K.lathe([[.16, 1.8], [.16, 2.1], [.28, 2.3], [.28, 2.36]], d); K.tor(.28, .04, GOLD, 0, 2.35, 0, [H, 0, 0]); for (let i = 0; i < 4; i++) { const g = K.grp(0, 2.35, 0); K.s(.14 + i * .05, shiny(0xf8f4ee, { opacity: .85 }), .1 + i * .2, .12 + i * .1, -.05, null, g); K.sway(g, 'z', .12, 2.4, i); }
      K.box(1.5, .14, .2, d, 0, .58, .35); for (let i = 0; i < 7; i++) K.tube([[(i - 3) * .2, .56, .42], [(i - 3) * .12, .12, .72]], .035, GOLD); for (const q of S) for (const z of [.05, -.6]) { const w = K.grp(q * .68, .42, z); K.c(.3, .3, .12, m, 0, 0, 0, [0, 0, H], w); K.tor(.3, .04, GOLD, q * .06, 0, 0, [0, H, 0], TAU, w); K.box(.14, .5, .05, GOLD, 0, 0, 0, null, w); K.spin(w, 'x', 2.5); } K.s(.14, glow(0xfff2b0), 0, 2.0, .42, [1, 1, .6]); K.tor(.15, .035, GOLD, 0, 2.0, .45);
    }],
    ['무지개', '끝에 황금이 있습니다. 단장이 먼저 다녀갔습니다.', 0xfafcff, (K, m) => {
      RB.forEach((c, i) => K.tor(1.08 - i * .125, .07, foil(c), 0, .95, -i * .012, null, PI)); const cl = (x, k, f) => { const g = K.grp(x, .62, .12); for (const [a, b, r] of [[0, .05, .34], [-.3, -.05, .25], [.3, -.05, .25], [-.12, .22, .24], [.16, .2, .22], [0, -.15, .28]]) K.s(r * k, m, a * k, b * k, 0, null, g); K.face(m, { y: .08, z: .3 * k, k: .46 * k, gap: .3, mood: f, p: g }); K.sway(g, 'z', .07, 1.8, x); };
      cl(-.84, 1.12, 'smile'); cl(.84, 1.12, 'sleep'); const p = K.grp(0, .38, .2); K.s(.34, BK, 0, .05, 0, [1, .85, 1], p); K.tor(.27, .06, BK, 0, .28, 0, [H, 0, 0], TAU, p); for (let i = 0; i < 14; i++) K.c(.1, .1, .03, GOLD, cos(i * 2.4) * .18 * (i / 14), .3 + (14 - i) * .016, sin(i * 2.4) * .18, [.5 * sin(i), 0, .5 * cos(i * 2)], p); K.sway(p, 'z', .06, 2.4);
      for (let i = 0; i < 5; i++) { const s = K.grp(0, 1.2, .1); K.puff(starShape(5, .1, .045), GOLD, .02, .03, -.5 + i * .25, .05 + i % 2 * .2, 0, s); K.sway(s, 'z', .1, 2, i); }
    }],
    ['호두까기 병정', '호두는 이미 깠습니다. 다음 명령을 기다립니다.', 0xd8323a, (K, m) => {
      const b = shiny(0x2f5ab0), f = shiny(0xffdcb8); K.box(.95, .12, .6, BROWN, 0, .07, 0); for (const q of S) { K.cap(.17, .4, b, q * .22, .46, 0); K.s(.19, BK, q * .22, .2, .07, [1, .7, 1.3]); } K.c(.46, .4, .7, m, 0, 1.05, 0); K.c(.47, .47, .1, GOLD, 0, .76, 0); for (let i = 0; i < 3; i++) { K.s(.045, GOLD, 0, 1.3 - i * .17, .45); K.box(.4, .035, .03, GOLD, 0, 1.3 - i * .17, .43); }
      for (const q of S) { K.s(.2, GOLD, q * .5, 1.36, 0, [1.1, .45, 1]); const a = K.grp(q * .56, 1.3, 0); K.cap(.12, .42, m, q * .04, -.28, 0, [0, 0, q * .12], a); K.s(.13, WH, q * .08, -.58, .02, null, a); K.sway(a, 'x', .5, 2.6, q > 0 ? 0 : PI); }
      K.s(.42, f, 0, 1.72, 0, [1, .95, .95]); for (let i = 0; i < 9; i++) K.s(.13, WH, (i - 4) * .1, 1.44 - Math.abs(Math.abs(i - 4) - 4) * -.02 - .03, .32 - Math.abs(i - 4) * .03); K.face(f, { y: 1.8, z: .36, k: .56, gap: .3, drop: .3, bend: .2, w: .3 }); K.c(.42, .4, .62, BK, 0, 2.27, 0); K.c(.44, .44, .07, GOLD, 0, 2.0, 0); K.s(.44, BK, 0, 2.0, .18, [.85, .12, 1]); K.puff(starShape(5, .15, .07), GOLD, .02, .03, 0, 2.28, .43); K.cap(.07, .24, m, 0, 2.7, .1);
      const k = K.grp(0, 1.1, -.5); K.c(.03, .03, .3, GOLD, 0, 0, 0, [H, 0, 0], k); for (const q of S) K.tor(.13, .04, GOLD, q * .15, 0, -.16, null, TAU, k); K.spin(k, 'z', 1.2);
    }],
    ['생일 케이크', '누구 생일인지 아무도 모릅니다. 초는 계속 늘어납니다.', 0xff9cc4, (K, m) => {
      const w = shiny(0xfff8ee), ch = shiny(0x7a4428), r = shiny(0xe0304a); K.c(1.1, 1.1, .06, WH, 0, .28, 0); K.c(.98, .98, .62, m, 0, .62, 0); K.c(.7, .7, .55, w, 0, 1.2, 0); K.c(.44, .44, .42, m, 0, 1.66, 0);
      for (const [R, y, n, mt] of [[.98, .92, 20, w], [.7, 1.46, 15, ch], [.44, 1.86, 10, w]]) { K.tor(R - .03, .07, mt, 0, y, 0, [H, 0, 0]); for (let i = 0; i < n; i++) { const a = i / n * TAU; K.cap(.055, .06 + i * 7 % 4 * .05, mt, cos(a) * (R + .01), y - .09 - i * 7 % 4 * .025, sin(a) * (R + .01)); } } for (let i = 0; i < 12; i++) K.s(.09, i % 2 ? r : w, cos(i * .5236) * .84, .98, sin(i * .5236) * .84);
      for (let i = 0; i < 7; i++) { const a = i * .898, x = i ? cos(a) * .3 : 0, z = i ? sin(a) * .3 : 0; K.c(.035, .035, .34, shiny(RB[i % 6]), x, 2.04, z); const f = K.grp(x, 2.24, z); K.s(.055, glow(0xffb03a), 0, .05, 0, [1, 1.8, 1], f); K.sway(f, 'z', .25, 7, i); } K.face(m, { y: .76, z: .94, k: .72, gap: .34, drop: .34, bend: .12 }); K.face(w, { y: 1.27, z: .67, k: .42, gap: .3, mood: 'sleep' });
    }],
    ['깜짝 상자', '깜짝 놀라 주세요. 연습을 많이 했습니다.', 0x3f70dc, (K, m) => {
      const r = shiny(0xe8403a), y = shiny(0xffce3a), f = shiny(0xffe6c8); K.puff(rr(1.1, .8, .08), m, .9, .08, 0, .52, 0); for (const q of S) { K.box(.08, .96, 1.1, GOLD, q * .58, .52, 0); } K.puff(starShape(5, .3, .14), y, .03, .04, 0, .52, .56); const lid = K.box(1.24, .08, 1.1, r, 0, 1.25, -.66, [-1.25, 0, 0]); lid.castShadow = true;
      const h = K.grp(.66, .6, .1); K.c(.035, .035, .2, GOLD, .08, 0, 0, [0, 0, H], h); K.box(.04, .3, .05, GOLD, .18, .12, 0, null, h); K.s(.08, r, .24, .27, 0, null, h); K.spin(h, 'x', 2); const s = K.grp(0, .95, 0); for (let i = 0; i < 6; i++) K.tor(.27, .045, i % 2 ? WH : r, 0, i * .1, 0, [H + .12 * (i % 2 ? 1 : -1), 0, 0], TAU, s);
      const g = K.grp(0, .6, 0, s); K.s(.46, f, 0, .36, 0, [1, .95, .95], g); K.face(f, { y: .44, z: .4, k: .62, gap: .3, p: g }); K.s(.08, r, 0, .36, .47, null, g); for (let i = 0; i < 10; i++) K.cone(.11, .2, i % 2 ? y : m, cos(i * .628) * .32, .0, sin(i * .628) * .32, [0, 0, -cos(i * .628) * 1.9], g); K.s(.43, m, 0, .6, -.06, [1, .55, .95], g); [[-1, r], [0, y], [1, r]].forEach(([q, c]) => { K.tube([[q * .15, .7, 0], [q * .38, 1.0 + (q ? 0 : .12), 0], [q * .68, .88 + (q ? 0 : .3), .02]], .1, q ? c : m, g); K.s(.09, GOLD, q * .72, .86 + (q ? 0 : .34), .02, null, g); }); K.sway(s, 'z', .14, 3.2); K.sway(s, 'x', .08, 4.1);
    }],
    ['사자', '으르렁 연습 중입니다. 아직은 하품에 가깝습니다.', 0xf2b04a, (K, m) => {
      const o = shiny(0xd8602a), o2 = shiny(0xf08a3a), c = shiny(0xfff0d0); const r = K.grp(0, 1.5, -.1); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; K.cap(.2, .34, i % 2 ? o : o2, cos(a) * .8, sin(a) * .8, i % 2 * .1 - .05, [0, 0, a - H], r); } K.sway(r, 'z', .05, 1.6); K.s(.72, o, 0, 1.5, -.12, [1, 1, .6]);
      K.s(.66, m, 0, 1.5, .12, [1, .95, .9]); for (const q of S) { K.s(.18, m, q * .5, 2.02, .12, [1, 1, .55]); K.s(.1, PK, q * .5, 2.01, .2, [1, 1, .5]); K.s(.2, c, q * .14, 1.3, .66, [1, .8, .8]); for (const y of [0, .07]) K.tube([[q * .24, 1.32 + y, .78], [q * .58, 1.3 + y * 1.8, .72]], .01, BK); K.cap(.17, .16, m, q * .34, .3, .24); K.s(.2, c, q * .34, .16, .38, [1, .6, 1.2]); }
      K.s(.5, m, 0, .62, -.02, [1, .9, .9]); K.s(.09, BK, 0, 1.43, .84, [1.3, .9, .8]); K.face(m, { y: 1.66, z: .62, k: .74, gap: .32, mood: 'none', drop: .3 }); K.s(.1, PK, 0, 1.15, .7, [1, .8, .6]); const t = K.grp(.45, .5, -.2); K.tube([[0, 0, 0], [.35, .05, 0], [.55, .35, 0]], .05, m, t); K.s(.14, o, .56, .42, 0, null, t); K.sway(t, 'z', .3, 2.4); K.lathe([[.3, 2.2], [.34, 2.42]], GOLD).material.side = 2; for (let i = 0; i < 7; i++) K.cone(.07, .18, GOLD, cos(i * .898) * .33, 2.48, sin(i * .898) * .33);
    }],
    ['마트료시카', '안에 하나 더 있습니다. 그 안은 저희도 모릅니다.', 0x2f9a8a, (K, m) => {
      const f = shiny(0xffe4cc), r = shiny(0xe0405a), y = shiny(0xffce4a), hair = M({ color: 0x6a3a22, roughness: .6 }); const doll = (p, a, b, k, mood) => { K.lathe([[.001, .05], [.55, .07], [.74, .4], [.76, .75], [.6, 1.15], [.48, 1.38], [.55, 1.68], [.48, 2.02], [.25, 2.26], [.001, 2.33]], a, 0, p); K.s(.4, f, 0, 1.72, .2, [.98, 1, .86], p); for (const q of S) K.s(.2, hair, q * .17, 2.0, .36, [1.15, .6, .6], p).rotation.z = -q * .4; K.face(f, { y: 1.78, z: .5, k: .52, gap: .3, mood, p }); K.s(.52, b, 0, .68, .32, [.92, 1.02, .75], p); for (let i = 0; i < 6; i++) K.s(.12, WH, cos(i * 1.047) * .17, .74 + sin(i * 1.047) * .17, .7, [1, 1, .4], p); K.s(.1, y, 0, .74, .74, [1, 1, .5], p); for (const q of S) { K.s(.12, a, q * .15, 1.33, .45, [1.2, .7, .6], p); K.s(.11, shiny(0x5ab85a), q * .22, .44, .66, [1.3, .55, .4], p); } p.scale.setScalar(k); };
      doll(K.grp(0, .02, -.15), m, r, 1, 'smile'); const a = K.grp(-.82, 0, .45), b = K.grp(.8, 0, .5); doll(a, r, y, .5, 'dot'); doll(b, shiny(0xf0a02a), shiny(0x4a7ad8), .36, 'o'); K.sway(a, 'z', .09, 2.4); K.sway(b, 'z', .13, 3.1, 1);
    }],
    ['공작새', '꼬리를 펴는 데 세 시간 걸렸습니다. 박수 부탁드립니다.', 0x1f86d0, (K, m) => {
      const g = foil(0x1fa87a), g2 = foil(0x3ac0a0), f = K.grp(0, .75, -.25); for (const [n, R, k] of [[13, 1.4, 1], [10, 1.0, .85]]) for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 3.3, x = sin(a), y = cos(a), q = K.grp(0, 0, R > 1.2 ? -.06 : .04, f); q.rotation.z = -a; K.s(.3 * k, i % 2 ? g : g2, 0, R * .62, 0, [.62, 2.1, .18], q); K.s(.18 * k, GOLD, 0, R * .9, .05, [1, 1.15, .25], q); K.s(.12 * k, shiny(0x2a3ad0), 0, R * .88, .09, [1, 1.1, .3], q); K.s(.05 * k, glow(0xbff4ff), 0, R * .88, .13, null, q); } K.sway(f, 'z', .05, 1.5);
      K.s(.5, m, 0, .72, .1, [.95, 1.1, .95]); K.cap(.2, .45, m, 0, 1.25, .28, [-.1, 0, 0]); K.s(.34, m, 0, 1.68, .32); K.cone(.09, .22, GOLD, 0, 1.6, .72, [H, 0, 0]); for (let i = 0; i < 5; i++) { const a = (i - 2) * .28; K.tube([[0, 1.95, .28], [sin(a) * .28, 1.95 + cos(a) * .28, .28]], .014, GOLD); K.s(.05, glow(0x7af0e0), sin(a) * .31, 1.95 + cos(a) * .31, .28); }
      K.face(m, { y: 1.74, z: .56, k: .52, gap: .3, mood: 'none', drop: .3 }); for (const q of S) { K.c(.03, .03, .3, GOLD, q * .18, .18, .12); K.s(.11, GOLD, q * .18, .05, .2, [1, .35, 1.5]); K.s(.3, foil(0x2a5ae0), q * .46, .75, .1, [.4, 1, .9]); }
    }, foil],
    ['나비', '날갯짓 한 번에 어딘가 천막이 날아갑니다.', 0xb478f4, (K, m) => {
      const d = shiny(0x4a3068), y = shiny(0xffd84a), p = shiny(0xff8ac0); for (const q of S) { const w = K.grp(q * .14, 1.3, -.05), u = new THREE.Shape(); u.moveTo(0, 0); u.bezierCurveTo(q * .2, .9, q * 1.0, 1.15, q * 1.02, .62); u.bezierCurveTo(q * 1.02, .2, q * .6, -.02, 0, -.1); const l = new THREE.Shape(); l.moveTo(0, -.05); l.bezierCurveTo(q * .6, -.05, q * .95, -.35, q * .72, -.78); l.bezierCurveTo(q * .5, -1.1, q * .1, -.8, 0, -.2); K.puff(u, m, .06, .07, 0, .04, 0, w); K.puff(l, p, .06, .07, 0, -.05, 0, w); for (const [x, yy, r, c] of [[.68, .62, .2, y], [.38, .36, .13, WH], [.88, .38, .09, WH], [.5, -.48, .17, y], [.3, -.25, .09, WH], [.55, -.8, .08, WH]]) for (const z of S) K.s(r, c, q * x, yy, z * .09, [1, 1, .25], w); K.sway(w, 'y', .5, 3.4, q > 0 ? 0 : PI); K.tube([[q * .1, 2.0, .1], [q * .2, 2.35, .14], [q * .42, 2.48, .18], [q * .44, 2.34, .18]], .022, d); K.s(.06, y, q * .44, 2.34, .18); }
      K.cap(.2, .85, d, 0, 1.0, .05); for (let i = 0; i < 4; i++) K.tor(.195, .035, y, 0, .6 + i * .18, .05, [H, 0, 0]); K.s(.38, shiny(0xffe2c8), 0, 1.75, .12); K.face(shiny(0xffe2c8), { y: 1.82, z: .42, k: .54, gap: .3 }); K.s(.36, d, 0, 1.88, .02, [1.02, .75, .95]);
    }],
    ['불꽃놀이', '터진 게 아닙니다. 피어난 겁니다. 아마도요.', 0x4a3ac0, (K, m) => {
      const C = [0xff5a7a, 0xffd84a, 0x5ae0f0, 0x8af06a, 0xff9af0]; [[10, 1.32, -.12, .16], [10, .98, .02, -.2]].forEach(([n, R, z, v], j) => { const r = K.grp(0, 1.3, z); for (let i = 0; i < n; i++) { const a = (i + j / 2) / n * TAU, c = C[(i + j * 2) % 5], g = glow(c), q = .2; for (let k = 0; k < 7; k++) { const t = .42 + k / 7 * .5, b = a + q * t * t; K.s(.018 + k * .006, g, cos(b) * R * t, sin(b) * R * t, 0, null, r); } const b = a + q; K.puff(starShape(5, j ? .11 : .15, j ? .05 : .065), g, .01, .015, cos(b) * R, sin(b) * R, 0, r).rotation.z = b; } K.spin(r, 'z', v); });
      K.s(.5, m, 0, 1.3, 0); for (let i = 0; i < 24; i++) { const y = 1 - (i + .5) / 12, r = Math.sqrt(1 - y * y), a = i * 2.4; if (sin(a) * r > .55) continue; K.puff(starShape(5, .075, .035), glow(C[i % 5]), .005, .01, cos(a) * r * .51, 1.3 + y * .51, sin(a) * r * .51).lookAt(0, 1.3 + y * 2, sin(a) * 2); } K.face(m, { y: 1.4, z: .43, k: .64, gap: .32, bend: .26 }); K.cone(.13, .4, GOLD, 0, .62, 0, [PI, 0, 0]);
    }],
    ['우주비행사', '지구가 그립답니다. 자릿세는 안 그립답니다.', 0xf4f6fb, (K, m) => {
      const o = shiny(0xff8a3a), b = shiny(0x3a6ad0), f = shiny(0xffd8b0), gr = M({ color: 0x8a92a4, roughness: .5, metalness: .4 }); K.box(.85, .85, .4, gr, 0, 1.02, -.5); K.s(.56, m, 0, .95, 0, [1, 1.05, .85]); K.s(.68, m, 0, 1.78, 0, [1.05, .96, .95]); K.tor(.42, .07, o, 0, 1.3, 0, [H, 0, 0]);
      K.s(.53, M({ color: 0x24305a, roughness: .4 }), 0, 1.78, .27, [1.08, .88, .86]); K.s(.44, f, 0, 1.74, .42, [1, .84, .8]); K.face(f, { y: 1.82, z: .72, k: .56, gap: .32, bend: .18 }); K.tor(.52, .06, GOLD, 0, 1.78, .4).scale.set(1.06, .88, 1); for (const q of S) { K.c(.14, .14, .12, o, q * .72, 1.78, 0, [0, 0, H]); const a = K.grp(q * .5, 1.18, 0); K.cap(.17, .3, m, q * .2, q > 0 ? .18 : -.2, .05, [0, 0, q > 0 ? -.8 : -.6], a); K.s(.19, o, q * .44, q > 0 ? .4 : -.38, .08, null, a); K.sway(a, 'z', .25, 2.2, q); K.cap(.2, .2, m, q * .26, .38, .04); K.s(.22, o, q * .26, .18, .12, [1, .6, 1.3]); }
      K.box(.46, .3, .1, gr, 0, 1.0, .46); for (let i = 0; i < 3; i++) K.s(.045, glow([0xff5a5a, 0xffe04a, 0x5af08a][i]), -.13 + i * .13, 1.06, .53); K.box(.34, .05, .03, b, 0, .93, .52); K.c(.015, .015, .4, gr, .45, 2.5, -.1, [0, 0, -.2]); K.s(.06, glow(0xff5a5a), .5, 2.7, -.1);
      const st = K.grp(0, 1.3, 0); for (let i = 0; i < 6; i++) K.puff(starShape(5, .09, .04), GOLD, .01, .02, cos(i * 1.047) * 1.2, sin(i * 2) * .5, sin(i * 1.047) * 1.0, st); K.spin(st, 'y', .5);
    }],
    ['혜성', '76년마다 옵니다. 이번엔 길을 잘못 들었습니다.', 0x5ac8ff, (K, m) => {
      const t = K.grp(-.18, 1.05, -.1); [[0xffffff, 0, .17], [0x8af0ff, .22, .14], [0x7a9aff, -.22, .14], [0xc88aff, .42, .11], [0xffa0e0, -.42, .11]].forEach(([c, o, r], i) => { const g = K.grp(0, 0, 0, t), mt = shiny(c, { emissiveIntensity: .35 }); K.tube([[o * .7, -o * .7, 0], [.5 + o * .8, .55 - o * .8, -.05], [.95 + o * .5, 1.1 - o * .5, 0], [1.2 - Math.abs(o) * .5 + o * .3, 1.5 - Math.abs(o) * .5 - o * .3, .08]], r, mt, g); K.s(r, mt, 1.2 - Math.abs(o) * .5 + o * .3, 1.5 - Math.abs(o) * .5 - o * .3, .08, null, g); K.sway(g, 'z', .05, 4, i); });
      K.s(.72, m, -.22, 1.0, .1); for (const [a, b, r] of [[-.5, .42, .14], [.42, -.42, .12], [-.45, -.45, .1], [.0, .6, .1]]) K.s(r, shiny(0x3a9ae0), -.22 + a, 1.0 + b, .1 + Math.sqrt(Math.max(.02, .5 - a * a - b * b)), [1, 1, .4]); K.face(m, { x: -.24, y: 1.14, z: .74, k: .84, gap: .32, mood: 'o' });
      for (let i = 0; i < 10; i++) { const s = K.grp(0, 1.2, 0); K.puff(starShape(4, .1 - i % 3 * .02, .03), glow(i % 2 ? 0xffe9a0 : 0xbff4ff), .005, .008, -.9 + i * .22, .9 - i * 7 % 10 * .17, .35, s); K.sway(s, 'z', .08, 2.5, i); }
    }],
    ['지구', '모두가 타고 있습니다. 꼭지를 놓지 마세요.', 0x2f86e0, (K, m) => {
      wear(m, pic('earth', 512, 256, (g, w, h) => { g.fillStyle = '#2f86e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#58b85a'; for (const [x, y, a, b, r] of [[60, 80, 48, 34, .4], [95, 160, 26, 48, .2], [240, 70, 40, 22, 0], [260, 140, 34, 48, .1], [360, 80, 74, 36, .1], [420, 175, 30, 20, .2], [165, 110, 12, 9, 0], [480, 110, 16, 30, .5]]) { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); } g.fillStyle = '#f4fbff'; g.fillRect(0, 0, w, 18); g.fillRect(0, h - 18, w, 18); }), 0x081828);
      const e = K.grp(0, 1.25, 0); K.s(.9, m, 0, 0, 0, null, e); K.spin(e, 'y', .22); const c = shiny(0xffffff, { opacity: .92 }), cg = K.grp(0, 1.25, 0); for (let i = 0; i < 7; i++) { const a = i * .898, y = i % 2 ? .6 : -.52, R = Math.sqrt(.9 - y * y); for (let j = 0; j < 3; j++) K.s(.13 - j * .02, c, cos(a + j * .15) * R, y + j % 2 * .05, sin(a + j * .15) * R, [1.2, .6, .8], cg); } K.spin(cg, 'y', -.3);
      K.face(shiny(0x58b85a), { y: 1.42, z: .82, gap: .34, k: .95, bend: .25 }); const o = K.grp(0, 1.25, 0); o.rotation.z = .3; const mo = K.grp(0, 0, 0, o); K.s(.18, shiny(0xfff0c0), 1.2, 0, 0, null, mo); for (const [x, y] of [[1.15, .06], [1.24, -.05]]) K.s(.045, shiny(0xd8c088), x, y, .15, null, mo); K.spin(mo, 'y', .9);
      const u = shiny(0xffffff); wear(u, stripes('usam', '#fff6e8', '#d8303a', 12), 0x180808); K.c(.52, .52, .05, shiny(0x2f4ab0), 0, 2.1, 0); K.c(.36, .33, .48, u, 0, 2.36, 0); K.c(.345, .34, .13, shiny(0x2f4ab0), 0, 2.19, 0); for (let i = 0; i < 9; i++) K.puff(starShape(5, .05, .022), WH, .005, .008, sin(i * .698) * .35, 2.19, cos(i * .698) * .35).rotation.y = i * .698;
    }],
    ['은하', '별이 천억 개입니다. 하나는 당신 이름으로 체납 중입니다.', 0x7a54e8, (K, m) => {
      const g = K.grp(0, 1.25, -.1); g.rotation.set(1.05, 0, .22); const d = K.grp(0, 0, 0, g), C = [0xffffff, 0xffd8f4, 0x9af0ff, 0xc8a8ff, 0xffe9a0, 0xff9ad0]; const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.028, 8, 6), new THREE.MeshBasicMaterial(), 420), o = new THREE.Object3D(), cc = new THREE.Color(); for (let i = 0; i < 420; i++) { const t = (i % 140) / 140, a = (i / 140 | 0) * 2.094 + t * 4.6 + sin(i * 12.9) * .22, R = .5 + t * .85, q = sin(i * 78.2) * .09; o.position.set(cos(a) * (R + q), sin(a) * (R + q), sin(i * 37.7) * .07); o.scale.setScalar(.5 + (i * 7 % 10) * .11); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, cc.set(C[i * 5 % 6])); } d.add(im);
      for (let k = 0; k < 3; k++) { const p = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = k * 2.094 + t * 4.6, R = .5 + t * .82; p.push([cos(a) * R, sin(a) * R, 0]); } K.tube(p, .055, shiny([0xa070ff, 0xff7ac8, 0x5ab8ff][k], { emissiveIntensity: .5, opacity: .75 }), d); } K.spin(d, 'z', -.35);
      K.s(.55, m, 0, 1.28, .05); K.face(m, { y: 1.38, z: .5, k: .72, gap: .32, bend: .28 }); for (const [x, y, c] of [[-.85, 2.15, 0xffb04a], [.9, .45, 0x5ad0a0], [.75, 2.2, 0xff7a9a]]) { const p = K.grp(0, 1.25, .1); K.s(.14, shiny(c), x, y - 1.25, 0, null, p); K.sway(p, 'z', .12, 1.2, x * 3); } K.tor(.2, .02, GOLD, -.85, 2.15, .1, [1.2, .3, 0]);
    }],
    ['하늘을 나는 카니발', '마지막 풍선입니다. <b>유원지가 통째로 떠오릅니다. 이제 여기 주인은 당신입니다.</b>', 0xffb42a, (K, m) => {
      K.s(.76, m, 0, 1.0, 0, [1.05, 1.08, 1]); K.face(m, { y: 1.18, z: .66, k: .96, gap: .32 }); K.tor(.8, .035, GOLD, 0, .68, 0, [H, 0, 0]); for (let i = 0; i < 16; i++) K.s(.04, glow(i % 2 ? 0xffe9a0 : 0xff8ab0), cos(i * .3927) * .8, .62, sin(i * .3927) * .8);
      const t = M({ map: stripes('ftent', '#fff0cc', '#2f8f88', 14), roughness: .7 }), t2 = M({ map: stripes('ftent2', '#fff0cc', '#d8402e', 12), roughness: .7 }); K.c(.7, .56, .1, shiny(0xd8402e), 0, 1.8, .08); K.tor(.7, .04, GOLD, 0, 1.85, .08, [H, 0, 0]); for (let i = 0; i < 14; i++) K.s(.035, glow(i % 2 ? 0xffe9a0 : 0x8af0ff), sin(i * .449) * .7, 1.79, .08 + cos(i * .449) * .7);
      K.c(.27, .27, .36, t2, 0, 2.05, .4); K.cone(.38, .42, t2, 0, 2.43, .4); K.box(.1, .22, .02, BK, 0, 1.99, .67); flag(K, 0, 2.6, .4, 0xffd24a); K.c(.17, .17, .26, t, .48, 2.0, .3); K.cone(.25, .3, t, .48, 2.28, .3); flag(K, .48, 2.4, .3, 0xe8485a).scale.setScalar(.7);
      const w = K.grp(-.48, 2.42, .2); K.tor(.38, .03, shiny(0xe8485a), 0, 0, 0, null, TAU, w); K.tor(.2, .015, GOLD, 0, 0, 0, null, TAU, w); for (let i = 0; i < 8; i++) { const a = i * .785; K.c(.01, .01, .38, WH, cos(a) * .19, sin(a) * .19, 0, [0, 0, a - H], w); K.s(.065, shiny(RB[i % 6]), cos(a) * .38, sin(a) * .38, .02, null, w); } K.spin(w, 'z', .7); for (const q of S) K.tube([[-.48, 2.42, .2], [-.48 + q * .2, 1.86, .24]], .025, GOLD);
      const r = K.grp(0, .5, 0); for (let i = 0; i < 9; i++) { const a = i * .698, b = K.grp(cos(a) * 1.12, sin(i * 2) * .1, sin(a) * .95, r), c = shiny(RB[i % 6]); K.s(.12, c, 0, 0, 0, [1, 1.18, 1], b); K.cone(.035, .05, c, 0, -.155, 0, null, b); K.tube([[0, -.2, 0], [.02, -.34, .01], [-.02, -.46, 0]], .006, CR, b); } K.spin(r, 'y', .4);
      for (const q of S) { const a = K.grp(q * .74, .95, .15); K.s(.14, WH, q * .2, .22, .15, null, a); K.tube([[0, 0, 0], [q * .14, .06, .08], [q * .19, .18, .14]], .045, m, a); K.sway(a, 'z', .35, 3.4, q); } for (let i = 0; i < 8; i++) { const s = K.grp(0, 1.3, -.2); K.puff(starShape(5, .09, .04), GOLD, .01, .02, cos(i * .785) * 1.25, sin(i * .785) * 1.2, 0, s); K.sway(s, 'z', .1, 1.5, i); }
    }],
  ];
};
