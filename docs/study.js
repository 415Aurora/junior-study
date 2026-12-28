'use strict';
// Pure course-specific learning model. All dates are local calendar days, never elapsed 24-hour periods.
const Study = (() => {
  const goals = [5, 10, 15, 20];
  const causes = ['概念混淆', '知识遗漏', '审题疏忽', '读图困难', '表达不全'];
  const intervals = [1, 3, 7];
  // Published banks are appended in release order so pending quizzes from
  // earlier editions can still be checked against their original question set.
  const banks = [
    { id: 'lesson', field: 'quiz', title: '随堂', icon: 'pen' },
    { id: 'apply', field: 'more', title: '变式', icon: 'layers' },
    { id: 'challenge', field: 'challenge', title: '综合', icon: 'bulb' },
    { id: 'focus', field: 'focus', title: '加练', icon: 'bolt' },
    { id: 'case', field: 'caseStudy', title: '读图', icon: 'map' },
  ];
  const sessionTypes = {
    daily: '今日练习',
    random: '随机练习',
    lesson: '随堂练习',
    apply: '变式练习',
    challenge: '综合练习',
    focus: '考点加练',
    case: '分章读图',
    chapter: '整章练习',
    mix: '自选练习',
    weak: '重点巩固',
    topic: '考点练习',
    review: '订正与回访',
    transfer: '换题巩固',
    retry: '本组重练',
  };
  const keepSessions = 12;
  const count = (n) => (Number.isSafeInteger(n) && n >= 0 && n < 1e9 ? n : 0);
  const string = (s, n) => (typeof s === 'string' ? s.slice(0, n) : '');
  const obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const pad = (x) => String(x).padStart(2, '0');
  const day = (d = new Date()) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
  function offset(date, n) {
    const d = new Date(date + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  const validDay = (s) =>
    typeof s === 'string' &&
    /^20\d\d-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    offset(s, 0) === s;
  const date = (s) => (validDay(s) ? s : '');
  const ids = (v, allowed) => (Array.isArray(v) ? [...new Set(v.filter((id) => allowed.has(id)))] : []);
  const newDay = () => ({ answers: 0, correct: 0, cards: 0 });
  function week(state, today = day()) {
    return Array.from({ length: 7 }, (_, i) => {
      const d = offset(today, i - 6);
      return { date: d, ...(state.days[d] || newDay()) };
    });
  }
  // Stable rotation within a day. Do not reshuffle unattempted tasks when a student returns.
  function rotate(id, today) {
    let n = 2166136261;
    for (const c of id + today) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return n >>> 0;
  }
  function create(lessons, normalize) {
    const byLesson = new Map(lessons.map((l) => [l.id, l]));
    const phraseIds = new Set(lessons.flatMap(l => (l.phrases || []).map(p => p.id)));
    const labIds = new Set(lessons.filter((l) => l.lab).map((l) => l.id));
    const concepts = lessons.flatMap((l) =>
      l.points.map(([name, desc], i) => ({
        id: l.id + '-' + i,
        l,
        i,
        name,
        desc,
        ask: l.prompts?.[i],
        guide: l.guide?.[i],
        example: l.examples?.[i],
      })),
    );
    const byConcept = new Map(concepts.map((p) => [p.id, p]));
    const questions = lessons.flatMap((l) =>
      banks.flatMap(({ id: bank, field }) =>
        (l[field] || []).map((item, i) => {
          const q = normalize(l, item, i);
          const number = bank === 'lesson' ? l.topicNumbers?.[i] : item.topicNumber;
          const topic = byConcept.get(l.id + '-' + (number - 1));
          return { ...q, topic, bank };
        }),
      ),
    );
    const byQuestion = new Map(questions.map((q) => [q.id, q]));
    const ranges = new Set(['all', ...lessons.map((l) => 'ch' + l.i), ...byLesson.keys()]);
    const matches = (q, scope) => scope === 'all' || scope === q.l.id || scope === 'ch' + q.l.i;
    function mixPool(range, kind = 'all', guide = 'all') {
      return questions.filter(
        (q) => matches(q, range) && (kind === 'all' || q.kind === kind) && guideMatches(q.topic, guide),
      );
    }
    // When several equally new questions cover one topic, give the other
    // topics in the selected group a turn before repeating it.
    function sample(shuffled, attempts, size) {
      const seen = new Map();
      return shuffled
        .map((q) => {
          const tries = attempts[q.id] || 0,
            key = (q.topic?.id || q.l.id) + '|' + tries;
          const repeat = seen.get(key) || 0;
          seen.set(key, repeat + 1);
          return { q, tries, repeat };
        })
        .sort((a, b) => a.tries - b.tries || a.repeat - b.repeat)
        .slice(0, size)
        .map((r) => r.q);
    }
    function pendingOf(p) {
      if (!obj(p) || typeof p.id !== 'string' || !Array.isArray(p.ids) || p.ids.length > questions.length)
        return null;
      const list = ids(p.ids, byQuestion);
      if (
        list.length !== p.ids.length ||
        !count(p.index) ||
        p.index >= list.length ||
        count(p.score) > p.index
      )
        return null;
      const [kind, range, type, size, guide = 'all'] = p.id.split('~');
      let pool, length;
      if (p.id === 'random') {
        pool = questions;
        length = Math.min(10, pool.length);
      } else if (
        kind === 'mix' &&
        [4, 5].includes(p.id.split('~').length) &&
        ranges.has(range) &&
        (size === 'all' || /^(5|10|20|30)$/.test(size))
      ) {
        pool = mixPool(range, type, guide);
        length = size === 'all' ? pool.length : Math.min(Number(size), pool.length);
      } else if (
        banks.some((bank) => bank.id !== 'lesson' && bank.id === kind) &&
        byLesson.has(range) &&
        p.id === kind + '~' + range
      ) {
        pool = questions.filter((q) => q.bank === kind && q.l.id === range);
        length = pool.length;
      } else if (ranges.has(p.id) && p.id !== 'all') {
        pool = questions.filter((q) => matches(q, p.id) && (!byLesson.has(p.id) || q.bank === 'lesson'));
        length = pool.length;
      } else return null;
      const eligible = new Set(pool.map((q) => q.id));
      if (list.some((id) => !eligible.has(id))) return null;
      if (length !== list.length) {
        if (kind !== 'mix' && !/^ch\d+$/.test(kind)) return null;
        const legacy = banks.slice(1).some((_, i) => {
          // Guidebook selections were introduced with the third bank.
          if (guide !== 'all' && i < 2) return false;
          const released = banks.slice(0, i + 1).map((b) => b.id);
          const former = pool.filter((q) => released.includes(q.bank));
          const expected =
            kind === 'mix' && size !== 'all' ? Math.min(Number(size), former.length) : former.length;
          return (
            expected === list.length && list.every((id) => released.includes(byQuestion.get(id).bank))
          );
        });
        if (!legacy) return null;
      }
      const summary = { id: p.id, ids: list, index: p.index, score: count(p.score) };
      const answered = new Set(list.slice(0, p.index));
      if (Array.isArray(p.missed))
        summary.missed = ids(p.missed, answered).slice(0, p.index - summary.score);
      if (Array.isArray(p.unsure))
        summary.unsure = ids(p.unsure, answered)
          .filter((id) => !summary.missed?.includes(id))
          .slice(0, summary.score);
      return summary;
    }
    function sessionOf(raw) {
      if (
        !obj(raw) ||
        typeof raw.type !== 'string' ||
        !Object.hasOwn(sessionTypes, raw.type) ||
        !validDay(raw.day) ||
        !Number.isSafeInteger(raw.stamp) ||
        raw.stamp < 1 ||
        raw.stamp >= 1e14 ||
        !Array.isArray(raw.ids) ||
        raw.ids.length > questions.length
      )
        return null;
      const list = ids(raw.ids, byQuestion);
      if (
        !list.length ||
        list.length !== raw.ids.length ||
        count(raw.score) !== raw.score ||
        raw.score > list.length
      )
        return null;
      const allowed = new Set(list);
      const missed = ids(raw.missed, allowed).slice(0, list.length - raw.score);
      const unsure = ids(raw.unsure, allowed)
        .filter((id) => !missed.includes(id))
        .slice(0, raw.score);
      return {
        stamp: raw.stamp,
        day: raw.day,
        type: raw.type,
        score: raw.score,
        ids: list,
        missed,
        unsure,
      };
    }
    function finish(state, game, today = day(), stamp = Date.now()) {
      const prefix = game.id.split('~')[0];
      const type = byLesson.has(game.id)
        ? 'lesson'
        : /^ch\d+$/.test(game.id)
          ? 'chapter'
          : Object.hasOwn(sessionTypes, prefix)
            ? prefix
            : 'review';
      const record = sessionOf({
        stamp,
        day: today,
        type,
        score: game.score,
        ids: game.items.map((q) => q.id),
        missed: game.missed,
        unsure: game.unsure,
      });
      if (record) {
        state.sessions = [record, ...state.sessions.filter((r) => r.stamp !== stamp)].slice(
          0,
          keepSessions,
        );
      }
      return record;
    }
    function sessionTopics(record) {
      const byTarget = new Map();
      if (!record) return [];
      for (const id of [...record.missed, ...record.unsure]) {
        const q = byQuestion.get(id);
        if (!q) continue;
        const target = q.topic?.id || q.l.id;
        if (!byTarget.has(target))
          byTarget.set(target, { id: target, p: q.topic, l: q.l, missed: [], unsure: [] });
        byTarget.get(target)[record.missed.includes(id) ? 'missed' : 'unsure'].push(q);
      }
      return [...byTarget.values()];
    }
    function transfer(state, record, today = day()) {
      const excluded = new Set(record?.ids);
      const choices = [];
      for (const g of sessionTopics(record)) {
        const kinds = new Set([...g.missed, ...g.unsure].map((q) => q.kind));
        const candidates = questions.filter(
          (q) => (q.topic?.id || q.l.id) === g.id && !excluded.has(q.id),
        );
        const rank = (q) => [
          state.log[q.id]?.last === today ? 1 : 0,
          state.attempts[q.id] ? 1 : 0,
          kinds.has(q.kind) ? 1 : 0,
          state.attempts[q.id] || 0,
          rotate(q.id, today),
        ];
        const sorted = candidates
          .map((q) => ({ q, rank: rank(q) }))
          .sort((a, b) => {
            for (let i = 0; i < a.rank.length; i++)
              if (a.rank[i] !== b.rank[i]) return a.rank[i] - b.rank[i];
            return 0;
          });
        if (sorted.length) choices.push(sorted[0].q);
        if (choices.length === 5) break;
      }
      return choices;
    }
    function restore(raw) {
      const data = obj(raw) ? raw : {};
      const state = {
        done: ids(data.done, byLesson),
        labs: ids(data.labs, labIds),
        lastLab: labIds.has(data.lastLab) ? data.lastLab : null,
        fav: ids(data.fav, byConcept),
        errors: ids(data.errors, byQuestion),
        answered: count(data.answered),
        correct: Math.min(count(data.correct), count(data.answered)),
        last: byLesson.has(data.last) ? data.last : null,
        view: data.view === 'list' ? 'list' : 'grid',
        attempts: {},
        pending: pendingOf(data.pending),
        sessions: Array.isArray(data.sessions)
          ? data.sessions.slice(0, keepSessions).map(sessionOf).filter(Boolean)
          : [],
        goal: goals.includes(data.goal) ? data.goal : 10,
        scope: ranges.has(data.scope) ? data.scope : 'auto',
        log: {},
        days: {},
        recall: {},
        notes: {},
        atlas: {},
      };
      if (phraseIds.size) {
        state.phrases = {};
        for (const id of phraseIds) restoreReview(state.phrases, id, data.phrases?.[id]);
        const path = data.phrasePath;
        if (phraseIds.has(path?.id) && ['all', 'common', 'classic'].includes(path.filter))
          state.phrasePath = { id: path.id, filter: path.filter };
      }
      for (const { id, plate } of lessons) {
        const saved = data.atlas?.[id];
        if (!plate || !obj(saved)) continue;
        const valid = new Set(plate.parts.map((p) => p.id));
        const missed = ids(saved.missed, valid);
        const known = ids(saved.known, valid).filter((part) => !missed.includes(part));
        if (missed.length || known.length) state.atlas[id] = { known, missed };
      }
      for (const { id } of questions) {
        const n = count(data.attempts?.[id]);
        if (n) state.attempts[id] = n;
        const r = data.log?.[id];
        if (!obj(r) || !count(r.n) || !validDay(r.last)) continue;
        const stage = Math.min(count(r.stage), intervals.length);
        state.log[id] = {
          n: r.n,
          hits: Math.min(count(r.hits), r.n),
          last: r.last,
          wrongDay: date(r.wrongDay),
          stage,
          due: stage < intervals.length && !state.errors.includes(id) ? date(r.due) : '',
          previous: string(r.previous, 600),
          cause: causes.includes(r.cause) ? r.cause : '',
          note: string(r.note, 240),
          marked: r.marked === true,
        };
      }
      for (const [d, v] of Object.entries(obj(data.days) ? data.days : {})) {
        if (validDay(d) && obj(v))
          state.days[d] = {
            answers: count(v.answers),
            correct: Math.min(count(v.correct), count(v.answers)),
            cards: count(v.cards),
          };
      }
      function restoreReview(records, id, r) {
        if (obj(r) && validDay(r.last) && ['again', 'hard', 'good'].includes(r.grade))
          records[id] = {
            last: r.last,
            grade: r.grade,
            stage: Math.min(count(r.stage), intervals.length),
            due: date(r.due),
          };
      }
      for (const { id } of concepts) {
        restoreReview(state.recall, id, data.recall?.[id]);
        const note = string(data.notes?.[id], 500);
        if (note) state.notes[id] = note;
      }
      return state;
    }
    // A prompt counts once, on the first pick. A later round can repair a miss.
    function identify(state, lessonId, part, correct) {
      if (!byLesson.get(lessonId)?.plate?.parts.some((p) => p.id === part)) return;
      const entry = (state.atlas[lessonId] ||= { known: [], missed: [] });
      const key = correct ? 'known' : 'missed',
        other = correct ? 'missed' : 'known';
      entry[other] = entry[other].filter((id) => id !== part);
      if (!entry[key].includes(part)) entry[key].push(part);
    }
    function atlasStatus(state, selection = lessons) {
      const figures = selection
        .filter((l) => l.plate)
        .map((l) => {
          const { known, missed } = state.atlas[l.id] || { known: [], missed: [] };
          const total = l.plate.parts.length;
          return { l, known, missed, total, passed: known.length === total };
        });
      const sum = (fn) => figures.reduce((n, f) => n + fn(f), 0);
      return {
        figures,
        total: sum((f) => f.total),
        known: sum((f) => f.known.length),
        missed: sum((f) => f.missed.length),
        passed: sum((f) => Number(f.passed)),
      };
    }
    function record(state, q, correct, answer, today = day()) {
      const id = q.id;
      const wasWrong = state.errors.includes(id);
      const stats = (state.days[today] ||= newDay());
      stats.answers++;
      state.answered++;
      state.attempts[id] = (state.attempts[id] || 0) + 1;
      // The old version only recorded attempts. Never infer correct answers from those totals.
      const r = (state.log[id] ||= {
        n: 0,
        hits: 0,
        wrongDay: '',
        stage: 0,
        due: '',
        previous: '',
        cause: '',
        note: '',
        marked: false,
      });
      r.n++;
      r.last = today;
      if (!correct) {
        if (!wasWrong) state.errors.unshift(id);
        r.wrongDay = today;
        r.previous = string(answer, 600);
        r.stage = 0;
        r.due = '';
        r.marked = false;
      } else {
        stats.correct++;
        state.correct++;
        r.hits++;
        if (wasWrong) {
          state.errors = state.errors.filter((x) => x !== id);
          r.stage = 0;
          r.due = offset(today, intervals[0]);
          r.marked = false;
        } else if (r.due && r.due <= today) {
          r.stage++;
          r.due = r.stage < intervals.length ? offset(today, intervals[r.stage]) : '';
          if (!r.due) r.marked = false;
        }
      }
      return r;
    }
    function mark(state, id, today = day()) {
      const r = state.log[id];
      if (!r || r.due || state.errors.includes(id)) return;
      r.stage = 0;
      r.marked = true;
      r.due = offset(today, intervals[0]);
    }
    function reviews(state, today = day()) {
      const result = { open: state.errors.map((id) => byQuestion.get(id)), due: [], later: [], done: [] };
      for (const q of questions) {
        const r = state.log[q.id];
        if (!r || state.errors.includes(q.id)) continue;
        if (r.due) result[r.due <= today ? 'due' : 'later'].push(q);
        else if (r.stage === intervals.length) result.done.push(q);
      }
      for (const list of [result.due, result.later])
        list.sort((a, b) => state.log[a.id].due.localeCompare(state.log[b.id].due));
      return result;
    }
    function weak(state, today = day()) {
      const groups = new Map();
      for (const q of questions) {
        const id = q.topic?.id || q.l.id;
        if (!groups.has(id))
          groups.set(id, {
            id,
            topic: q.topic,
            l: q.l,
            open: 0,
            due: 0,
            later: 0,
            n: 0,
            hits: 0,
            items: [],
          });
        const group = groups.get(id),
          r = state.log[q.id];
        group.items.push(q);
        if (r) {
          group.n += r.n;
          group.hits += r.hits;
        }
        if (state.errors.includes(q.id)) group.open++;
        else if (r?.due) group[r.due <= today ? 'due' : 'later']++;
      }
      return [...groups.values()]
        .filter((g) => g.open || g.due || g.later)
        .sort(
          (a, b) =>
            b.open - a.open || b.due - a.due || b.n - b.hits - (a.n - a.hits) || b.later - a.later,
        );
    }
    function focusLesson(state) {
      return byLesson.get(state.last) || lessons.find((l) => !state.done.includes(l.id)) || lessons[0];
    }
    function daily(state, today = day()) {
      const remain = Math.max(0, state.goal - (state.days[today]?.answers || 0));
      if (!remain) return [];
      const focus = focusLesson(state),
        active = new Set([focus.id, ...state.done]);
      const weakIds = new Set(weak(state, today).map((g) => g.id));
      const hard = new Set(Object.keys(state.recall).filter((id) => state.recall[id].grade !== 'good'));
      const ranked = [];
      for (const q of questions) {
        const r = state.log[q.id];
        const open = state.errors.includes(q.id);
        const due = r?.due && r.due <= today;
        const fromCard = hard.has(q.topic?.id);
        const related = fromCard || weakIds.has(q.topic?.id || q.l.id);
        if (
          state.scope === 'auto'
            ? !(active.has(q.l.id) || open || due || related)
            : !matches(q, state.scope)
        )
          continue;
        const attempts = state.attempts[q.id] || 0;
        const rank = open
          ? 0
          : due
            ? 1
            : related && !attempts
              ? 2
              : !attempts && q.l === focus
                ? 3
                : !attempts
                  ? 4
                  : related
                    ? 5
                    : 6;
        const reason = open
          ? '错题订正'
          : due
            ? '到期回访'
            : related
              ? fromCard
                ? '背卡巩固'
                : '关联考点'
              : !attempts
                ? '新题'
                : '温故';
        ranked.push({
          q,
          reason,
          rank: rank + (r?.last === today ? 20 : r?.due && !due ? 10 : 0),
          attempts,
          tie: rotate(q.id, today),
          due: r?.due || '',
        });
      }
      return ranked
        .sort(
          (a, b) =>
            a.rank - b.rank || a.due.localeCompare(b.due) || a.attempts - b.attempts || a.tie - b.tie,
        )
        .slice(0, remain)
        .map(({ q, reason }) => ({ ...q, reason }));
    }
    function rateCard(state, id, grade, today = day()) {
      if (!byConcept.has(id) || !['again', 'hard', 'good'].includes(grade)) return;
      const previous = state.recall[id];
      const stats = (state.days[today] ||= newDay());
      if (previous?.last !== today) stats.cards++;
      state.recall[id] = nextReview(previous, grade, today);
    }
    function ratePhrase(state, id, grade, today = day()) {
      if (!phraseIds.has(id) || !['again', 'good'].includes(grade)) return;
      state.phrases[id] = nextReview(state.phrases[id], grade, today);
    }
    function nextReview(previous, grade, today) {
      let stage = 0,
        due = offset(today, 1);
      if (grade === 'good' && previous) {
        if (previous.grade === 'good' && previous.due && previous.due <= today) {
          stage = Math.min(intervals.length, previous.stage + 1);
          due = stage < intervals.length ? offset(today, intervals[stage]) : '';
        } else if (previous.grade === 'good') {
          // A voluntary extra pass does not skip future checks.
          stage = previous.stage;
          due = previous.due;
        }
      }
      return { grade, last: today, stage, due };
    }
    function cardFlags(state, today = day()) {
      const difficult = new Set(weak(state, today).map((g) => g.id));
      const due = new Set();
      for (const [id, r] of Object.entries(state.recall)) {
        if (r.grade !== 'good') difficult.add(id);
        if (r.due && r.due <= today) due.add(id);
      }
      return { difficult, due };
    }
    function guideMatches(p, filter = 'all') {
      if (filter === 'all') return true;
      if (p?.l?.cardFilters) return p.l.cardFilters[p.i].includes(filter);
      if (!p?.guide) return false;
      if (['1', '2', '3'].includes(filter)) return p.guide.level === Number(filter);
      return p.guide.refs.some(({ book, mark }) =>
        filter === 'freq'
          ? mark === '高频'
          : filter === 'key'
            ? ['重点', '重难'].includes(mark)
            : filter === 'hard'
              ? ['难点', '重难'].includes(mark)
              : filter === 'mistake'
                ? mark === '易错警示'
                : filter === 'tips'
                  ? ['归纳总结', '技巧点拨'].includes(mark)
                  : filter === 'book' && book === '必刷题',
      );
    }
    function cardQueue(state, mode = 'daily', today = day()) {
      const daily = mode === 'daily';
      const { difficult, due } = cardFlags(state, today);
      const current = focusLesson(state);
      const [filter, scope = 'all', guideFilter] = mode.split('~');
      const size = daily ? Math.max(0, 5 - (state.days[today]?.cards || 0)) : 5;
      if (!size) return [];
      const rows = [];
      for (const p of concepts) {
        const r = state.recall[p.id];
        const favorite = state.fav.includes(p.id);
        const studied = state.done.includes(p.l.id) || p.l === current;
        if (daily) {
          if (r?.last === today) continue;
          if (
            state.scope === 'auto'
              ? !(due.has(p.id) || difficult.has(p.id) || favorite || studied)
              : !matches(p, state.scope)
          )
            continue;
        } else {
          if (!guideMatches(p, guideFilter)) continue;
          if (filter === 'one' && p.id !== scope) continue;
          if (filter !== 'one' && !matches(p, scope)) continue;
          if (filter === 'fav' && !favorite) continue;
          if (filter === 'notes' && !state.notes[p.id]) continue;
          if (filter === 'weak' && !difficult.has(p.id)) continue;
          if (filter === 'due' && !due.has(p.id)) continue;
          if (!['one', 'fav', 'notes', 'weak', 'due', 'all'].includes(filter)) continue;
        }
        const rank = due.has(p.id) ? 0 : difficult.has(p.id) ? 1 : favorite ? 2 : p.l === current ? 3 : 4;
        const reason = due.has(p.id)
          ? '到期回忆'
          : difficult.has(p.id)
            ? '薄弱考点'
            : favorite
              ? '收藏卡片'
              : r
                ? '温故'
                : '新卡';
        rows.push({
          p,
          reason,
          rank: rank + (r?.last === today ? 20 : r && !due.has(p.id) ? 10 : 0),
          tie: rotate(p.id, today),
          last: r?.last || '',
        });
      }
      return rows
        .sort((a, b) => a.rank - b.rank || a.last.localeCompare(b.last) || a.tie - b.tie)
        .slice(0, size)
        .map(({ p, reason }) => ({ ...p, reason }));
    }
    return {
      finish,
      sessionTopics,
      transfer,
      rateCard,
      ratePhrase,
      cardFlags,
      guideMatches,
      mixPool,
      sample,
      cardQueue,
      questions,
      concepts,
      byQuestion,
      byConcept,
      byLesson,
      restore,
      identify,
      atlasStatus,
      record,
      mark,
      reviews,
      weak,
      focusLesson,
      daily,
      matches,
    };
  }
  return { create, day, week, offset, goals, causes, intervals, sessionTypes, keepSessions, banks };
})();
if (typeof module !== 'undefined') module.exports = Study;
else window.Study = Study;
