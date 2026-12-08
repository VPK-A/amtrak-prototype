exports.helpers = p => { const ev = (f, a) => p.evaluate(f, a), w = ms => p.waitForTimeout(ms), D = '#device ';
  const click = async (s, ms = 700) => { await p.locator(D + s).first().click(); await w(ms); };
  const ff = async (sc = 'returning', fn = '') => { await ev(([sc, fn]) => { TB.v = 1; TB.dev = 'iphone'; TB.orient = 'portrait'; TB.theme = 'light'; TB.text = 100; TB.cpn = 'current'; TB.full = false; VS[1] = makeVS(sc); V().toast = null; goLoc('tab:book'); A['open-booking'](); const b = D().booking; if (fn) (new Function('b', fn))(b); render(); }, [sc, fn]); await w(800); };
  const go = async (sc, loc) => { await ev(([sc, loc]) => { TB.v = 1; TB.dev = 'iphone'; TB.orient = 'portrait'; TB.theme = 'light'; TB.text = 100; TB.cpn = 'current'; TB.full = false; VS[1] = makeVS(sc); V().toast = null; goLoc(loc); }, [sc, loc]); await w(800); };
  const prof = async (k, sc = 'returning') => { await go(sc, 'profile'); await click(`[data-k="${k}"]`, 900); };
  return { p, ev, w, click, ff, go, prof }; };
exports.S = {
  'FF.3': h => h.ff('returning', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret='2026-10-28';b.trip='rt';"),
  'ST.1': async h => { await h.ff('returning', "b.from=null;b.to=null;"); await h.click('#ff-from', 900); },
  'DT.1': async h => { await h.ff('returning', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';"); await h.click('#ff-dep', 900); },
  'TR.1': h => h.go('returning', 'travelers'),
  'AS.1': async h => { await h.go('returning', 'travelers'); await h.click('#ask-adult-1', 900); },
  'AP.1': async h => { await h.ff('returning', "b.from=null;b.to=null;"); await h.click('#ff-coderow', 900); },
  'PF.1': h => h.go('returning', 'profile'),
  'ED.1': h => h.prof('row-mi'),
  'PA.1': h => h.prof('row-assist'),
  'CP.1': h => h.prof('row-coupons'),
  'DS.1': h => h.prof('row-disc'),
  'FF.1': h => h.ff('returning', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';"),
};
