// Mỗi lượt so sánh với đồng hồ riêng trước và sau khi engine xử lý trên host.
const fields = ['name', 'slot', 'realm', 'xp', 'cap', 'major', 'stage', 'age', 'time', 'stones', 'dev', 'mods', 'difficulty', 'gender', 'origin', 'root', 'body'];
const finite = v => Number.isFinite(v) && v >= 0 && v < Number.MAX_SAFE_INTEGER;
function snapshot(p, text, site) {
  if (!p || !text(p.name, 80) || !site(p.slot) || !text(p.realm, 120) ||
      !text(p.mods, 512) || !text(p.difficulty, 40) || typeof p.dev !== 'boolean' ||
      !['nam', 'nu'].includes(p.gender) || ![p.origin, p.root, p.body].every(v => text(v, 160)) ||
      ![p.major, p.stage].every(n => Number.isInteger(n) && n >= 0 && n <= 1000) ||
      ![p.time, p.age, p.xp, p.stones, p.cap].every(finite)) return;
  if (p.power !== undefined && !finite(p.power)) return;
  return { ...Object.fromEntries(fields.map(k => [k, p[k]])), ...(p.power !== undefined && { power: p.power }) };
}
const realm = (a, b) => b.profile.major - a.profile.major || b.profile.stage - a.profile.stage || b.profile.xp - a.profile.xp;
const categories = new Map([
  ['points', (a, b) => b.points - a.points], ['realm', realm],
  ['stones', (a, b) => b.profile.stones - a.profile.stones],
  ['power', (a, b) => (b.profile.power ?? -1) - (a.profile.power ?? -1)],
]);
// Bật hoặc tắt bộ hình Julytus không thay đổi luật chơi. Giữ tên mod trên hồ sơ.
const gameplayMods = mods => mods.split(', ').filter(id => id !== 'chan_dung').join(', ');
function ranking(world, players, save, broadcast) {
  const records = world.records ??= {};
  const connections = new Map();
  let round;
  function update(record, p) {
    const old = record.profile;
    const flag = reason => {
      if (!record.flags.includes(reason)) record.flags.push(reason);
    };
    if (p.dev) flag('Kiếp đã dùng công cụ Dev');
    if (p.cap > 0 && p.xp > p.cap + 0.001) flag('Tu vi vượt trần của nấc đang báo');
    if (old) {
      if (p.time < old.time - 0.001) flag('Năm trong save lùi lại');
      if (p.major === old.major && p.stage === old.stage && p.cap !== old.cap) flag('Trần tu vi thay đổi trong cùng nấc');
      if (p.major > old.major + 1) flag('Tăng nhiều đại cảnh giữa hai lần báo');
      if (p.difficulty !== old.difficulty) flag('Đổi độ khó trong cùng kiếp');
      if (p.mods !== old.mods && gameplayMods(p.mods) !== gameplayMods(old.mods)) flag('Danh sách mod thay đổi');
    }
    record.profile = p;
    record.year = world.year;
  }
  function join(ws, key, p, birth) {
    const record = records[key] ??= { no: Object.keys(records).length + 1, points: 0, flags: [], first: p, birth };
    record.hosted = true;
    if (record.dead) {
      record.birth = birth;
      record.first = p;
      record.rebirths = (record.rebirths ?? 0) + 1;
      delete record.dead;
      delete record.profile;
    }
    connections.set(ws, record);
    update(record, p);
    save();
  }
  function death(key, seed, p) {
    const record = records[key];
    if (!record || record.dead || record.birth.seed !== seed) return false;
    if (p?.name === record.profile.name && p.gender === record.profile.gender) update(record, p);
    record.dead = true;
    record.deaths = (record.deaths ?? 0) + 1;
    if (record.party) record.party.amount = 0;
    const i = world.trades?.findIndex(row => row.key === key) ?? -1;
    if (i !== -1) world.trades.splice(i, 1);
    save();
    broadcast({ type: 'boardChanged' });
    return true;
  }
  function list(category) {
    const compare = categories.get(category);
    if (!compare) return;
    const online = new Set(connections.values());
    const rows = Object.values(records).sort((a, b) => compare(a, b) || realm(a, b) || a.no - b.no);
    const entries = [];
    for (const [i, row] of rows.entries()) {
      if (i < 100 || online.has(row)) {
        const { birth, party, hosted, ...visible } = row;
        entries.push({ ...visible, rank: i + 1, online: online.has(row) });
      }
    }
    return entries;
  }
  function settle() {
    if (!round) return;
    clearTimeout(round.timeout);
    const eligible = round.done.filter(record => !record.flags.length);
    if (eligible.length >= 2) for (const record of eligible) record.points++;
    round = undefined;
    save();
    broadcast({ type: 'boardChanged' });
  }
  function begin(group) {
    const waiting = new Map();
    for (const [ws, p] of players) if (group.includes(p)) waiting.set(ws, connections.get(ws).profile);
    round = { waiting, done: [], timeout: setTimeout(settle, 12000) };
  }
  function finish(ws, p) {
    const before = round?.waiting.get(ws);
    if (!before) return;
    round.waiting.delete(ws);
    if (p) {
      const record = connections.get(ws);
      update(record, p);
      const elapsed = p.time - before.time;
      const aged = p.age - before.age;
      if (Math.abs(elapsed - 1) < 0.001 && Math.abs(aged - 1) < 0.001 && p.slot === before.slot && !record.flags.length) {
        round.done.push(record);
      } else if (Math.abs(elapsed - 1) >= 0.001 || Math.abs(aged - 1) >= 0.001) {
        const reason = 'Chênh lệch tuổi hoặc năm sau khai trận';
        if (!record.flags.includes(reason)) record.flags.push(reason);
      }
    }
    if (!round.waiting.size) settle();
  }
  return {
    join, death, list, begin, finish,
    busy: () => !!round,
    move(ws, p) {
      const record = connections.get(ws);
      const before = record.flags.length;
      update(record, p);
      save(record.flags.length === before);
    },
    leave(ws) { finish(ws); connections.delete(ws); },
  };
}
module.exports = { ranking, snapshot };
