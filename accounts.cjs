const { randomBytes, randomUUID, scrypt, timingSafeEqual, subtle } = require('node:crypto');
const derive = require('node:util').promisify(scrypt);
const admin = require('./admin.json');
const opts = { N: 32768, r: 8, p: 3, maxmem: 48 * 1024 * 1024 };
const validName = name => typeof name === 'string' && /^[a-z0-9][a-z0-9_]{2,23}$/.test(name) && !Object.hasOwn(Object.prototype,name);
const validVerifier = a => typeof a?.salt === 'string' && /^[a-f0-9]{32}$/.test(a.salt) && typeof a.hash === 'string' && /^[a-f0-9]{64}$/.test(a.hash);
function validAccounts(accounts, uuid) {
  if (accounts === undefined) return true;
  const keys = new Set();
  return !!accounts && typeof accounts === 'object' && !Array.isArray(accounts) && Object.entries(accounts).every(([name,a]) => {
    if (!validName(name) || !uuid(a?.life) || keys.has(a.life) || !validVerifier(a)) return false;
    keys.add(a.life);
    return true;
  });
}
// Khóa tạm cho địa chỉ WS trực tiếp. Mỗi lần đăng nhập dùng nhãn OAEP riêng.
let pair, publicKey;
function loginKey() {
  pair ??= subtle.generateKey({ name:'RSA-OAEP', modulusLength:4096, publicExponent:new Uint8Array([1,0,1]), hash:'SHA-256' }, false, ['encrypt','decrypt']);
  return publicKey ??= pair.then(keys => subtle.exportKey('jwk',keys.publicKey));
}
async function readPassword(msg,nonce) {
  if (!nonce) return msg.password;
  if (typeof msg.sealed !== 'string' || msg.sealed.length !== 684) throw Error('Mật khẩu không hợp lệ.');
  const fields = [nonce,msg.mode,msg.username];
  if (msg.device) fields.push(msg.device);
  const label = Buffer.from(JSON.stringify(fields));
  try {
    const data = await subtle.decrypt({ name:'RSA-OAEP', label },(await pair).privateKey,Buffer.from(msg.sealed,'base64'));
    return new TextDecoder().decode(data);
  } catch { throw Error('Không thể xác nhận mật khẩu. Hãy đăng nhập lại.'); }
}
const deviceTTL = 30 * 24 * 60 * 60 * 1000;
async function deviceKey(device) {
  if (typeof device !== 'string' || device.length !== 88) throw Error('Khóa thiết bị không hợp lệ.');
  try {
    return await subtle.importKey('raw',Buffer.from(device,'base64'),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  } catch { throw Error('Khóa thiết bị không hợp lệ.'); }
}
function rememberDevice(user,device,save) {
  const now = Date.now(), before = user.devices;
  const devices = (before || []).filter(d=>d.until>now && d.key!==device).slice(-4);
  devices.push({key:device,until:now+deviceTTL});
  user.devices = devices;
  try { save(); } catch { user.devices = before; throw Error('Không lưu được thiết bị.'); }
  return deviceTTL;
}
function accounts(world, save) {
  const users = world.accounts ??= {};
  if (!validName(admin.name) || !validVerifier(admin)) throw Error('Cấu hình admin.json không hợp lệ.');
  // Máy chủ lưu thế giới trước khi nhận kết nối. Không cấp quyền cho tài khoản cũ trùng tên.
  const owner = users[admin.name] ??= { life:randomUUID(), salt:admin.salt, hash:admin.hash };
  const adminLife = owner.salt === admin.salt && owner.hash === admin.hash ? owner.life : undefined;
  if (!adminLife) console.warn(`Tài khoản ${admin.name} đã tồn tại với thông tin xác thực khác. Giữ nguyên tài khoản, không cấp quyền Admin.`);
  const attempts = new Map();
  const inFlight = new Set();
  async function authenticate(msg, connected, { nonce, deviceLogin, protect } = {}) {
    const { mode } = msg;
    const name = typeof msg.username === 'string' ? msg.username.trim().toLowerCase() : '';
    if (!validName(name) || !['register','login'].includes(mode)) throw Error('Tài khoản cần 3–24 chữ không dấu, số hoặc gạch dưới.');
    const line = users[name];
    if (mode === 'register' && line) throw Error('Tài khoản đã tồn tại. Hãy đăng nhập.');
    const now = Date.now();
    for (const [key, row] of attempts) if (row.until <= now) attempts.delete(key);
    const row = attempts.get(name) || { count:0, until:now+60000 };
    if (row.count >= 5) throw Error('Quá nhiều lần thử. Chờ một phút.');
    if (inFlight.has(name) || inFlight.size >= 3) throw Error('Máy chủ đang xác thực. Hãy thử lại sau ít giây.');
    attempts.set(name,row);
    row.count++;
    inFlight.add(name);
    try {
      if (msg.proof !== undefined) {
        const known = deviceLogin && mode === 'login' && line?.devices?.some(d=>d.key===msg.device && d.until>Date.now());
        if (!known || typeof msg.proof !== 'string' || msg.proof.length !== 88) throw Error('Tài khoản lưu đã hết hạn. Hãy nhập lại mật khẩu.');
        const key = await deviceKey(msg.device);
        const data = Buffer.from(JSON.stringify([world.id,nonce,name]));
        if (!await subtle.verify({name:'ECDSA',hash:'SHA-256'},key,Buffer.from(msg.proof,'base64'),data)) throw Error('Không xác nhận được thiết bị. Hãy nhập lại mật khẩu.');
        if (!connected()) return;
        attempts.delete(name);
        return { life:line.life, name, admin:line.life===adminLife };
      }
      if (deviceLogin) await deviceKey(msg.device);
      const password = await readPassword(msg,protect ? nonce : undefined);
      if (typeof password !== 'string' || !password.trim() || password.length > 128) throw Error('Mật khẩu không hợp lệ.');
      if (mode === 'register' && password.length < 10) throw Error('Mật khẩu đăng ký cần 10–128 ký tự.');
      const salt = line?.salt ?? randomBytes(16).toString('hex');
      const hash = await derive(password,Buffer.from(salt,'hex'),32,opts);
      if (!connected()) return;
      if (mode === 'login') {
        if (!line || !timingSafeEqual(hash,Buffer.from(line.hash,'hex'))) throw Error('Sai tài khoản hoặc mật khẩu.');
      } else {
        users[name] = { life:randomUUID(), salt, hash:hash.toString('hex') };
        try { save(); } catch { delete users[name]; throw Error('Không lưu được tài khoản.'); }
      }
      attempts.delete(name);
      const life = users[name].life;
      return { life, name, admin:life === adminLife };
    } finally { inFlight.delete(name); }
  }
  return authenticate;
}
module.exports = { accounts, validAccounts, loginKey, rememberDevice };
