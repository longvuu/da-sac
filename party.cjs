// Mỗi thành viên chốt một thế mỗi lượt. Chỉ giữ sổ thưởng qua lần khởi động lại.
const enemies = [
  { id: 'enemy.hac_phong_lang', hp: 24, hit: 6, heavy: 18 },
  { id: 'enemy.ngu_vi_yeu_ho', hp: 31, hit: 7, heavy: 22 },
  { id: 'enemy.thanh_lan_giao', hp: 35, hit: 8, heavy: 26 },
];
const cooldown = 20000, turnMs = 25000, daily = 20;
const incoming = f => f.turn % 3 === 2 ? f.enemy.heavy : f.enemy.hit;
const elements = new Set(['kim', 'moc', 'thuy', 'hoa', 'tho', 'loi', 'bang', 'phong', 'am', 'vo_sac']);
const label = s => typeof s === 'string' && s.length > 0 && s.length <= 200 && !/[\x00-\x1f\x7f]/.test(s);
const unit = u => u && label(u.name) && Number.isFinite(u.hp) && u.hp >= 0 && Number.isFinite(u.max) && u.max > 0;
const skillKinds = new Set(['cong', 'thu', 'khong_che', 'hoi_phuc']);
const species = new Set(['nhan', 'yeu', 'ma', 'quy', 'thi']);
const maxSkills = 96;
const bounded = (n, min = 0) => Number.isFinite(n) && n >= min && n <= 1e12;
const list = (a, max, check) => Array.isArray(a) && a.length <= max && a.every(check);
const element = v => elements.has(v);
const skill = s => s && label(s.id) && !Object.hasOwn(Object.prototype, s.id) && label(s.ten) &&
  skillKinds.has(s.dang) && [s.uy, s.phi, s.hoi].every(n => bounded(n)) && list(s.he, 10, element);
// Các chiêu có hiệu ứng lồng của engine. Giới hạn cả kích thước lẫn độ sâu trước khi gửi cho chủ trận.
function plain(v, depth = 0) {
  if (v === null || typeof v === 'boolean' || typeof v === 'string') return true;
  if (typeof v === 'number') return bounded(v, -1e12);
  if (depth >= 12 || !v || typeof v !== 'object') return false;
  if (Array.isArray(v)) return v.every(x => plain(x, depth + 1));
  return Object.entries(v).every(([k, x]) => !Object.hasOwn(Object.prototype, k) && k !== 'prototype' && plain(x, depth + 1));
}
function buildOf(b, p) {
  if (!b || p.major > 8 || p.stage > 100 || !bounded(b.bac) || b.bac > 1000 || !species.has(b.chung) ||
      !list(b.he, 10, element) || !bounded(b.khiHuyetToiDa, 1) ||
      !bounded(b.hpOnEntry, 1) || b.hpOnEntry > b.khiHuyetToiDa ||
      ![b.spellPower, b.hoThe, b.toc, b.thanThuc, b.linhLucToiDa, b.linhLucMoiLuot].every(n => bounded(n)) ||
      b.hoThe > 1 || !list(b.chieu, maxSkills, skill) || !list(b.gear, 256, id => label(id) && id.startsWith('item.')) ||
      JSON.stringify(b).length > 24576 || !plain(b)) return;
  const out = { ten: p.name, canhGioi: p.major, tieuCanhGioi: p.stage, gioi: p.gender };
  for (const k of ['bac', 'he', 'chung', 'khiHuyetToiDa', 'hpOnEntry', 'spellPower', 'hoThe', 'toc', 'thanThuc', 'linhLucToiDa', 'linhLucMoiLuot', 'chieu', 'gear']) out[k] = b[k];
  for (const k of ['bodyPower', 'healFactor', 'drugRetention', 'pillBoost', 'effectResist', 'poisonBoost', 'poisonStack', 'poisonDrain', 'healSteal', 'punchMult']) {
    if (b[k] === undefined) continue;
    if (!bounded(b[k], -1e12)) return;
    out[k] = b[k];
  }
  if (b.kindResist !== undefined) {
    if (!b.kindResist || Array.isArray(b.kindResist) || typeof b.kindResist !== 'object' || !Object.values(b.kindResist).every(n => bounded(n, -1e12))) return;
    out.kindResist = b.kindResist;
  }
  if (b.surges !== undefined) {
    if (!list(b.surges, 64, s => s && label(s.set) && label(s.ten) && bounded(s.need, 1) && s.stacks === 0 && skill(s.skill))) return;
    out.surges = b.surges;
  }
  if (b.perks !== undefined) {
    if (!Array.isArray(b.perks) || b.perks.length > 128) return;
    out.perks = b.perks;
  }
  if (b.schoolPassive !== undefined) {
    if (!b.schoolPassive || Array.isArray(b.schoolPassive) || typeof b.schoolPassive !== 'object') return;
    out.schoolPassive = b.schoolPassive;
  }
  return out;
}

