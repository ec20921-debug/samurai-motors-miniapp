'use strict';
// 1台終わるごとの、ひとくちカーケア（2択・飛ばせる）。正解すると次の車のゲージが半分から始まる。点数には入れない
const Quiz = {
  N: 6,
  show(more, win) {
    const $ = i => document.getElementById(i); let k = 0; k = (+Save.get('quiz') || 0) % this.N;
    const [q, ok, ng, why] = T('q' + (k + 1)).split('|'), box = $('qo'); $('qq').textContent = q; $('qw').textContent = ''; box.textContent = ''; $('qz').className = '';
    for (const a of Math.random() < .5 ? [ok, ng] : [ng, ok]) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = a; if (a === ok) b.dataset.ok = '1'; box.append(b);
      b.onclick = () => {
        const hit = a === ok; for (const x of box.children) { x.disabled = true; x.className = x.dataset.ok ? 'ok' : 'ng'; }
        $('qw').textContent = T(hit ? 'quiz_ok' : 'quiz_no') + ' ' + why + (hit && more ? ' ' + T('quiz_b') : ''); $('qz').className = hit ? 'win' : 'lose';
        if (hit) { win(); Snd.ding([784, 1047, 1568]); } Save.set('quiz', k + 1);
      };
    }
  },
};
