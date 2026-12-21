/* Prints the study script (tasks.js) as JSON, for aggregate.py. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'tasks.js'), 'utf8') + ';this.TASKS=TASKS;', ctx);
console.log(JSON.stringify({ tasks: ctx.TASKS.map(t => ({ id: t.id, part: t.part, item: t.item, kind: t.kind, stories: t.stories, only: t.only || '',
  variants: (t.variants || []).map(v => ({ id: v.id, label: v.label })), options: (t.options || []).map(o => o[0]),
  qs: t.qs.map(q => ({ id: q.id, type: q.type, q: q.q, opts: q.opts || null, correct: q.correct == null ? null : q.correct, only: q.only || null })) })),
  personas: require('./personas.cjs') }));
