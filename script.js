const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/LPXPB7QX9E';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · \"Фудсервис\" · \"FoodService\""],
    ["max_2/channel", "MAX · RestoMag"],
    ["max_3/channel", "MAX · Проект-кафе-ресторан-общепит РЕСТОПЛАН"],
    ["max_4/channel", "MAX · Клуб директоров: бизнес, маркетинг и менеджмент"],
    ["max_5/channel", "MAX · Малое дело"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}
const TG_LINK = 'https://t.me/maslov_brand';
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // метки рекламы: берём из адреса и держим, пока открыта вкладка
  const TAGS = (() => {
    const q = new URLSearchParams(location.search);
    const found = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid', 'from']
      .filter(k => q.get(k)).map(k => k + '=' + q.get(k).slice(0, 80)).join(', ');
    try {
      if (found) sessionStorage.setItem('tags', found);
      return found || sessionStorage.getItem('tags') || '';
    } catch (e) { return found; }
  })();

  $$('a[data-svc]').forEach(a => a.addEventListener('click', () => {
    const s = $('#svc'), o = s && [...s.options].find(x => x.text === a.dataset.svc);
    if (o) s.value = o.value;
  }));

  // нижняя кнопка на телефоне: после первого экрана и до формы
  const dock = $('#dock'), formSec = $('#form');
  const dockUpd = () => dock.classList.toggle('on', scrollY > innerHeight * 0.8 && formSec.getBoundingClientRect().top > innerHeight * 0.85);
  addEventListener('scroll', dockUpd, { passive: true }); dockUpd();

  // ===== карта бюджета =====
  const chips = $$('#chips .chip'), rows = $$('#mapOut li'), svg = $('#mapSvg'), verdict = $('#verdict');
  const paths = chips.map((_, i) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const y = 50 + i * 100, s = 190 + i * 30;
    p.setAttribute('d', 'M0 ' + s + 'C55 ' + s + ' 45 ' + y + ' 100 ' + y);
    p.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.append(p);
    return p;
  });
  const draw = () => {
    let n = 0;
    chips.forEach((c, i) => {
      const ok = c.getAttribute('aria-pressed') === 'true';
      if (ok) n++;
      paths[i].classList.toggle('ok', ok);
      rows[i].classList.toggle('ok', ok);
      rows[i].lastElementChild.textContent = ok ? 'можно оценить' : 'нет цифр';
    });
    if (verdict) verdict.textContent = !n ? 'Пока не отмечено ни одного канала. Начать стоит с того, чтобы считать заявки и продажи.'
      : n === chips.length ? 'Цифры есть везде. Следующий вопрос: что усиливать, а что отключать.'
      : 'Без цифр: ' + (chips.length - n) + ' из ' + chips.length + '. Эти каналы не отключаем вслепую, а начинаем по ним считать.';
  };
  chips.forEach(c => c.addEventListener('click', () => { c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true')); draw(); }));
  draw();

  // ===== форма =====
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    {
      const fields = e.currentTarget.elements;
      if (fields._gotcha.value || e.currentTarget.querySelector('button[type="submit"]').disabled) return;
      const feedback = document.getElementById('msg');
      const contactField = fields.contact;
      const value = contactField.value.trim();
      const digits = value.replace(/\D/g, '');
      const phone = /^\+?[\d\s().–—-]+$/.test(value) && digits.length >= 8 && digits.length <= 15
        && (!/^\+7/.test(value) || digits.length === 11);
      const handle = /[\p{L}]/u.test(value) && value.length >= 3 && !/^(?:https?:\/\/)?t\.me\/?$/i.test(value);
      if (!fields.name.value.trim()) {
        feedback.textContent = 'Укажите, как к вам обращаться.';
        fields.name.focus();
        return;
      }
      if (!phone && !handle) {
        feedback.textContent = 'Укажите полный номер телефона или ник в Telegram.';
        contactField.focus();
        return;
      }
    }
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    payload.phone = payload.contact;
    payload.comment = 'Источник: ' + (form.dataset.source || 'пробная страница MARMAS (marmas-marketing)') + '. Что нужно: ' + payload.service + (payload.comment ? '. ' + payload.comment : '') + '. Метки: ' + (TAGS || 'нет');
    delete payload.consent;
    const tgText = 'Заявка с сайта. Имя: ' + payload.name + '. Контакт: ' + payload.contact + '. ' + payload.comment;
    const tgLink = TG_LINK + '?text=' + encodeURIComponent(tgText);
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(withChecklistSource(payload)), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      msg.textContent = 'Заявка отправлена. Скоро свяжемся.'; form.reset();
    } catch (err) {
      console.error(err);
      msg.textContent = 'Заявка не ушла автоматически. Отправьте её одним касанием в Telegram: ';
      const a = document.createElement('a'); a.href = tgLink; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'отправить в Telegram';
      msg.append(a, '. Текст уже готов, останется нажать «Отправить».');
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