// Máy chủ chỉ chuyển lệnh cho chủ nhiệm vụ. Sát thương và kết quả do trận gốc xử lý.
function missionFrame(a, msg, now) {
  const { turn, foes, allies, hero, log } = msg;
  const old = a.battle;
  if (!Number.isSafeInteger(turn) || turn < (old?.turn ?? 0) || !unit(hero) || typeof log !== 'string' || log.length > 600 ||
      !Array.isArray(foes) || !foes.length || foes.length > 24 || !Array.isArray(allies) || allies.length > 4) return;
  const seen = new Set(), fighters = [];
  for (const u of allies) {
    if (!unit(u) || seen.has(u.id) || !a.helpers.includes(u.id) || !list(u.skills, maxSkills, label)) return;
    seen.add(u.id);
    const prior = old?.turn === turn && old.allies.find(x => x.id === u.id);
    fighters.push({ id: u.id, name: u.name, hp: u.hp, max: u.max, skills: u.skills, order: prior?.order });
  }
  if (!foes.every(u => unit(u) && label(u.ma))) return;
  return { turn, deadline: old?.turn === turn ? old.deadline : now + turnMs, log,
    hero: { name: hero.name, hp: hero.hp, max: hero.max }, allies: fighters,
    foes: foes.map(({ ma, name, hp, max }) => ({ ma, name, hp, max })) };
}

function withdraw(a, id) {
  a.helpers = a.helpers.filter(x => x !== id);
  delete a.loadouts[id];
  if (a.battle) a.battle.allies = a.battle.allies.filter(x => x.id !== id);
}

