/* Yo'ldosh 3D Career Workshop: self-installing add-on.
   Usage: put this file next to index.html and add ONE line before </body>:
   <script src="workshop.js"></script>
   It injects its own CSS and HTML section after <main>, then starts. */
(function () {
  function install() {
    if (document.getElementById('career-3d-workshop')) return;
    var st = document.createElement('style');
    st.textContent = "\n    /* ---- 3D Career Workshop (additive, theme-aware) ---- */\n    .cw-canvas-wrap { position: relative; border-radius: 1.25rem; overflow: hidden; min-height: 380px; }\n    .cw-canvas { width: 100%; height: 420px; display: block; cursor: grab; touch-action: none; }\n    .cw-canvas:active { cursor: grabbing; }\n    .cw-chip { transition: transform .18s ease, border-color .2s ease; }\n    .cw-chip:hover { transform: translateY(-2px); }\n    .cw-level { display: flex; gap: .6rem; align-items: flex-start; padding: .55rem .7rem; border-radius: .8rem; border: 1px solid var(--border-subtle); background: var(--bg-card-inset); }\n    .cw-level-on { border-color: var(--accent-primary); background: var(--bg-surface-elevated); }\n";
    document.head.appendChild(st);
    var host = document.createElement('div');
    host.innerHTML = "<section id=\"career-3d-workshop\" class=\"max-w-7xl mx-auto px-4 sm:px-6 pb-16\">\n    <div class=\"yd-surface border rounded-3xl p-5 sm:p-8 shadow-2xl space-y-6\">\n      <div>\n        <span id=\"cw-tag\" class=\"yd-accent-emerald inline-block text-[11px] font-extrabold uppercase tracking-widest mb-1\"></span>\n        <h2 id=\"cw-title\" class=\"yd-text-primary text-2xl sm:text-4xl font-extrabold tracking-tight\"></h2>\n        <p id=\"cw-desc\" class=\"yd-text-muted text-xs sm:text-sm mt-1.5 max-w-3xl\"></p>\n      </div>\n\n      <div class=\"grid grid-cols-1 lg:grid-cols-12 gap-6 items-start\">\n        <!-- Left: preferences + job chips -->\n        <div class=\"lg:col-span-5 space-y-5\">\n          <div id=\"cw-prefs\" class=\"yd-inset rounded-2xl border p-4 space-y-4\"></div>\n          <div>\n            <p id=\"cw-jobs-label\" class=\"yd-accent-amber text-[11px] font-bold uppercase tracking-wider mb-2\"></p>\n            <div id=\"cw-jobs\" class=\"flex flex-wrap gap-2\"></div>\n          </div>\n        </div>\n\n        <!-- Right: 3D stage + growth ladder -->\n        <div class=\"lg:col-span-7 space-y-4\">\n          <div class=\"cw-canvas-wrap yd-inset border\">\n            <canvas id=\"cw-canvas\" class=\"cw-canvas\"></canvas>\n            <div id=\"cw-hint\" class=\"pointer-events-none absolute bottom-2 left-3 right-3 text-[11px] yd-text-muted font-bold\"></div>\n          </div>\n          <div id=\"cw-info\" class=\"yd-inset rounded-2xl border p-4 space-y-3\"></div>\n        </div>\n      </div>\n    </div>\n  </section>";
    var main = document.querySelector('main');
    var sec = host.firstElementChild;
    if (main && main.parentNode) main.parentNode.insertBefore(sec, main.nextSibling);
    else document.body.appendChild(sec);
    
(function () {
  // ---------- Trilingual UI text (own dictionary; does not touch your i18n) ----------
  const T = {
    uz: { tag: "3D USTAXONA · KASB VA O'SISH YO'LLARI", title: "3D Kasb Ustaxonasi", desc: "Chapdan ishni tanlang — o'ng tomonda shu kasbning o'sish zinapoyasi 3D ko'rinadi. Har bir pog'onada nima qilish kerakligi yozilgan.", fmt: "Ish formati", pace: "Birinchi daromad muddati", lvl: "Mening maqsad pog'onam", any: "Hammasi", office: "Tashkilotda", remote: "Masofaviy", own: "O'z ishim", fast: "1–2 oy", medium: "3–6 oy", long: "6–12+ oy", jobs: "Ishlarni tanlang (bosing):", hint: "Sudrab aylantiring · 1-pog'ona = boshlanish, 4 = eng yuqori · 🎯 = sizning maqsadingiz (slayder) · Chapdan ishni tanlang", ladder: "O'sish zinapoyasi", grow: "Qanday o'sish mumkin", match: "Afzalliklarga mos", nomatch: "Qisman mos", level: "Pog'ona" },
    ru: { tag: "3D МАСТЕРСКАЯ · ПРОФЕССИИ И РОСТ", title: "3D Мастерская профессий", desc: "Выберите работу слева — справа появится 3D-лестница роста этой профессии. На каждой ступени подписано, кем вы становитесь.", fmt: "Формат работы", pace: "Срок первого дохода", lvl: "Моя целевая ступень", any: "Любой", office: "В организации", remote: "Удалённо", own: "Своё дело", fast: "1–2 мес.", medium: "3–6 мес.", long: "6–12+ мес.", jobs: "Выберите работы (нажмите):", hint: "Тяните для вращения · ступень 1 = старт, 4 = вершина · 🎯 = ваша цель (ползунок) · Выберите работу слева", ladder: "Лестница роста", grow: "Как расти", match: "Подходит", nomatch: "Частично", level: "Ступень" },
    en: { tag: "3D WORKSHOP · JOBS & GROWTH PATHS", title: "3D Career Workshop", desc: "Pick a job on the left — its growth staircase appears in 3D on the right. Every step is labeled with the role you reach.", fmt: "Work format", pace: "Time to first income", lvl: "My target level", any: "Any", office: "Organization", remote: "Remote", own: "Own work", fast: "1–2 mo", medium: "3–6 mo", long: "6–12+ mo", jobs: "Choose jobs (click):", hint: "Drag to turn · step 1 = start, 4 = top · 🎯 = your goal (slider) · Pick a job on the left", ladder: "Growth ladder", grow: "Ways to grow", match: "Matches", nomatch: "Partial", level: "Level" }
  };

  // ---------- 12 NEW job lines: name[uz,ru,en], 4 growth levels, ways to grow ----------
  const jobs = [
    { id: "data", i: "📊", f: ["remote", "office"], p: "medium", n: ["Ma'lumotlar tahlilchisi", "Аналитик данных", "Data Analyst"],
      l: [["Excel va SQL asoslari", "Основы Excel и SQL", "Excel & SQL basics"], ["Junior tahlilchi", "Junior-аналитик", "Junior analyst"], ["BI / Senior tahlilchi", "BI / Senior-аналитик", "BI / Senior analyst"], ["Data bo'limi rahbari", "Руководитель отдела данных", "Head of data"]],
      g: ["IT Park kurslari, Google/Microsoft sertifikatlari, ochiq loyihalar portfoliosi.", "Курсы IT Park, сертификаты Google/Microsoft, портфолио проектов.", "IT Park courses, Google/Microsoft certificates, open-project portfolio."] },
    { id: "cyber", i: "🛡️", f: ["remote", "office"], p: "long", n: ["Kiberxavfsizlik mutaxassisi", "Специалист по кибербезопасности", "Cybersecurity Specialist"],
      l: [["Tarmoq va Linux asoslari", "Основы сетей и Linux", "Networks & Linux basics"], ["SOC operator", "Оператор SOC", "SOC analyst"], ["Pentester / muhandis", "Пентестер / инженер", "Pentester / engineer"], ["Xavfsizlik rahbari (CISO)", "Руководитель безопасности (CISO)", "Security lead (CISO)"]],
      g: ["CompTIA Security+, CEH, CTF musobaqalari va bank/telekom stajirovkalari.", "CompTIA Security+, CEH, CTF-соревнования и стажировки в банках/телекоме.", "CompTIA Security+, CEH, CTF contests and bank/telecom internships."] },
    { id: "electric", i: "⚡", f: ["office", "own"], p: "fast", n: ["Elektrik va avtomatika ustasi", "Электрик и мастер автоматики", "Electrician & Automation Tech"],
      l: [["Yordamchi elektrik", "Помощник электрика", "Apprentice electrician"], ["Malakali elektrik", "Квалифицированный электрик", "Certified electrician"], ["Avtomatika / PLC muhandisi", "Инженер автоматики / PLC", "Automation / PLC engineer"], ["Ustaxona yoki podryad egasi", "Владелец мастерской / подряда", "Workshop / contracting owner"]],
      g: ["Monomarkaz kursi, razryad olish, so'ng soliq.uz orqali o'z ishini ochish.", "Курс в моноцентре, получение разряда, затем самозанятость через soliq.uz.", "Vocational course, trade grade, then self-employment via soliq.uz."] },
    { id: "weld", i: "🔧", f: ["office", "own"], p: "fast", n: ["Payvandchi va CNC operatori", "Сварщик и оператор ЧПУ", "Welder & CNC Operator"],
      l: [["Payvandlash asoslari", "Основы сварки", "Welding basics"], ["Sertifikatlangan payvandchi", "Сертифицированный сварщик", "Certified welder"], ["CNC dasturchi-operator", "Оператор-программист ЧПУ", "CNC programmer-operator"], ["Ishlab chiqarish ustasi", "Мастер производства", "Production foreman"]],
      g: ["Texnikum va zavodlar bilan amaliyot, xalqaro payvand sertifikati.", "Практика на заводах и в техникумах, международный сертификат сварки.", "Plant/technical-college placements, international welding certificate."] },
    { id: "nurse", i: "🩺", f: ["office"], p: "medium", n: ["Hamshira va tibbiy xodim", "Медсестра и медработник", "Nurse & Medical Staff"],
      l: [["Kollej / tibbiy tayyorgarlik", "Колледж / медподготовка", "Medical college training"], ["Hamshira", "Медсестра", "Staff nurse"], ["Katta hamshira / toifali mutaxassis", "Старшая медсестра / категория", "Senior nurse / graded specialist"], ["Bo'lim yoki klinika boshqaruvchisi", "Руководитель отделения / клиники", "Ward or clinic manager"]],
      g: ["Malaka toifasi, xorijiy til (IELTS/Goethe) va xalqaro hamshiralik dasturlari.", "Квалификационная категория, язык (IELTS/Goethe), международные программы.", "Qualification grade, language exams (IELTS/Goethe), international nursing programs."] },
    { id: "chef", i: "🍞", f: ["office", "own"], p: "fast", n: ["Oshpaz va novvoy", "Повар и пекарь", "Chef & Baker"],
      l: [["Oshxona yordamchisi", "Помощник на кухне", "Kitchen assistant"], ["Oshpaz / novvoy", "Повар / пекарь", "Cook / baker"], ["Bosh oshpaz", "Шеф-повар", "Head chef"], ["Kafe yoki novvoyxona egasi", "Владелец кафе / пекарни", "Cafe / bakery owner"]],
      g: ["Kulinariya kurslari, HACCP gigiena sertifikati, YaTT ochib franshiza yoki kafe.", "Кулинарные курсы, сертификат HACCP, открытие ИП, кафе или франшиза.", "Culinary courses, HACCP hygiene certificate, sole-prop cafe or franchise."] },
    { id: "logistics", i: "🚚", f: ["office", "own"], p: "fast", n: ["Logistika va haydovchi", "Логистика и водитель", "Logistics & Driver"],
      l: [["Haydovchi / ombor xodimi", "Водитель / работник склада", "Driver / warehouse worker"], ["Dispetcher", "Диспетчер", "Dispatcher"], ["Logistika menejeri", "Менеджер по логистике", "Logistics manager"], ["Transport kompaniyasi egasi", "Владелец транспортной компании", "Fleet company owner"]],
      g: ["C/E toifa, xalqaro tashish (CMR/TIR) kurslari va 1C/WMS dasturlari.", "Категории C/E, курсы международных перевозок (CMR/TIR), 1C/WMS.", "C/E licenses, international freight (CMR/TIR) courses, 1C/WMS tools."] },
    { id: "tour", i: "🧭", f: ["office", "own", "remote"], p: "medium", n: ["Turizm gidi va mehmonxona xodimi", "Гид и работник гостиниц", "Tour Guide & Hospitality"],
      l: [["Yordamchi / tilni o'rganish", "Помощник / изучение языков", "Assistant / language learning"], ["Litsenziyali gid", "Лицензированный гид", "Licensed guide"], ["Tur operator menejeri", "Менеджер тур-оператора", "Tour operator manager"], ["Turfirma yoki mehmon uyi egasi", "Владелец турфирмы / гостевого дома", "Agency / guesthouse owner"]],
      g: ["Gid litsenziyasi, 2+ xorijiy til, Samarqand/Buxoro/Xiva marshrutlari.", "Лицензия гида, 2+ иностранных языка, маршруты Самарканд/Бухара/Хива.", "Guide license, 2+ languages, Samarkand/Bukhara/Khiva routes."] },
    { id: "acc", i: "🧾", f: ["office", "remote", "own"], p: "medium", n: ["Buxgalter va soliq maslahatchisi", "Бухгалтер и налоговый консультант", "Accountant & Tax Advisor"],
      l: [["Buxgalter yordamchisi", "Помощник бухгалтера", "Junior bookkeeper"], ["Buxgalter (1C)", "Бухгалтер (1С)", "Accountant (1C)"], ["Bosh buxgalter", "Главный бухгалтер", "Chief accountant"], ["Mustaqil audit/maslahat firmasi", "Своя аудиторская / консалтинговая фирма", "Own audit/advisory firm"]],
      g: ["1C kurslari, ACCA/DipIFR, soliq.uz bilan ishlash va mijozlar bazasi.", "Курсы 1С, ACCA/DipIFR, работа с soliq.uz и клиентская база.", "1C courses, ACCA/DipIFR, soliq.uz fluency and a client base."] },
    { id: "design", i: "🎨", f: ["remote", "own"], p: "fast", n: ["Grafik dizayner va SMM", "Графический дизайнер и SMM", "Graphic Designer & SMM"],
      l: [["Figma/Canva asoslari", "Основы Figma/Canva", "Figma/Canva basics"], ["Frilans dizayner", "Фриланс-дизайнер", "Freelance designer"], ["Brend / art-direktor", "Бренд- / арт-директор", "Brand / art director"], ["Kreativ agentlik egasi", "Владелец креативного агентства", "Creative agency owner"]],
      g: ["Do'konlar uchun logo va reklama, Behance portfolio, o'zini o'zi band qilish.", "Логотипы и реклама для магазинов, портфолио Behance, самозанятость.", "Logos and ads for local shops, Behance portfolio, self-employment."] },
    { id: "teach", i: "📚", f: ["office", "remote", "own"], p: "medium", n: ["O'qituvchi va repetitor", "Учитель и репетитор", "Teacher & Tutor"],
      l: [["Repetitor / yordamchi", "Репетитор / ассистент", "Tutor / assistant"], ["Maktab o'qituvchisi", "Школьный учитель", "School teacher"], ["Metodist / yuqori toifa", "Методист / высшая категория", "Methodist / top grade"], ["O'quv markazi rahbari", "Руководитель учебного центра", "Learning center director"]],
      g: ["Milliy/xalqaro sertifikat (CEFR, IELTS), onlayn kurslar va o'z o'quv markazi.", "Национальный/международный сертификат (CEFR, IELTS), онлайн-курсы, свой центр.", "National/international certificate (CEFR, IELTS), online courses, own center."] },
    { id: "solar", i: "☀️", f: ["office", "own"], p: "long", n: ["Quyosh energiyasi texnigi", "Техник солнечной энергетики", "Solar Energy Technician"],
      l: [["Montajchi yordamchisi", "Помощник монтажника", "Installer helper"], ["Panel montajchisi", "Монтажник панелей", "Panel installer"], ["Loyiha muhandisi", "Инженер проектов", "Project engineer"], ["Energiya kompaniyasi egasi", "Владелец энергокомпании", "Energy company owner"]],
      g: ["Texnikum + elektr xavfsizligi guruhi, davlat quyosh dasturlari va ishlab chiqaruvchilar bilan hamkorlik.", "Техникум + группа электробезопасности, госпрограммы и партнёрство с производителями.", "Technical college + electrical safety group, state solar programs and vendor partnerships."] }
  ];

  const st = { fmt: "any", pace: "any", lvl: 2, sel: new Set(["data", "electric"]), active: "data", yaw: 0.6, drag: false, moved: 0, lastX: 0 };
  const $ = (id) => document.getElementById(id);
  const lang = () => (typeof currentLang !== "undefined" && T[currentLang]) ? currentLang : "uz";
  const pick = (arr) => arr[{ uz: 0, ru: 1, en: 2 }[lang()]];
  const matches = (j) => (st.fmt === "any" || j.f.includes(st.fmt)) && (st.pace === "any" || j.p === st.pace);

  // ---------- UI (text, chips, ladder) ----------
  function chipRow(group, values) {
    const t = T[lang()];
    return values.map(v => `<button type="button" data-cw="${group}:${v}" class="cw-chip ${st[group] === v ? "yd-btn-primary" : "yd-btn-secondary border"} px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer">${t[v]}</button>`).join("");
  }
  function renderUI() {
    const t = T[lang()];
    $("cw-tag").textContent = t.tag; $("cw-title").textContent = t.title; $("cw-desc").textContent = t.desc;
    $("cw-jobs-label").textContent = t.jobs; $("cw-hint").textContent = t.hint;
    $("cw-prefs").innerHTML = `
      <div><p class="yd-text-secondary text-xs font-extrabold mb-2">${t.fmt}</p><div class="flex flex-wrap gap-2">${chipRow("fmt", ["any", "office", "remote", "own"])}</div></div>
      <div><p class="yd-text-secondary text-xs font-extrabold mb-2">${t.pace}</p><div class="flex flex-wrap gap-2">${chipRow("pace", ["any", "fast", "medium", "long"])}</div></div>
      <div><p class="yd-text-secondary text-xs font-extrabold mb-2">${t.lvl}: <span class="yd-accent-amber">${st.lvl} / 4</span></p>
        <input id="cw-lvl" type="range" min="1" max="4" step="1" value="${st.lvl}" class="w-full cursor-pointer"></div>`;
    $("cw-lvl").addEventListener("input", (e) => { st.lvl = +e.target.value; renderUI(); });
    $("cw-jobs").innerHTML = jobs.map(j => {
      const on = st.sel.has(j.id), m = matches(j);
      return `<button type="button" data-cw="job:${j.id}" class="cw-chip ${on ? "yd-btn-primary" : "yd-btn-secondary border"} ${m ? "ring-2 ring-amber-400/70" : ""} px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer">${j.i} ${pick(j.n)}</button>`;
    }).join("");
    renderInfo();
  }
  function renderInfo() {
    const t = T[lang()], j = jobs.find(x => x.id === st.active);
    if (!j) { $("cw-info").innerHTML = ""; return; }
    const m = matches(j);
    $("cw-info").innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="yd-text-primary text-base sm:text-lg font-extrabold">${j.i} ${pick(j.n)}</h3>
        <span class="${m ? "yd-btn-primary" : "yd-btn-secondary border"} px-2.5 py-0.5 rounded-full text-[11px] font-extrabold">${m ? t.match : t.nomatch}</span>
      </div>
      <p class="yd-accent-amber text-[11px] font-bold uppercase tracking-wider">${t.ladder}</p>
      <div class="space-y-2">${j.l.map((lv, k) => `<div class="cw-level ${k + 1 <= st.lvl ? "cw-level-on" : ""}"><span class="yd-btn-secondary border w-6 h-6 rounded-lg text-[11px] font-extrabold flex items-center justify-center shrink-0">${k + 1}</span><span class="yd-text-secondary text-xs font-bold">${pick(lv)}</span></div>`).join("")}</div>
      <p class="yd-accent-emerald text-[11px] font-bold uppercase tracking-wider pt-1">${t.grow}</p>
      <p class="yd-text-secondary text-xs leading-relaxed">${pick(j.g)}</p>`;
  }
  function toggleJob(id) {
    st.active = id; st.sel = new Set([id]);
    renderUI();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cw]"); if (!b || !$("career-3d-workshop").contains(b)) return;
    const [g, v] = b.getAttribute("data-cw").split(":");
    if (g === "job") toggleJob(v); else { st[g] = v; renderUI(); }
  });

  function startFallback() {
  // ---------- Clear 3D staircase (one job at a time) ----------
  st.sel = new Set([st.active]); st.base = 0; st.amp = 0.35; st.yaw = 0;
  const cv = $("cw-canvas"), ctx = cv.getContext("2d");
  const PITCH = 0.32, DIST = 9;
  const GOAL = { uz: "🎯 Maqsad", ru: "🎯 Цель", en: "🎯 Goal" };
  const START = { uz: "BOSHLANISH", ru: "СТАРТ", en: "START" };
  const TOP = { uz: "ENG YUQORI ★", ru: "ВЕРШИНА ★", en: "TOP ★" };
  let cw = 0, ch = 0, dpr = 1;

  // P(): turns a 3D point (x,y,z) into a 2D screen point; also returns its depth
  function P(x, y, z) {
    const c = Math.cos(st.yaw), s = Math.sin(st.yaw);
    const rx = x * c - z * s, rz = x * s + z * c;
    const cp = Math.cos(PITCH), sp = Math.sin(PITCH);
    const ry = y * cp - rz * sp, rz2 = y * sp + rz * cp;
    const sc = (cw / 6.6) * DIST / (DIST + rz2);
    return [cw / 2 + rx * sc, ch * 0.80 - ry * sc, rz2];
  }
  // box(): builds the 5 visible faces of one block (a "step")
  function box(x0, x1, y0, y1, z0, z1, hue, sat, lit) {
    const v = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]].map(a => P(a[0], a[1], a[2]));
    const F = [[[4, 5, 6, 7], 1.18], [[0, 1, 5, 4], 0.72], [[1, 2, 6, 5], 0.88], [[2, 3, 7, 6], 0.62], [[3, 0, 4, 7], 0.8]];
    return F.map(f => { const pts = f[0].map(i => v[i]); return { pts, depth: pts.reduce((a, p) => a + p[2], 0) / 4, fill: `hsl(${hue},${sat}%,${Math.min(88, lit * f[1])}%)` }; });
  }
  // label(): draws readable wrapped text on a semi-transparent card, returns its top y
  function label(txt, cx, baseY, maxW, fs, color, bg) {
    ctx.font = `bold ${fs}px sans-serif`;
    const words = txt.split(" "), lines = []; let cur = "";
    words.forEach(w => { const t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    lines.push(cur);
    const lh = fs + 3, hh = lines.length * lh + 6;
    const ww = Math.min(maxW + 12, Math.max(...lines.map(l => ctx.measureText(l).width)) + 12), top = baseY - hh;
    ctx.globalAlpha = 0.9; ctx.fillStyle = bg; ctx.fillRect(cx - ww / 2, top, ww, hh); ctx.globalAlpha = 1;
    ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    lines.forEach((l, i) => ctx.fillText(l, cx, top + 3 + lh * (i + 0.5)));
    return top;
  }
  function frame(t) {
    const r = cv.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(r.width * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
    cw = r.width; ch = r.height; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, ch);
    st.amp += ((st.drag ? 0 : 0.35) - st.amp) * 0.05;           // gentle sway, paused while dragging
    st.yaw = st.base + st.amp * Math.sin(t / 2000);
    const L = lang(), j = jobs.find(x => x.id === st.active) || jobs[0];
    const idx = jobs.indexOf(j), hue = idx * 30, m = matches(j);
    const col = getComputedStyle(document.body).color, bg = getComputedStyle(document.body).backgroundColor;
    const faces = [...box(-3, 3, -0.12, 0, -1.2, 1.2, hue, 10, 30)];
    const SW = 1.3, SH = 0.62;                                    // step width / height
    for (let k = 0; k < 4; k++) {
      const reached = k + 1 <= st.lvl, goal = k + 1 === st.lvl, x0 = -2.6 + k * SW;
      faces.push(...box(x0, x0 + SW, 0, (k + 1) * SH, -0.8, 0.8, goal && m ? 45 : hue, reached ? 70 : 12, reached ? 48 : 42));
    }
    faces.sort((a, b) => b.depth - a.depth);
    ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1;
    faces.forEach(f => { ctx.beginPath(); f.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = f.fill; ctx.fill(); ctx.stroke(); });

    // arrow along the floor: START -> TOP
    const a1 = P(-2.6, 0.02, -1.05), a2 = P(2.6, 0.02, -1.05);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(a2[0], a2[1]); ctx.lineTo(a2[0] - 9, a2[1] - 5); ctx.lineTo(a2[0] - 9, a2[1] + 5); ctx.fill();
    ctx.font = "bold 10px sans-serif"; ctx.textBaseline = "top"; ctx.textAlign = "left"; ctx.fillText(START[L], a1[0], a1[1] + 5);
    ctx.textAlign = "right"; ctx.fillText(TOP[L], a2[0], a2[1] + 5);

    // number on the front of each step + readable role name above it
    const spacing = Math.abs(P(-2.6 + SW, 0, 0)[0] - P(-2.6, 0, 0)[0]);
    const fs = Math.max(9, Math.min(12, spacing / 9));
    for (let k = 0; k < 4; k++) {
      const xc = -2.6 + k * SW + SW / 2, front = P(xc, (k + 1) * SH / 2, -0.8), tp = P(xc, (k + 1) * SH + 0.06, 0);
      ctx.fillStyle = "#fff"; ctx.font = `bold ${Math.round(fs * 2)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(k + 1), front[0], front[1]);
      const top = label(pick(j.l[k]), tp[0], tp[1], Math.max(60, spacing * 0.98), fs, col, bg);
      if (k + 1 === st.lvl) label(GOAL[L], tp[0], top - 2, 90, fs, "#111", "#fbbf24");
    }
    ctx.font = "bold 16px sans-serif"; ctx.fillStyle = col; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(j.i + " " + pick(j.n), 12, 10);
    requestAnimationFrame(frame);
  }
  // drag left/right to turn the staircase
  cv.addEventListener("pointerdown", (e) => { st.drag = true; st.lastX = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => { if (!st.drag) return; st.base = Math.max(-1.2, Math.min(1.2, st.base + (e.clientX - st.lastX) * 0.008)); st.lastX = e.clientX; });
  cv.addEventListener("pointerup", () => { st.drag = false; });
  cv.addEventListener("pointercancel", () => { st.drag = false; });

  
  requestAnimationFrame(frame);
  }

  // =====================================================================
  //  PREMIUM 3D STAGE (Three.js / WebGL). Falls back to the 2D staircase
  //  above automatically if Three.js cannot load or WebGL is unavailable.
  // =====================================================================
  const LEG = { uz: ["Erishilgan", "Maqsad", "Keyingi"], ru: ["Пройдено", "Цель", "Дальше"], en: ["Reached", "Goal", "Next"] };
  function startThree(THREE) {
    const old2d = $("cw-canvas"), wrap = old2d.parentNode;
    const c3 = document.createElement("canvas"); c3.className = "cw-canvas"; c3.style.height = "480px"; c3.style.touchAction = "pan-y";
    const renderer = new THREE.WebGLRenderer({ canvas: c3, antialias: true, alpha: true });   // throws if WebGL is missing
    old2d.style.display = "none"; wrap.insertBefore(c3, old2d);
    wrap.style.background = "radial-gradient(ellipse at 50% 25%, #1b2c45 0%, #0b111c 60%, #05070c 100%)";
    $("cw-hint").style.color = "#cbd5e1";
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; renderer.outputEncoding = THREE.sRGBEncoding;

    const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x0b111c, 16, 34);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100), target = new THREE.Vector3(0, 1.5, 0);

    // ---- lights: soft sky + key light with shadows + emerald and amber accents
    scene.add(new THREE.AmbientLight(0xffffff, 0.35), new THREE.HemisphereLight(0x9fb8ff, 0x1a1208, 0.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(4, 8, 5); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); scene.add(key);
    const pe = new THREE.PointLight(0x34d399, 1.3, 14); pe.position.set(-4, 3, 3); scene.add(pe);
    const pa = new THREE.PointLight(0xfbbf24, 1.1, 14); pa.position.set(4, 4, -2); scene.add(pa);

    // ---- platform: dark metal disc + glowing rings + soft glow on the floor
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.25, 96), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.35 }));
    plat.position.y = -0.125; plat.receiveShadow = true; scene.add(plat);
    [[4.6, 0.04, 0x34d399, 1], [3.9, 0.02, 0xfbbf24, 0.4]].forEach(r => { const m = new THREE.Mesh(new THREE.TorusGeometry(r[0], r[1], 12, 128), new THREE.MeshBasicMaterial({ color: r[2], transparent: true, opacity: r[3] })); m.rotation.x = Math.PI / 2; m.position.y = 0.02; scene.add(m); });
    const gc = document.createElement("canvas"); gc.width = gc.height = 256; const gg = gc.getContext("2d"), gr = gg.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(52,211,153,.55)"); gr.addColorStop(1, "rgba(52,211,153,0)"); gg.fillStyle = gr; gg.fillRect(0, 0, 256, 256);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 0.01; scene.add(glow);

    // ---- floating golden dust
    const N = 260, pp = new Float32Array(N * 3), pv = [];
    for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, r = Math.random() * 5; pp.set([Math.cos(a) * r, Math.random() * 6, Math.sin(a) * r], i * 3); pv.push(0.08 + Math.random() * 0.2); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pp, 3));
    scene.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xfde68a, size: 0.06, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })));

    // ---- traveler orb (climbs the steps up to your goal), goal ring, trophy
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x6ee7b7, emissiveIntensity: 1.4 }));
    const orbLight = new THREE.PointLight(0x6ee7b7, 1.2, 4); orb.add(orbLight); scene.add(orb);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 12, 64), new THREE.MeshBasicMaterial({ color: 0xfbbf24 })); ring.rotation.x = Math.PI / 2; scene.add(ring);
    const trophy = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.9, metalness: 0.7, roughness: 0.2 })); scene.add(trophy);

    // ---- overlay (title, progress, legend)
    const ov = document.createElement("div"); ov.style.cssText = "position:absolute;left:14px;top:12px;right:14px;pointer-events:none;color:#f8fafc;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap";
    wrap.appendChild(ov);

    // ---- helpers: rounded rect + text-label sprite
    function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function mkLabel(num, text, state, hue) {
      const c = document.createElement("canvas"); c.width = 400; c.height = 220; const g = c.getContext("2d");
      const acc = state === "goal" ? "#fbbf24" : state === "reached" ? `hsl(${hue},75%,62%)` : "#64748b";
      g.fillStyle = "rgba(10,16,28,.9)"; rr(g, 8, 26, 384, 186, 26); g.fill(); g.lineWidth = 5; g.strokeStyle = acc; g.stroke();
      g.fillStyle = acc; g.beginPath(); g.arc(48, 38, 32, 0, 6.283); g.fill();
      g.fillStyle = "#0b111c"; g.font = '800 40px "Plus Jakarta Sans", system-ui, sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(num), 48, 40);
      if (state === "goal") { g.font = "40px sans-serif"; g.fillText("🎯", 350, 40); }
      g.font = '700 38px "Plus Jakarta Sans", system-ui, sans-serif'; g.fillStyle = state === "future" ? "#94a3b8" : "#fff";
      const words = text.split(" "), lines = []; let cur = "";
      words.forEach(w => { const t = cur ? cur + " " + w : w; if (g.measureText(t).width > 350 && cur) { lines.push(cur); cur = w; } else cur = t; }); lines.push(cur);
      const L = lines.slice(0, 3), y0 = 66 + (138 - L.length * 46) / 2 + 23;
      L.forEach((l, i) => g.fillText(l, 200, y0 + i * 46));
      const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); sp.scale.set(1.9, 1.045, 1); sp.renderOrder = 10; return sp;
    }

    // ---- build the staircase for the active job (rebuilt whenever job / level / language / preferences change)
    const stairs = new THREE.Group(); scene.add(stairs);
    const SW = 1.75, SD = 1.8, SH = 0.7;
    let steps = [], key0 = "", t0 = 0, goalX = 0, goalH = 0, lvlN = 1;
    function dispose(g) { g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
    function build(now) {
      while (stairs.children.length) { const o = stairs.children[0]; stairs.remove(o); dispose(o); }
      steps = []; const L = lang(), j = jobs.find(x => x.id === st.active) || jobs[0], hue = jobs.indexOf(j) * 30, m = matches(j); lvlN = st.lvl;
      for (let k = 0; k < 4; k++) {
        const h = (k + 1) * SH, x = -2.625 + k * SW + SW / 2, reached = k + 1 <= st.lvl, goal = k + 1 === st.lvl;
        const state = goal ? "goal" : reached ? "reached" : "future";
        const col = new THREE.Color().setHSL(hue / 360, 0.55, 0.42), em = new THREE.Color().setHSL(hue / 360, 0.7, 0.18);
        const mat = !reached ? new THREE.MeshStandardMaterial({ color: 0x334155, transparent: true, opacity: 0.6, roughness: 0.5, metalness: 0.2 })
          : (goal && m) ? new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x7c4a03, metalness: 0.6, roughness: 0.25 })
          : new THREE.MeshStandardMaterial({ color: col, emissive: em, metalness: 0.5, roughness: 0.3 });
        const geo = new THREE.BoxGeometry(SW - 0.06, h, SD); geo.translate(0, h / 2, 0);
        const grp = new THREE.Group(), mesh = new THREE.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true; grp.add(mesh);
        grp.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })));
        if (reached) { const cap = new THREE.Mesh(new THREE.BoxGeometry(SW - 0.3, 0.04, SD - 0.3), new THREE.MeshBasicMaterial({ color: (goal && m) ? 0xfde68a : new THREE.Color().setHSL(hue / 360, 0.85, 0.65) })); cap.position.y = h + 0.02; grp.add(cap); }
        grp.position.x = x; grp.scale.y = 0.001; stairs.add(grp);
        const lab = mkLabel(k + 1, pick(j.l[k]), state, hue); lab.position.set(x, h + 1.0, 0); lab.material.opacity = 0; stairs.add(lab);
        steps.push({ grp, lab, x, h, labY: h + 1.0 });
        if (goal) { goalX = x; goalH = h; }
      }
      t0 = now;
      const t = T[L], lg = LEG[L];
      ov.innerHTML = `<div><div style="font-weight:800;font-size:18px;text-shadow:0 2px 8px #000">${j.i} ${pick(j.n)}</div>
        <div style="display:flex;gap:5px;margin-top:6px">${[1, 2, 3, 4].map(n => `<span style="width:26px;height:6px;border-radius:9px;background:${n <= st.lvl ? (n === st.lvl ? "#fbbf24" : "#34d399") : "#475569"}"></span>`).join("")}</div>
        <div style="font-size:11px;font-weight:700;margin-top:5px;color:#cbd5e1">${t.level} ${st.lvl} / 4 · ${m ? t.match : t.nomatch}</div></div>
        <div style="font-size:11px;font-weight:700;color:#cbd5e1;text-align:right;line-height:1.7"><span style="color:#34d399">●</span> ${lg[0]} &nbsp;<span style="color:#fbbf24">●</span> ${lg[1]} &nbsp;<span style="color:#64748b">●</span> ${lg[2]}</div>`;
    }

    // ---- camera orbit controls (drag to rotate / tilt, double-click to reset)
    const cam = { theta: 0.35, phi: 0.42, last: 0, drag: false, lx: 0, ly: 0 };
    c3.addEventListener("pointerdown", e => { cam.drag = true; cam.lx = e.clientX; cam.ly = e.clientY; c3.setPointerCapture(e.pointerId); });
    c3.addEventListener("pointermove", e => { if (!cam.drag) return; cam.theta -= (e.clientX - cam.lx) * 0.008; cam.phi = Math.max(0.12, Math.min(1.2, cam.phi + (e.clientY - cam.ly) * 0.005)); cam.lx = e.clientX; cam.ly = e.clientY; cam.last = performance.now(); });
    c3.addEventListener("pointerup", () => { cam.drag = false; }); c3.addEventListener("pointercancel", () => { cam.drag = false; });
    c3.addEventListener("dblclick", () => { cam.theta = 0.35; cam.phi = 0.42; });
    const ease = x => { x = Math.max(0, Math.min(1, x)); const c1 = 1.70158, c3_ = c1 + 1; return 1 + c3_ * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
    let prev = performance.now() / 1000;

    function loop() {
      requestAnimationFrame(loop);
      const nowMs = performance.now(), now = nowMs / 1000, dt = Math.min(0.05, now - prev); prev = now;
      const w = c3.clientWidth || wrap.clientWidth || 600, h = 480;
      if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio())) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
      const j = jobs.find(x => x.id === st.active) || jobs[0], k2 = [st.active, st.lvl, lang(), matches(j)].join();
      if (k2 !== key0) { key0 = k2; build(now); }
      if (!cam.drag && nowMs - cam.last > 3500) cam.theta += 0.12 * dt;          // slow auto-rotate when idle
      const R = Math.max(9, 4.9 / (Math.tan(THREE.MathUtils.degToRad(20)) * camera.aspect));
      camera.position.set(target.x + R * Math.sin(cam.theta) * Math.cos(cam.phi), target.y + R * Math.sin(cam.phi), target.z + R * Math.cos(cam.theta) * Math.cos(cam.phi));
      camera.lookAt(target);
      // rise-up animation of steps + fade-in of labels
      steps.forEach((s, k) => { const u = (now - t0 - k * 0.12) / 0.7; s.grp.scale.y = Math.max(0.001, ease(u)); s.lab.material.opacity = Math.max(0, Math.min(1, (now - t0 - k * 0.12 - 0.4) / 0.4)); s.lab.position.y = s.labY + (1 - Math.min(1, Math.max(0, (now - t0 - k * 0.12 - 0.4) / 0.4))) * -0.3; });
      // traveler orb: climbs from step 1 to your goal, pauses, repeats
      const segs = Math.max(0, lvlN - 1), total = segs * 1.0 + 1.6, u = (now - t0 - 0.9) % total;
      if (steps.length && now - t0 > 0.9) {
        let pos = steps[0], x, y;
        if (u >= segs) { x = steps[segs].x; y = steps[segs].h + 0.3 + Math.sin(now * 4) * 0.06; }
        else { const sg = Math.floor(u), f = u - sg, a = steps[sg], b = steps[sg + 1]; x = a.x + (b.x - a.x) * f; y = a.h + (b.h - a.h) * f + 0.3 + Math.sin(Math.PI * f) * 0.5; }
        orb.position.set(x, y, 0); orb.visible = true;
      } else orb.visible = false;
      // goal ring + trophy
      ring.position.set(goalX, goalH + 0.1, 0); ring.rotation.z += dt * 1.5; ring.scale.setScalar(1 + Math.sin(now * 3) * 0.06);
      const top = steps[3]; if (top) { trophy.position.set(top.x, top.h + 0.4 + Math.sin(now * 2) * 0.08, 0.5); trophy.rotation.y += dt * 1.8; trophy.visible = top.grp.scale.y > 0.9; }
      // dust
      const ar = pg.attributes.position; for (let i = 0; i < N; i++) { let yy = ar.getY(i) + pv[i] * dt; if (yy > 6) yy = 0; ar.setY(i, yy); } ar.needsUpdate = true;
      pe.intensity = 1.2 + Math.sin(now * 1.7) * 0.25; pa.intensity = 1.0 + Math.cos(now * 1.3) * 0.25;
      renderer.render(scene, camera);
    }
    loop();
  }
  function bootEngine() {
    if (window.THREE) { try { startThree(window.THREE); } catch (e) { console.error(e); startFallback(); } return; }
    var done = false, sc = document.createElement("script");
    sc.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    var to = setTimeout(function () { if (!done) { done = true; startFallback(); } }, 9000);
    sc.onload = function () { if (done) return; done = true; clearTimeout(to); try { startThree(window.THREE); } catch (e) { console.error(e); startFallback(); } };
    sc.onerror = function () { if (done) return; done = true; clearTimeout(to); startFallback(); };
    document.head.appendChild(sc);
  }

  // ---------- Hook into YOUR language switcher without editing it ----------
  const origSet = window.setLanguage;
  if (typeof origSet === "function") window.setLanguage = function (l) { origSet.apply(this, arguments); renderUI(); };

  renderUI();
  bootEngine();
})();

  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(install, 0); });
  else install();
})();