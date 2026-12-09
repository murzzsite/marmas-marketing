const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/LPXPB7QX9E';
const TG_LINK = 'https://t.me/maslov_brand';
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const NS = 'http://www.w3.org/2000/svg';
  const goTo = el => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 56, behavior: reduce ? 'auto' : 'smooth' });
  const toForm = svc => {
    const s = $('#svc');
    if (s && svc) { const o = [...s.options].find(x => x.text === svc); if (o) s.value = o.value; }
    goTo($('#form'));
  };

  // шапка
  const bar = $('#bar');
  const fb = () => bar.classList.toggle('show', scrollY > 30);
  addEventListener('scroll', fb, { passive: true }); fb();

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'); if (h.length < 2) return;
    const t = $(h); if (!t) return;
    e.preventDefault();
    if (a.dataset.svc) toForm(a.dataset.svc); else goTo(t);
  }));

  // бегущая строка по скроллу
  safe(() => {
    const t = $('#ticker'); if (!t || reduce) return;
    const sp = $$('span', t);
    let loop = 0, tick = false;
    const measure = () => { loop = sp[6] ? sp[6].offsetLeft - sp[0].offsetLeft : 0; };
    const upd = () => { tick = false; if (loop) t.style.transform = 'translate3d(' + (-((scrollY * 0.4) % loop)).toFixed(1) + 'px,0,0)'; };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', measure); measure(); upd();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  });

  // наклон фото в hero
  safe(() => {
    const ph = $('#heroPhoto'); if (!ph || reduce || !matchMedia('(pointer:fine)').matches) return;
    const hero = $('#top');
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      ph.style.transform = 'perspective(900px) rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg)';
    });
    hero.addEventListener('pointerleave', () => { ph.style.transform = ''; });
  });

  // ===== сцена: куда уходит бюджет =====
  safe(() => {
    const scene = $('#flow'), stage = $('#stage'), svg = $('#flowSvg');
    if (!scene || !stage || !svg) return;
    const src = $('#src'), nodes = $$('.nd', stage), tl = $('#tl'), tlc = [...tl.children], steps = $$('#steps li');
    const types = ['keep', 'fix', 'keep', 'drop', 'fix'];
    nodes.forEach((n, i) => { n.dataset.k = types[i]; });
    const tan = [184, 165, 138], col = { keep: [31, 77, 64], fix: [217, 115, 43], drop: [154, 163, 158] };
    const o1 = [-190, 160, -120, 210, -170], o2 = [170, -200, 150, -140, 190];
    const a = [0.1, 0.9, 0.4, 0.75, 0.2], b = [0.8, 0.2, 0.6, 0.1, 0.9];
    const tags = {
      1: { keep: 'цифры есть', fix: 'цифр нет', drop: 'нет отдачи' },
      2: { keep: 'оставляем', fix: 'фиксируем', drop: 'отключаем' }
    };
    const paths = types.map(() => { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke-linecap', 'round'); svg.append(p); return p; });
    const leaks = Array.from({ length: 9 }, () => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 3.5); c.setAttribute('fill', '#D9732B'); svg.append(c); return c; });
    let G = null, P = 0, hot = -1, vis = true;

    const geom = () => {
      const W = stage.clientWidth, H = stage.clientHeight;
      const flowH = Math.max(120, H - tl.offsetHeight - 16);
      const rowH = flowH / 5, nw = Math.min(W * (W < 420 ? 0.38 : 0.34), 190), nh = Math.min(rowH - 8, 58);
      const sw = W < 420 ? 50 : 80, sT = flowH * 0.2, sH = flowH * 0.6;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      src.style.cssText = 'left:0;top:' + sT + 'px;width:' + sw + 'px;height:' + sH + 'px';
      nodes.forEach((n, i) => { n.style.cssText = 'left:' + (W - nw) + 'px;top:' + (i * rowH + (rowH - nh) / 2) + 'px;width:' + nw + 'px;height:' + nh + 'px'; });
      G = { W, H, flowH, nw, sw, sT, sH, rowH, wmax: Math.max(4, Math.min(sH / 5 - 3, 16)), sy: i => sT + sH * (i + 0.5) / 5, ey: i => i * rowH + rowH / 2, ex: W - nw };
    };
    const pt = (t, p0, p1, p2, p3) => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; };

    const state = p => {
      const e = ease(clamp((p - 0.18) / 0.22)), d = ease(clamp((p - 0.5) / 0.12));
      const idx = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
      return { e, d, idx, fade: 1 - 0.55 * clamp((p - 0.76) / 0.1), tlT: clamp((p - 0.78) / 0.14) };
    };

    let lastIdx = -1;
    const draw = time => {
      if (!G) return;
      const s = state(P);
      if (reduce) s.fade = 1;
      const sc = s.idx >= 3 ? s.fade : 1;
      const heights = G.flowH / 500;
      const geo = [];
      types.forEach((ty, i) => {
        const sx = G.sw, sy = G.sy(i), ex = G.ex, ey = G.ey(i), dx = ex - sx;
        const wob = Math.sin(time * 1.6 + i * 1.3) * 7 * (1 - s.e);
        const c1 = [lerp(sx + dx * (0.2 + 0.5 * a[i]), sx + dx * 0.5, s.e), lerp(sy + o1[i] * heights + wob, sy, s.e)];
        const c2 = [lerp(ex - dx * (0.2 + 0.5 * b[i]), sx + dx * 0.5, s.e), lerp(ey + o2[i] * heights - wob, ey, s.e)];
        geo.push([[sx, sy], c1, c2, [ex, ey]]);
        const k = ty === 'drop' ? lerp(1, 0.35, s.d) : ty === 'keep' ? lerp(0.85, 1.05, s.d) : 0.85;
        const rgb = tan.map((c, j) => Math.round(lerp(c, col[ty][j], s.d)));
        const p = paths[i];
        p.setAttribute('d', 'M' + sx + ' ' + sy + 'C' + c1[0].toFixed(1) + ' ' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) + ' ' + ex + ' ' + ey);
        p.setAttribute('stroke', 'rgb(' + rgb.join(',') + ')');
        p.setAttribute('stroke-width', (G.wmax * k).toFixed(1));
        p.setAttribute('stroke-dasharray', ty === 'drop' && s.d > 0.5 ? '7 7' : 'none');
        let op = (ty === 'drop' ? 1 - 0.7 * s.d : 1) * sc;
        if (hot >= 0 && hot !== i) op *= 0.3;
        p.setAttribute('opacity', op.toFixed(2));
      });
      leaks.forEach((c, j) => {
        const si = j % 5, t = 0.25 + 0.5 * (((j * 37) % 10) / 10), g = geo[si];
        const q = pt(t, g[0], g[1], g[2], g[3]), fall = (time * 38 + j * 23) % 44;
        c.setAttribute('cx', q[0].toFixed(1)); c.setAttribute('cy', (q[1] + 6 + fall).toFixed(1));
        c.setAttribute('opacity', (reduce ? 0 : (1 - s.e) * (1 - fall / 44) * 0.9).toFixed(2));
      });
      src.style.opacity = sc;
      nodes.forEach(n => { n.style.opacity = sc; });
      if (s.idx !== lastIdx) {
        lastIdx = s.idx;
        steps.forEach((l, i) => l.classList.toggle('on', i === s.idx));
        nodes.forEach(n => {
          n.classList.toggle('t', s.idx >= 1);
          n.classList.toggle('c', s.idx >= 2);
          if (s.idx >= 1) n.lastElementChild.textContent = tags[s.idx >= 2 ? 2 : 1][n.dataset.k];
        });
      }
      tl.style.opacity = s.tlT > 0 ? 1 : 0;
      tlc.forEach((c, i) => { const v = ease(clamp(s.tlT * 1.7 - i * 0.35)); c.style.opacity = v; c.style.transform = 'translateY(' + ((1 - v) * 30).toFixed(1) + 'px)'; });
    };

    const progress = () => { const r = scene.getBoundingClientRect(); P = clamp(-r.top / Math.max(1, r.height - innerHeight)); };
    nodes.forEach((n, i) => {
      n.addEventListener('pointerenter', () => { hot = i; if (reduce) draw(0); });
      n.addEventListener('pointerleave', () => { hot = -1; if (reduce) draw(0); });
    });
    geom();
    if (reduce) {
      scene.classList.add('static'); geom(); P = 1; draw(0);
      addEventListener('resize', () => { geom(); draw(0); });
      return;
    }
    new IntersectionObserver(en => { vis = en[0].isIntersecting; }, { rootMargin: '100px' }).observe(scene);
    addEventListener('resize', () => { geom(); progress(); });
    const loop = now => { if (vis) { progress(); draw(now / 1000); } requestAnimationFrame(loop); };
    progress(); requestAnimationFrame(loop);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { geom(); });
  });

  // ===== проверка каналов =====
  safe(() => {
    const chips = $$('#chips .chip'), cells = $$('#meter i'), v = $('#verdict');
    if (!chips.length) return;
    const upd = () => {
      const on = chips.filter(c => c.getAttribute('aria-pressed') === 'true').length, miss = chips.length - on;
      cells.forEach((c, i) => c.classList.toggle('ok', i < on));
      if (!on) v.textContent = 'Пока ни один канал не отмечен.';
      else if (!miss) v.textContent = 'Цифры есть по всем каналам. Следующий вопрос: что из этого усиливать, а что отключать. Это решается на консультации или в аудите.';
      else v.textContent = 'Без цифр: ' + miss + ' из ' + chips.length + '. По ним сначала начинаем фиксировать данные: без них канал не отключаем. Один канал проверяется за 15 минут.';
    };
    chips.forEach(c => c.addEventListener('click', () => { c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); upd(); }));
    upd();
  });

  // ===== форма =====
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    payload.phone = payload.contact;
    payload.comment = 'Источник: сайт MARMAS (marmas-marketing). Что подходит: ' + payload.service + (payload.comment ? '. ' + payload.comment : '');
    delete payload.consent;
    const tgText = 'Заявка с сайта. Имя: ' + payload.name + '. Контакт: ' + payload.contact + '. ' + payload.comment;
    const tgLink = TG_LINK + '?text=' + encodeURIComponent(tgText);
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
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