module.exports = function party({ players, world, send, broadcast, save, keyOf, profileOf, blocked, engine, gameOf, publish }) {
  const groups = new Map(), membership = new Map();
  const player = ws => players.get(ws);
  const book = ws => world.records[keyOf(ws)].party ??= { until: 0, seq: 0, amount: 0 };
  const tell = (ws, line) => send(ws, { type: 'party', op: 'notice', line });
  function directory(ws) {
    const list = [];
    for (const g of groups.values()) if (!g.fight && !g.aid && g.members.size < 5) {
      list.push({ id: g.id, slot: g.slot, leader: player(g.leader).name, size: g.members.size });
    }
    const msg = { type: 'party', op: 'list', list };
    if (ws) send(ws, msg);
    else broadcast(msg);
  }
  function update(g, line) {
    const f = g.fight, now = Date.now(), members = [];
    let wait = 0;
    for (const [ws, m] of g.members) {
      const { id, name } = player(ws);
      members.push({ id, name, ...m });
      wait = Math.max(wait, book(ws).until - now);
    }
    const fight = f && { id: f.id, enemy: f.enemy.id, hp: f.hp, max: f.max, turn: f.turn,
      incoming: incoming(f), left: f.deadline - now, log: f.log };
    const a = g.aid;
    const group = { id: g.id, slot: g.slot, leader: player(g.leader).id, wait, members, fight,
      aid: a && { id: a.id, owner: a.owner, task: a.task, title: a.title, helpers: a.helpers, battle: a.battle },
      left: a?.battle && Math.max(0, a.battle.deadline - now) };
    for (const ws of g.members.keys()) {
      const view = a && !a.battle && player(ws).id === a.owner
        ? { ...group, aid: { ...group.aid, loadouts: a.loadouts } } : group;
      send(ws, { type: 'party', op: 'group', group: view, line });
    }
  }
  function deliver(ws) {
    const { seq, amount } = book(ws);
    if (!amount) return;
    const game = gameOf(ws);
    if ((game.state.run.modData.dong_tu.party?.seq || 0) < seq) {
      game.act(ctx => {
        ctx.run.nhanVat.linhThach += amount;
        ctx.run.modData.dong_tu.party = {seq};
        return 'khong_tick';
      });
      if (game.state.run.modData.dong_tu.party?.seq !== seq || !publish(ws)) return;
    }
    book(ws).amount = 0;
    save();
    tell(ws, 'Thưởng săn yêu · +' + amount + ' linh thạch.');
  }
  function join(ws) {
    send(ws, { type: 'party', op: 'init', enemies, daily });
    directory(ws);
    deliver(ws);
  }
  function finish(g, result, won = false) {
    const f = g.fight;
    clearTimeout(f.timer);
    g.fight = null;
    const now = Date.now(), day = Math.floor(now / 86400000);
    for (const [ws, m] of g.members) {
      const b = book(ws);
      b.until = now + cooldown;
      if (!won || m.hits < 2 || player(ws).slot !== g.slot) continue;
      if (b.day !== day) { b.day = day; b.used = 0; }
      const share = Math.floor(3 * m.damage * f.size / f.max);
      b.amount = Math.min(5, 1 + share, daily - b.used);
      if (b.amount) { b.used += b.amount; b.seq++; }
    }
    save();
    update(g, result);
    directory();
    if (won) for (const [ws, m] of g.members) {
      if (book(ws).amount) deliver(ws);
      else tell(ws, m.hits < 2 ? 'Cần ra đòn ít nhất hai lượt để nhận thưởng.' : 'Đã hết thưởng săn hôm nay.');
    }
  }
  function arm(g) {
    const f = g.fight;
    f.deadline = Date.now() + turnMs;
    f.timer = setTimeout(() => resolve(g), turnMs);
  }
  function resolve(g) {
    const f = g.fight;
    clearTimeout(f.timer);
    let dealt = 0, alive = 0;
    const hit = incoming(f);
    for (const m of g.members.values()) {
      if (!m.hp) continue;
      const guard = m.choice === 'guard';
      if (m.choice) {
        const damage = guard ? 3 : m.power + (m.boost ? 6 : 0);
        m.damage += damage;
        m.hits++;
        dealt += damage;
      }
      m.boost = guard;
      m.choice = null;
    }
    if (!dealt) return finish(g, 'Thất bại · Không ai ra tay kịp.');
    f.hp -= dealt;
    if (f.hp <= 0) return finish(g, `Thắng sau ${f.turn} lượt · Đòn cuối của đội: ${dealt} sát thương.`, true);
    for (const m of g.members.values()) {
      if (!m.boost) m.hp = Math.max(0, m.hp - hit);
      if (m.hp) alive++;
    }
    if (!alive || f.turn === 6) return finish(g, `Thất bại · ${alive ? 'Quái đã chạy thoát' : 'Cả đội kiệt sức'} (còn ${f.hp} máu).`);
    f.log = `Lượt ${f.turn}: đội gây ${dealt} sát thương · Quái phản đòn ${hit} lên mỗi người không thủ.`;
    f.turn++;
    arm(g);
    update(g);
  }
  function start(g, enemy) {
    const ws = g.leader, size = g.members.size, now = Date.now();
    if (size < 2 || !enemy) return tell(ws, 'Chọn quái và tập hợp ít nhất hai người.');
    for (const w of g.members.keys()) {
      const b = book(w);
      if (player(w).slot !== g.slot || blocked(w) || b.amount || b.until > now) {
        return tell(ws, `${player(w).name} chưa ở đây, đang bận, chờ nhận thưởng hoặc chưa hồi sức.`);
      }
    }
    for (const w of g.members.keys()) {
      const power = 8 + Math.min(3, profileOf(w).major);
      g.members.set(w, { power, hp: 30, damage: 0, hits: 0 });
      book(w).until = now + cooldown;
    }
    save();
    const max = enemy.hp * size;
    g.fight = { id: crypto.randomUUID(), enemy, max, hp: max, size, turn: 1 };
    arm(g);
    update(g, 'Đội đã xuất kích! Chọn thế đánh trong Tổ đội.');
    directory();
  }
  // Việc thuộc kiếp của người nhờ, không ghi sổ thưởng săn boss.
  function assist(g, ws, msg) {
    const a = g.aid, me = player(ws);
    if (!a) {
      if (msg.op !== 'ask' || msg.id !== g.id || g.members.size < 2 || blocked(ws)) return;
      const job = gameOf(ws).state.run.viecNhan?.find(j=>j.id===msg.task && j.slot===me.slot && j.enc);
      if (!job) return tell(ws,'Không tìm thấy nhiệm vụ ở đây.');
      g.aid = { id: crypto.randomUUID(), owner: me.id, task: job.id, title: job.ten || job.enc, helpers: [], loadouts: {} };
      update(g, `${me.name} nhờ kéo nhiệm vụ riêng. Người giúp không nhận thưởng.`);
      return directory();
    }
    if (msg.id !== a.id) return;
    if (msg.op === 'endAid' && me.id === a.owner) {
      g.aid = null;
      const result = msg.result === 'thang' ? 'Thắng trận nhiệm vụ.' : msg.result === 'thua' ? 'Thua trận nhiệm vụ.' : 'Đã kết thúc trợ chiến riêng.';
      update(g, `${result} Không chia thưởng cho người kéo.`);
      return directory();
    }
    if (me.id === a.owner) {
      if (msg.op !== 'frame') return;
      const battle = missionFrame(a, msg, Date.now());
      if (!battle) return;
      const first = !a.battle;
      a.battle = battle;
      return update(g, first ? 'Đã vào trận nhiệm vụ. Mở Tổ đội để chọn đòn.' : undefined);
    }
    const joined = a.helpers.includes(me.id);
    if (msg.op === 'help' && !joined && !a.battle && !blocked(ws)) {
      const build = buildOf(engine.loadout(gameOf(ws).state.run), profileOf(ws));
      if (!build) return tell(ws, 'Không nhận được bộ trang bị và chỉ số hợp lệ để trợ chiến.');
      a.loadouts[me.id] = build;
      a.helpers.push(me.id);
      update(g, `${me.name} đã nhận trợ chiến.`);
    } else if (msg.op === 'withdraw' && joined) {
      withdraw(a, me.id);
      update(g, `${me.name} đã rút khỏi trận.`);
    } else if (msg.op === 'order' && joined && a.battle) {
      const f = a.battle, u = f.allies.find(x => x.id === me.id);
      if (!f.turn || f.turn !== msg.turn || Date.now() >= f.deadline || !u?.hp || u.order ||
          !Number.isInteger(msg.skill) || msg.skill < -1 || msg.skill >= u.skills.length ||
          !f.foes.some(x => x.ma === msg.target && x.hp > 0)) return;
      u.order = { skill: msg.skill, target: msg.target };
      update(g);
    }
  }
  function remove(ws, line) {
    const g = membership.get(ws);
    if (!g) return;
    membership.delete(ws);
    g.members.delete(ws);
    if (line) send(ws, { type: 'party', op: 'group', group: null, line });
    if (!g.members.size) groups.delete(g.id);
    else {
      let note = `${player(ws).name} đã rời đội.`;
      if (g.leader === ws) {
        g.leader = g.members.keys().next().value;
        note += ` ${player(g.leader).name} tiếp quản đội.`;
      }
      if (g.aid) {
        const id = player(ws).id;
        if (g.aid.owner === id || g.members.size < 2) {
          g.aid = null;
          note += ' Đã dừng trợ chiến riêng.';
        } else withdraw(g.aid, id);
      }
      if (g.fight) {
        if (g.members.size < 2) return finish(g, `${note} Hủy trận vì thiếu người.`);
        update(g, note);
        if (allChosen(g)) resolve(g);
        return;
      }
      update(g, note);
    }
    directory();
  }
  function allChosen(g) {
    for (const m of g.members.values()) if (m.hp && !m.choice) return false;
    return true;
  }
  function receive(ws, msg) {
    const g = membership.get(ws), me = player(ws);
    if (msg.op === 'frame' || msg.op === 'ack') return;
    if (msg.op === 'leave') return remove(ws, 'Bạn đã rời đội.');
    if (!g) {
      if (!['create', 'join'].includes(msg.op)) return;
      if (blocked(ws)) return tell(ws, 'Kết thúc giao dịch hoặc đồng tu trước khi lập đội.');
      const team = msg.op === 'create' ? { id: crypto.randomUUID(), leader: ws, slot: me.slot, members: new Map() } : groups.get(msg.id);
      if (!team || team.fight || team.aid || team.members.size >= 5 || me.slot !== team.slot) return tell(ws, 'Cần cùng địa điểm và đội đang tuyển người.');
      groups.set(team.id, team);
      membership.set(ws, team);
      team.members.set(ws, {});
      update(team, msg.op === 'create' ? 'Đã lập đội. Chờ đạo hữu ở cùng địa điểm.' : `${me.name} đã nhập đội.`);
      return directory();
    }
    if (g.slot !== me.slot) return move(ws);
    const f = g.fight;
    if (f) {
      const m = g.members.get(ws);
      if (msg.id !== f.id || msg.turn !== f.turn || !m.hp || m.choice || !['attack', 'guard'].includes(msg.op)) return;
      if (Date.now() >= f.deadline) return resolve(g);
      m.choice = msg.op;
      return allChosen(g) ? resolve(g) : update(g);
    }
    if (g.aid || msg.op === 'ask') return assist(g, ws, msg);
    if (g.leader !== ws || msg.id !== g.id) return;
    if (msg.op === 'start') return start(g, enemies.find(e => e.id === msg.enemy));
    if (msg.op === 'transfer') for (const w of g.members.keys()) if (w !== ws && player(w).id === msg.to) {
      g.leader = w;
      update(g, `${player(w).name} đã nhận chức đội trưởng.`);
      return directory();
    }
  }
  function move(ws) {
    const g = membership.get(ws);
    if (g && player(ws).slot !== g.slot) remove(ws, 'Bạn đã rời địa điểm nên không còn trong đội.');
  }
  function busy(ws) {
    const g = membership.get(ws);
    return !!g?.fight || !!g?.aid && (g.aid.owner === player(ws).id || g.aid.helpers.includes(player(ws).id));
  }
  function mission(ws) {
    const g = membership.get(ws);
    return g?.aid?.owner === player(ws).id ? g : undefined;
  }
  function frame(ws) {
    const group = mission(ws);
    if (group) engine.frame(group,gameOf(ws).state.run,(op,data)=>assist(group,ws,{op,...data}));
  }
  return { receive, join, move, leave: ws => remove(ws), busy, mission, frame, fighting: ws=>!!membership.get(ws)?.fight };
};
