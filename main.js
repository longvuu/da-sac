(window.tuTienMods ??= []).push({
  id: 'da_sac',
  ready(tt, mod) {
    if (mod.options.giao_dien === 'goc') return;
    const root = document.documentElement;
    const base = getComputedStyle(root);
    const rgbName = key => `--ui-${key}-rgb`;
    const channels = key => base.getPropertyValue(rgbName(key)).split(',').map(Number);

    // Game vẽ địa hình, chữ và dấu mốc trên cùng một canvas. Đổi độ sáng
    // giấy → nền, mực → chữ, giữ phần màu riêng của từng dấu mốc.
    let matrix;
    if (mod.options.ban_do) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', '0');
      svg.setAttribute('height', '0');
      svg.setAttribute('aria-hidden', 'true');
      svg.style.position = 'absolute';
      svg.innerHTML = `<filter id="da-sac-map" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix"/>
      </filter>`;
      matrix = svg.querySelector('feColorMatrix');
      document.body.append(svg);
      const style = document.createElement('style');
      style.textContent = '#map > canvas { filter: url(#da-sac-map); }';
      document.head.append(style);
    }

    function updateMap() {
      if (!matrix) return;
      const paper = channels('paper');
      const surface = channels('surface');
      const ink = channels('ink');
      // Chuẩn hóa sắc vàng của giấy gốc trước khi tính độ sáng và độ bão hòa.
      const parchment = [222, 209, 186];
      const weights = [.3, .5, .2];
      // Tăng tương phản tên địa danh trên màn hình cảm ứng mà không thêm lớp lọc.
      const inkLevel = matchMedia('(pointer: coarse)').matches ? .22 : .14;
      const rows = parchment.map((_, i) => {
        const dark = (paper[i] * .65 + surface[i] * .35) / 255;
        const light = ink[i] / 255;
        const slope = (dark - light) / (1 - inkLevel);
        const saturation = 1.15;
        const coefficients = weights.map((weight, j) =>
          (weight * (slope - saturation) + (i === j ? saturation : 0)) * 255 / parchment[j]);
        return [...coefficients, 0, dark - slope].join(' ');
      });
      matrix.setAttribute('values', `${rows.join(' ')} 0 0 0 1 0`);
    }
    if (mod.options.giao_dien !== 'tu_phoi') {
      updateMap();
      return;
    }

    const storageKey = 'mod:da_sac:palette';
    const labels = {
      paper: 'Nền', surface: 'Thẻ và ô nhập', ink: 'Chữ chính', accent: 'Màu nhấn',
      'ink-soft': 'Chữ phụ', muted: 'Chữ mờ', gold: 'Vàng kim', jade: 'Ngọc lục',
      orange: 'Cảnh báo', rose: 'Hồng đào',
    };
    // Khi tăng tương phản, game dùng màu chữ chính cho cả ba cấp chữ.
    const keys = Object.keys(labels).filter(key => !mod.options.tuong_phan || !['ink-soft', 'muted'].includes(key));
    const defaults = {};
    const valid = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
    const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    for (const key of keys) {
      defaults[key] = '#' + channels(key).map(n => n.toString(16).padStart(2, '0')).join('');
    }

    function readable(colors) {
      const luminance = hex => rgb(hex).reduce((sum, channel, i) => {
        const s = channel / 255;
        const linear = s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
        return sum + [0.2126, 0.7152, 0.0722][i] * linear;
      }, 0);
      const background = Math.max(luminance(colors.paper), luminance(colors.surface));
      return ['ink', 'accent'].every(key => (luminance(colors[key]) + .05) / (background + .05) >= 3);
    }

    let saved = {};
    try {
      const data = JSON.parse(localStorage.getItem(storageKey));
      for (const key of Object.keys(labels)) {
        if (valid(data?.[key])) saved[key] = data[key];
      }
    } catch (error) {
      mod.log('Không đọc được bảng màu đã lưu:', error.message);
    }
    if (!readable({ ...defaults, ...saved })) saved = {};
    function apply() {
      for (const key of keys) {
        if (saved[key]) root.style.setProperty(rgbName(key), rgb(saved[key]).join(', '));
        else root.style.removeProperty(rgbName(key));
      }
      updateMap();
    }
    apply();

    mod.ui.addPanel({ id: 'bang_mau', title: 'Bảng màu Dạ Sắc', mount });
    function mount(el) {
      const draft = { ...defaults, ...saved };
      el.innerHTML = `
        <div class="ds-editor">
          <div class="ds-preview">
            <strong>Động phủ</strong> · <span>Tu luyện</span>
            <div>Tu vi <b>+120</b> · <b>35 linh thạch</b> · <b>Khí lực thấp</b> · <b>Nhân duyên</b></div>
            <small>Chưa mở khóa</small>
          </div>
          <div class="ds-fields"></div>
          <div class="ds-footer">
            <div role="status"></div>
            <div class="ds-actions">
              <button type="button" class="nut-chinh">Lưu và áp dụng</button>
              <button type="button">Đặt lại</button>
            </div>
          </div>
        </div>`;
      const fields = el.querySelector('.ds-fields');
      const preview = el.querySelector('.ds-preview');
      const status = el.querySelector('[role=status]');
      const [save, reset] = el.querySelectorAll('.ds-actions button');
      const controls = {};
      for (const key of keys) {
        const label = document.createElement('div');
        label.innerHTML = `<label for="ds-${key}">${labels[key]}</label><input id="ds-${key}" type="color"><input type="text" aria-label="Mã màu ${labels[key]}" maxlength="7" spellcheck="false" autocomplete="off" autocapitalize="off" enterkeyhint="done">`;
        fields.append(label);
        const [picker, hex] = label.querySelectorAll('input');
        controls[key] = { picker, hex };
        picker.value = hex.value = draft[key];
        picker.oninput = () => {
          hex.value = draft[key] = picker.value;
          render();
        };
        hex.oninput = () => {
          if (valid(hex.value)) picker.value = draft[key] = hex.value;
          render();
        };
      }

      function render() {
        for (const key of keys) preview.style.setProperty(`--ds-${key}`, draft[key]);
        const invalid = keys.find(key => !valid(controls[key].hex.value));
        save.disabled = !!invalid || !readable(draft);
        status.textContent = invalid ? `${labels[invalid]}: nhập mã dạng #12ABCD.`
          : save.disabled ? 'Hãy làm nền và thẻ tối hơn hoặc tăng độ sáng của chữ chính và màu nhấn (tối thiểu 3:1).'
          : mod.options.tuong_phan ? 'Tăng tương phản đang dùng màu chữ chính cho cả chữ phụ và chữ mờ.'
          : 'Chọn ô màu hoặc nhập mã #RRGGBB. Đóng bảng để bỏ thay đổi chưa lưu.';
      }
      reset.onclick = () => {
        for (const key of keys) {
          const { picker, hex } = controls[key];
          picker.value = hex.value = draft[key] = defaults[key];
        }
        render();
        if (mod.options.tuong_phan) {
          delete draft['ink-soft'];
          delete draft.muted;
        }
        status.textContent = 'Đang xem trước Mặc Ngọc. Nhấn Lưu và áp dụng để đặt lại.';
      };
      save.onclick = () => {
        try {
          localStorage.setItem(storageKey, JSON.stringify(draft));
        } catch (error) {
          status.textContent = 'Không thể lưu bảng màu. Kiểm tra quyền lưu dữ liệu trên máy.';
          mod.log(error.message);
          return;
        }
        saved = { ...draft };
        apply();
        status.textContent = 'Đã lưu và áp dụng bảng màu trên máy này.';
      };
      render();
    }
  },
});
