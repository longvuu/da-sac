const fs = require('node:fs');
const path = require('node:path');
for (const file of ['admin.json', 'runtime/game.js']) {
  if (!fs.existsSync(path.join(__dirname, file)) && !fs.existsSync(path.join(__dirname, 'build-runtime.cjs'))) {
    throw Error(`Thiếu ${file}. Giải nén dong-tu-elysian-private.zip vào thư mục chứa index.js. Nếu đã có admin.json, giữ file cũ.`);
  }
}
require('./server.cjs');
