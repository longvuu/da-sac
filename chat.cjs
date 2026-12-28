// Hình sao: một máy trung tâm chuyển tiếp đúng một lần. Không chuyển save hay điểm.
module.exports = function chat({ send, broadcast, text, name, address, key, secret, WebSocket }) {
  const peers = new Map();
  let hub, linked = false;
  if (!text(name, 40)) throw Error('Tên server cần từ 1 đến 40 ký tự.');
  const status = () => ({ type: 'chatStatus', name, linked: address ? linked : peers.size > 0 });
  function relay(server, player, message) {
    const line = { type: 'global', server, player, text: message };
    broadcast(line);
    for (const ws of peers.keys()) send(ws, line);
  }
  function accept(ws, msg) {
    if (address || !secret || msg.type !== 'bridge' || msg.key !== secret || !text(msg.name, 40)) return ws.close(4010, 'Sai mã liên server.');
    if (peers.size >= 32 || msg.name === name || [...peers.values()].includes(msg.name)) return ws.close(4011, 'Trùng tên máy chủ hoặc đã đầy.');
    peers.set(ws, msg.name);
    send(ws, { type: 'linked' });
    broadcast(status());
    console.log('Đã nối:', msg.name);
  }
  function connect() {
    const ws = hub = new WebSocket(address, { maxPayload: 4096, handshakeTimeout: 7000, perMessageDeflate: false });
    ws.on('open', () => send(ws, { type: 'bridge', name, key }));
    ws.on('message', data => {
      let msg;
      try { msg = JSON.parse(data); } catch { return ws.terminate(); }
      if (msg?.type === 'linked') {
        linked = true;
        console.log('Đã nối kênh liên server.');
        broadcast(status());
      } else if (linked && msg?.type === 'global' && text(msg.server, 40) && text(msg.player, 80) && text(msg.text, 180)) {
        broadcast({ type: 'global', server: msg.server, player: msg.player, text: msg.text });
      }
    });
    ws.on('error', () => ws.terminate());
    ws.on('close', (code, reason) => {
      linked = false;
      broadcast(status());
      if (code === 4010 || code === 4011) return console.error(reason.toString(), 'Hãy mở lại Kết nối liên server.');
      console.log('Mất kênh liên server. Tự nối lại sau 10 giây.');
      setTimeout(connect, 10000).unref();
    });
  }
  function start() {
    console.log(`Tên server: ${name}`);
    if (!address) {
      console.log(`Mã liên server (chỉ gửi chủ server khác): ${secret}`);
      return;
    }
    if (!/^wss?:\/\/[\w.-]+(:\d{1,5})?\/?$/.test(address) || !key) {
      throw Error('Cần IP:cổng và mã liên server của máy trung tâm.');
    }
    connect();
  }
  return {
    start, status, accept,
    resume(ws, name) { peers.set(ws, name); },
    has: ws => peers.has(ws),
    leave(ws) { if (peers.delete(ws)) broadcast(status()); },
    receive(ws, msg) {
      if (msg.type === 'relay' && text(msg.player, 80) && text(msg.text, 180)) relay(peers.get(ws), msg.player, msg.text);
    },
    say(ws, player, message) {
      if (!status().linked) return send(ws, { type: 'line', line: 'Chưa kết nối server khác.' });
      if (address) send(hub, { type: 'relay', player, text: message });
      else relay(name, player, message);
    },
  };
};
