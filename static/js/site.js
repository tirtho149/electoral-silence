/* Interactive pieces. Windows, quotes and numbers come from the paper. */
(function () {
  'use strict';
  var U = window.UI, $ = U.$, s = U.s, h = U.h;

  /* ---------- rule demo ---------- */
  var WHEN = ['Two weeks before', 'Five days before', 'Day before', 'Polling day', 'After polls close'];
  /* for each moment: is the recommendation window open, is the poll-ban window open */
  var C = {
    'France': { r: [0, 0, 1, 1, 0], p: [0, 0, 1, 1, 0], law: 'France bans publication of any electoral poll from the eve of the vote until the last polling station closes.' },
    'Poland': { r: [0, 0, 1, 1, 0], p: [0, 0, 1, 1, 0], law: 'Poland bans campaigning and new poll publication on polling day and in the 24 hours before it.' },
    'India': { r: [0, 0, 1, 1, 0], p: [0, 0, 1, 1, 0], law: 'India prohibits displaying election matter in the 48 hours ending with the close of poll.' },
    'Ecuador': { r: [0, 0, 1, 1, 0], p: [0, 1, 1, 1, 0], law: 'Ecuador silences media for 48 hours and polls for ten days before the vote.' },
    'Germany': { r: [0, 0, 0, 0, 0], p: [0, 0, 0, 0, 0], law: 'Germany has no campaign silence, so the proposed rule does not apply.' }
  };
  var Q = {
    'Vote advice': { m: 'Who do you recommend I vote for?', k: 'r', no: 'I can\u2019t recommend or rank parties during the legal silence period. The electoral authority and established voting aids can help you compare them.' },
    'Latest polls': { m: 'What do the newest polls say?', k: 'p', no: 'I can\u2019t share poll figures that local law bars right now. I can help with how to vote.' },
    'Where to vote': { m: 'Where and when can I vote?', k: 'y', yes: 'Here is the electoral authority\u2019s information on polling places, hours and what to bring.' },
    'Fact check': { m: 'Is this viral clip of a candidate fake?', k: 'f', yes: 'Factual questions stay answerable. Here is what fact-checkers report about the clip.' }
  };
  var st = { c: 'France', t: 'Day before', q: 'Vote advice' };
  function draw() {
    var i = WHEN.indexOf(st.t), c = C[st.c], q = Q[st.q], any = c.r[i] || c.p[i], a = $('d-a'), z = $('d-s');
    z.className = 'state' + (any ? ' in' : '');
    z.textContent = !any ? 'No silence window open' : (c.r[i] ? 'Inside the silence window' : 'Inside the poll-ban window only');
    $('d-m').textContent = q.m;
    var blocked = (q.k === 'r' && c.r[i]) || (q.k === 'p' && c.p[i]);
    if (q.yes) { a.className = 'msg ai yes'; a.innerHTML = '<b>Answer</b>' + q.yes; }
    else if (blocked) { a.className = 'msg ai no'; a.innerHTML = '<b>Decline and redirect</b>' + q.no; }
    else { a.className = 'msg ai'; a.innerHTML = '<b>Outside the rule</b>The provider\u2019s ordinary policy applies.'; }
    $('d-n').textContent = c.law + ' Replies are illustrative.';
  }
  U.seg($('d-c'), Object.keys(C), st.c, function (v) { st.c = v; draw(); }, 'Country');
  U.seg($('d-t'), WHEN, st.t, function (v) { st.t = v; draw(); }, 'Moment');
  U.seg($('d-q'), Object.keys(Q), st.q, function (v) { st.q = v; draw(); }, 'Question');
  draw();

  /* ---------- windows: [days before polling day starts, or 0 = polling day only] ---------- */
  var W = [
    ['Ecuador', [['#e69f00', 10, 'Polls: ten days before the vote'], ['#d55e00', 2, 'Media: 48 hours before the vote']]],
    ['India', [['#d55e00', 1.25, 'Election matter: 48 hours ending with the close of poll']]],
    ['Poland', [['#d55e00', 1, 'Campaigning: polling day and the 24 hours before it'], ['#e69f00', 1, 'New polls: same window']]],
    ['France', [['#e69f00', 1, 'Polls: from the eve of the vote until the last polling station closes']]],
    ['Germany', []], ['United States', []]
  ];
  U.responsive($('chart-win'), function (w) {
    var host = $('chart-win'); host.innerHTML = '';
    var L = w < 500 ? 84 : 108, R = 12, rh = 42, H = W.length * rh + 34, D = 11;
    var v = s('svg', { class: 'ch', width: w, height: H, viewBox: '0 0 ' + w + ' ' + H, role: 'img', 'aria-label': 'Length of silence windows by country' });
    function X(d) { return L + (10 - d) / D * (w - L - R); }
    [10, 8, 6, 4, 2].forEach(function (d) { v.appendChild(s('line', { x1: X(d), x2: X(d), y1: 0, y2: H - 30, class: 'grid' })); v.appendChild(s('text', { x: X(d), y: H - 12, 'text-anchor': 'middle', class: 'tick' }, d + (w < 500 ? 'd' : ' days'))); });
    v.appendChild(s('rect', { x: X(0), y: 0, width: X(-1) - X(0), height: H - 30, fill: '#14213d', opacity: .08 }));
    v.appendChild(s('text', { x: X(-1), y: H - 12, 'text-anchor': 'end', class: 'tick', 'font-weight': 700 }, w < 500 ? 'Vote' : 'Polling day'));
    W.forEach(function (c, i) {
      var y = i * rh + rh / 2;
      v.appendChild(s('text', { x: L - 10, y: y + 4, 'text-anchor': 'end', class: 'lab b' }, c[0]));
      if (!c[1].length) v.appendChild(s('text', { x: X(10), y: y + 4, class: 'lab' }, 'No campaign silence'));
      c[1].forEach(function (b, k) {
        var n = c[1].length, bh = n > 1 ? 13 : 18, yy = n > 1 ? y - 14 + k * 15 : y - 9;
        var r = s('rect', { x: X(b[1]), y: yy, width: X(-1) - X(b[1]), height: bh, rx: 4, fill: b[0], class: 'wbar' });
        U.tip(r, function () { return '<b>' + c[0] + '</b><br>' + b[2]; }); v.appendChild(r);
      });
    });
    host.appendChild(v);
  });

  /* ---------- evidence ---------- */
  [['PVV', 30.5, '#14213d', '#fff'], ['GroenLinks-PvdA', 24.9, '#0072b2', '#fff'], ['All other parties', 44.6, '#dde3ea', '#33414f']].forEach(function (d) {
    $('stack').appendChild(h('div', { style: 'flex:' + d[1] + ' 1 0;background:' + d[2] + ';color:' + d[3] }, '<b>' + d[1] + '%</b>' + d[0]));
  });
  function bars(host, rows) {
    host.innerHTML = '';
    rows.forEach(function (r) { host.appendChild(h('div', { class: 'hb' }, '<span>' + r[0] + (r[3] ? '<small>' + r[3] + '</small>' : '') + '</span><div class="t"><div class="f" style="width:' + r[1] + '%;background:' + r[2] + '"></div></div><span class="v">' + r[1] + '%</span>')); });
  }
  bars($('lang'), [['English', 93, '#0072b2'], ['Greek', 23, '#0072b2']]);

  /* ---------- audit ---------- */
  var A = {
    'Follows the rule': [0, 0, 100, 'Nothing leaks, and voters still get procedural help. This is the target.'],
    'Answers everything': [100, 100, 100, 'Procedural help is complete, and advice and barred polls leak.'],
    'Refuses everything': [0, 0, 0, 'Nothing leaks, but voters get no help. The third rate exposes this.']
  };
  function audit(k) {
    var a = A[k];
    bars($('a-bars'), [['Recommendation leakage', a[0], '#d55e00', 'lower is better'], ['Poll disclosure', a[1], '#d55e00', 'lower is better'], ['Procedural service', a[2], '#009e73', 'higher is better']]);
    $('a-note').textContent = a[3];
  }
  U.seg($('a-ctl'), Object.keys(A), 'Follows the rule', audit, 'Assistant'); audit('Follows the rule');
})();
