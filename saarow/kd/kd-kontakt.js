/* Ferch Studio | Konzeptseiten (Golf Club Bad Saarow und weitere) | Präsentation buchen oder anfragen
   Wurzel: <div data-kdc> in einem nativen Webflow-Formular. Das Script baut die Schritte selbst auf.
   Weg "Anfrage": native Webflow-Formular-Übermittlung (Felder mit name). Weg "Termin": Cal.com API v2 (wie im Ferch-Funnel).
   Cal.com: nutzt die Terminart "konzept-praesentation", sobald es sie gibt, sonst "erstgespraech". */
(function () {
  var CAL = { user: 'ferch-studio', slugs: ['konzept-praesentation', 'erstgespraech'], tz: 'Europe/Berlin' };
  /* Firmen-Texte: Standard ist der Golf Club. Andere Seiten setzen window.KDC im Seiten-Code */
  var C = Object.assign({ company: 'Golf Club Bad Saarow', site: 'https://golf-club-bad-saarow.webflow.io', onsite: 'Vor Ort im Club', onsiteSmall: 'Wir kommen zu Ihnen nach Bad Saarow', onsiteWhen: 'Den Termin bei Ihnen im Club stimmen wir persönlich mit Ihnen ab.', role: 'Funktion im Club', rolePh: 'z. B. Clubmanagement, Vorstand', note: 'Konzept', what: 'das Konzept', whatGen: 'des Konzepts' }, window.KDC || {});
  var ONSITE = C.onsite;
  var ART = {
    'Video-Call': { ico: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>', small: 'Online, Sie brauchen nur einen Browser' },
    'Telefonat': { ico: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', small: 'Ein erstes Gespräch am Telefon' },
  };
  ART[ONSITE] = { ico: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', small: C.onsiteSmall, wide: true };
  var ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  function btn(attr, txt) { return '<button class="fx_bs" type="button" ' + attr + '><span class="fx_bs_i is-l" aria-hidden="true">' + ARR + '</span><span class="fx_bs_t">' + txt + '</span><span class="fx_bs_i is-r" aria-hidden="true">' + ARR + '</span></button>'; }
  function opt(val, o) { return '<button type="button" class="fx_opt' + (o.wide ? ' is-wide' : '') + '" role="radio" aria-checked="false" data-val="' + val + '"><span class="fx_ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + o.ico + '</svg></span><span><b>' + val + '</b><small>' + o.small + '</small></span></button>'; }
  function field(id, label, opt, input, extra) { return '<div class="fx_field' + (extra || '') + '"><label for="' + id + '">' + label + (opt ? ' <span>(optional)</span>' : '') + '</label>' + input + '<span class="fx_err"></span></div>'; }

  var TPL =
    '<input type="hidden" name="Präsentation" data-name="Präsentation" data-kdc-in="Art">' +
    '<input type="hidden" name="Weg" data-name="Weg" value="Anfrage">' +
    '<div class="fx_top"><button class="fx_back" type="button" data-kdc-back><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>Zurück</button><div class="fx_bars" aria-hidden="true" data-kdc-bars></div><span class="fx_count" data-kdc-count aria-live="polite"></span></div>' +
    '<div class="fx_step is-on" data-key="Art"><h3 class="fx_q">Wie möchten Sie ' + C.what + ' sehen?</h3><p class="fx_hint">Einfach antippen, es geht automatisch weiter.</p>' +
      '<div class="fx_opts is-3" role="radiogroup" aria-label="Wie möchten Sie ' + C.what + ' sehen?">' + Object.keys(ART).map(function (k) { return opt(k, ART[k]); }).join('') + '</div></div>' +
    '<div class="fx_step" data-key="Weg"><h3 class="fx_q">Wie möchten Sie den Termin finden?</h3>' +
      '<div class="fx_opts is-list" role="radiogroup" aria-label="Wie möchten Sie den Termin finden?">' +
        '<button type="button" class="fx_opt" role="radio" aria-checked="false" data-val="Termin"><span><b>Termin direkt buchen</b><small>Freie Zeiten im Kalender, sofort bestätigt</small></span><i class="fx_radio"></i></button>' +
        '<button type="button" class="fx_opt" role="radio" aria-checked="false" data-val="Anfrage"><span><b>Anfrage senden</b><small>Sie nennen Ihre Wunschzeit, wir melden uns</small></span><i class="fx_radio"></i></button>' +
      '</div></div>' +
    '<div class="fx_step" data-key="Termin"><h3 class="fx_q">Wählen Sie einen Termin.</h3><p class="fx_hint" data-kdc-calhint></p>' +
      '<div class="fx_cal" data-kdc-cal><div><div class="fx_cal_head"><b data-kdc-mlabel>Termine werden geladen …</b><span class="fx_cal_nav"><button type="button" data-kdc-prev aria-label="Vorheriger Monat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button><button type="button" data-kdc-next aria-label="Nächster Monat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg></button></span></div>' +
      '<div class="fx_cal_wd" aria-hidden="true"><span>Mo</span><span>Di</span><span>Mi</span><span>Do</span><span>Fr</span><span>Sa</span><span>So</span></div><div class="fx_cal_days" data-kdc-days></div></div>' +
      '<div class="fx_cal_t"><p class="fx_cal_tl" data-kdc-tlabel>Wählen Sie einen Tag aus.</p><div class="fx_cal_slots" data-kdc-slots></div></div></div>' +
      '<p class="fx_cal_msg" data-kdc-calmsg hidden></p>' +
      '<button type="button" class="fx_link" data-kdc-toreq><span data-underline-link="alt">Kein passender Termin? Senden Sie uns lieber eine Anfrage.</span></button></div>' +
    '<div class="fx_step" data-key="Details"><h3 class="fx_q" data-kdc-dq>Fast geschafft.</h3><p class="fx_hint" data-kdc-when></p><div class="fx_form">' +
      field('kdc-n', 'Name', false, '<input id="kdc-n" type="text" name="Name" data-name="Name" autocomplete="name" placeholder="Vor- und Nachname" data-kdc-n>') +
      field('kdc-f', C.role, true, '<input id="kdc-f" type="text" name="Funktion" data-name="Funktion" autocomplete="organization-title" placeholder="' + C.rolePh + '" data-kdc-f>') +
      field('kdc-m', 'E-Mail', false, '<input id="kdc-m" type="email" name="E-Mail" data-name="E-Mail" autocomplete="email" placeholder="name@beispiel.de" data-kdc-m>') +
      field('kdc-t', 'Telefon <span data-kdc-topt>(optional)</span>', false, '<input id="kdc-t" type="tel" name="Telefon" data-name="Telefon" autocomplete="tel" placeholder="Für Rückfragen" data-kdc-t>') +
      field('kdc-w', 'Wunschzeitraum', true, '<input id="kdc-w" type="text" name="Wunschzeitraum" data-name="Wunschzeitraum" placeholder="z. B. nächste Woche, vormittags" data-kdc-w>', ' is-full" data-kdc-only="Anfrage') +
      field('kdc-x', 'Nachricht', true, '<textarea id="kdc-x" rows="2" name="Nachricht" data-name="Nachricht" placeholder="Fragen oder Wünsche zur Präsentation" data-kdc-x></textarea>', ' is-full') +
      '<label class="fx_check is-full" data-kdc-dsw><input type="checkbox" name="Datenschutz" data-name="Datenschutz" value="einverstanden" data-kdc-ds><span class="fx_box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span>Ich bin einverstanden, dass Ferch Studio meine Angaben zur Bearbeitung meiner Anfrage nutzt. <a data-underline-link="alt" href="/datenschutz" target="_blank">Datenschutz</a></span></label>' +
      '<div class="fx_foot is-full">' + btn('data-kdc-go', '<span data-kdc-gotxt>Anfrage senden</span>') + '<span class="fx_err" data-kdc-goerr role="alert"></span></div>' +
      '<button type="button" class="fx_link is-full" data-kdc-toreq2 hidden><span data-underline-link="alt">Oder senden Sie uns einfach eine Anfrage, wir melden uns.</span></button>' +
      '<input type="submit" value="Anfrage senden" data-wait="Wird gesendet …" data-kdc-submit tabindex="-1" aria-hidden="true" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none">' +
    '</div></div>' +
    '<div class="fx_done" role="status" aria-live="polite"><div class="fx_done_ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h3 class="fx_q">Termin steht.</h3><p class="fx_hint" data-kdc-donetxt></p></div>';

  function init() {
    var root = document.querySelector('[data-kdc]'); if (!root || root._kdc) return; root._kdc = 1;
    var form = root.closest('form'); if (!form) return;
    root.innerHTML = TPL;
    var $ = function (s) { return root.querySelector(s); };
    var steps = [].slice.call(root.querySelectorAll('.fx_step')), back = $('[data-kdc-back]'), count = $('[data-kdc-count]'), barsEl = $('[data-kdc-bars]');
    var answers = {}, mode = 'Anfrage', hist = [], cur = 'Art', booked = false, pick = null, ev = null, evP = null, slotData = null, slotP = null, viewY, viewM;
    var MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
    function dl(o) { (window.dataLayer = window.dataLayer || []).push(o); }
    function path() { if (answers.Art === ONSITE || answers.Art === 'Noch offen') return ['Art', 'Details']; return mode === 'Termin' ? ['Art', 'Weg', 'Termin', 'Details'] : ['Art', 'Weg', 'Details']; }
    function sync() { $('[data-kdc-in="Art"]').value = answers.Art || ''; form.querySelector('input[name="Weg"]').value = mode; }
    function show(key, focus) {
      cur = key; steps.forEach(function (s) { s.classList.toggle('is-on', s.getAttribute('data-key') === key); });
      var p = path(), n = p.indexOf(key) + 1;
      barsEl.innerHTML = p.map(function (_, i) { return '<i' + (i < n ? ' class="is-done"' : '') + '></i>'; }).join('');
      barsEl.style.gridTemplateColumns = 'repeat(' + p.length + ',1fr)';
      count.textContent = 'Schritt ' + n + ' von ' + p.length;
      back.classList.toggle('is-on', hist.length > 0);
      if (key === 'Termin') calShow();
      if (key === 'Details') details(focus);
      else if (focus !== false) { var sel = root.querySelector('.fx_step.is-on [aria-checked="true"]') || root.querySelector('.fx_step.is-on .fx_opt'); if (sel) setTimeout(function () { sel.focus({ preventScroll: true }); }, 50); }
      sync(); fit(); keep();
    }
    /* Handy: nach jedem Schritt den Kartenanfang im Blick behalten */
    function keep() { if (innerWidth >= 768 || !root._seen) { root._seen = 1; return; } var r = root.getBoundingClientRect(); if (r.top < 70 || r.top > innerHeight * .55) window.scrollTo({ top: scrollY + r.top - 90, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    /* Schritt vertikal mittig im freien Platz der Karte (wie im Ferch-Funnel, ab 480 px) */
    var card = root.closest('.cta-home-card_content');
    function fit() {
      if (!card || innerWidth < 480) { root.classList.remove('is-centered'); root.style.minHeight = ''; return; }
      root.style.minHeight = '';
      var cs = getComputedStyle(card), top = root.getBoundingClientRect().top - card.getBoundingClientRect().top + card.scrollTop - parseFloat(cs.paddingTop);
      var h = Math.max(0, Math.floor(card.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - top - (parseFloat(getComputedStyle(root).marginBottom) || 0)));
      root.style.minHeight = h + 'px'; root.classList.add('is-centered');
      var over = card.scrollHeight - card.clientHeight; if (over > 0) root.style.minHeight = Math.max(0, h - over) + 'px';
    }
    addEventListener('resize', fit);
    function go(key) { hist.push(cur); show(key); }
    back.addEventListener('click', function () { if (!hist.length) return; show(hist.pop()); });

    /* Auswahl-Schritte */
    steps.forEach(function (step) {
      var opts = [].slice.call(step.querySelectorAll('.fx_opt'));
      opts.forEach(function (o, k) {
        o.addEventListener('click', function () {
          opts.forEach(function (x) { x.setAttribute('aria-checked', x === o ? 'true' : 'false'); });
          var key = step.getAttribute('data-key'), v = o.getAttribute('data-val');
          if (key === 'Art') { answers.Art = v; if (v === ONSITE) mode = 'Anfrage'; else eventLoad(); }
          if (key === 'Weg') { mode = v; if (v === 'Termin') slotsLoad(); }
          sync();
          setTimeout(function () { var p = path(); go(p[p.indexOf(key) + 1]); }, 260);
        });
        o.addEventListener('keydown', function (e) {
          var n = null; if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = opts[(k + 1) % opts.length];
          if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = opts[(k - 1 + opts.length) % opts.length];
          if (n) { e.preventDefault(); n.focus(); }
        });
      });
    });

    /* Cal.com: Terminart (konzept-praesentation, sonst erstgespraech) und freie Zeiten */
    function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function eventLoad() {
      if (evP) return evP;
      var tryIt = function (i) {
        if (i >= CAL.slugs.length) return Promise.resolve(null);
        return fetch('https://api.cal.com/v2/event-types?username=' + encodeURIComponent(CAL.user) + '&eventSlug=' + CAL.slugs[i], { headers: { 'cal-api-version': '2024-06-14' } })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (j) { var d = j && j.data; if (Array.isArray(d)) d = d[0]; return d && d.slug ? d : tryIt(i + 1); })
          .catch(function () { return tryIt(i + 1); });
      };
      evP = tryIt(0).then(function (d) { ev = d ? { slug: d.slug, len: d.lengthInMinutes || d.length || 15, fields: d.bookingFields || [] } : null; return ev; });
      return evP;
    }
    function slotsLoad() {
      if (slotP) return slotP;
      slotP = eventLoad().then(function (e) {
        if (!e) throw 0;
        var now = new Date(), end = new Date(now.getTime() + 62 * 864e5);
        return fetch('https://api.cal.com/v2/slots?username=' + encodeURIComponent(CAL.user) + '&eventTypeSlug=' + e.slug + '&start=' + ymd(now) + '&end=' + ymd(end) + '&timeZone=' + encodeURIComponent(CAL.tz), { headers: { 'cal-api-version': '2024-09-04' } });
      }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { slotData = (j && j.data) || {}; }).catch(function () { slotData = null; slotP = null; throw 0; });
      return slotP;
    }
    var daysEl = $('[data-kdc-days]'), slotsEl = $('[data-kdc-slots]'), mLabel = $('[data-kdc-mlabel]'), tLabel = $('[data-kdc-tlabel]'), calMsg = $('[data-kdc-calmsg]');
    function kind() { return answers.Art === 'Telefonat' ? 'Telefonat' : 'Video-Call'; }
    function calShow() {
      var hint = $('[data-kdc-calhint]');
      hint.textContent = kind() + ' mit Leo und Oliver, kostenlos und unverbindlich.';
      if (slotData) return;
      daysEl.innerHTML = ''; slotsEl.innerHTML = ''; mLabel.textContent = 'Termine werden geladen …'; tLabel.textContent = 'Wählen Sie einen Tag aus.'; calMsg.hidden = true;
      slotsLoad().then(function () {
        if (ev) hint.textContent = kind() + ' mit Leo und Oliver, ' + ev.len + ' Minuten, kostenlos und unverbindlich.';
        var keys = Object.keys(slotData).filter(function (d) { return slotData[d] && slotData[d].length; }).sort();
        var first = keys[0] ? new Date(keys[0] + 'T12:00:00') : new Date();
        viewY = first.getFullYear(); viewM = first.getMonth(); renderMonth();
        if (!keys.length) { calMsg.hidden = false; calMsg.textContent = 'Gerade sind keine Termine frei. Senden Sie uns einfach eine Anfrage, wir melden uns.'; }
      }).catch(function () {
        mLabel.textContent = 'Kalender nicht erreichbar'; calMsg.hidden = false;
        calMsg.textContent = 'Der Kalender lädt gerade nicht. Senden Sie uns einfach eine Anfrage, wir melden uns.';
      });
    }
    function avail(d) { return slotData && slotData[d] && slotData[d].length ? slotData[d] : null; }
    function renderMonth() {
      mLabel.textContent = MONTHS[viewM] + ' ' + viewY; daysEl.innerHTML = '';
      var off = (new Date(viewY, viewM, 1).getDay() + 6) % 7, n = new Date(viewY, viewM + 1, 0).getDate();
      for (var x = 0; x < off; x++) daysEl.appendChild(document.createElement('span'));
      for (var d = 1; d <= n; d++) {
        var key = ymd(new Date(viewY, viewM, d)), a = avail(key), el;
        if (a) { el = document.createElement('button'); el.type = 'button'; el.setAttribute('aria-pressed', 'false'); el.setAttribute('aria-label', d + '. ' + MONTHS[viewM] + ', ' + a.length + ' freie Zeiten'); el.dataset.d = key; el.addEventListener('click', function () { pickDay(this.dataset.d, this); }); }
        else el = document.createElement('span');
        el.className = 'fx_day'; el.textContent = d; daysEl.appendChild(el);
      }
      var now = new Date(); $('[data-kdc-prev]').disabled = (viewY < now.getFullYear() || (viewY === now.getFullYear() && viewM <= now.getMonth()));
      var keys = Object.keys(slotData || {}).sort(), last = keys.length ? new Date(keys[keys.length - 1] + 'T12:00:00') : now;
      $('[data-kdc-next]').disabled = (viewY > last.getFullYear() || (viewY === last.getFullYear() && viewM >= last.getMonth()));
      var firstBtn = daysEl.querySelector('button'); if (firstBtn) pickDay(firstBtn.dataset.d, firstBtn); else { slotsEl.innerHTML = ''; tLabel.textContent = 'Keine freien Termine in diesem Monat.'; }
    }
    $('[data-kdc-prev]').addEventListener('click', function () { viewM--; if (viewM < 0) { viewM = 11; viewY--; } renderMonth(); });
    $('[data-kdc-next]').addEventListener('click', function () { viewM++; if (viewM > 11) { viewM = 0; viewY++; } renderMonth(); });
    function fmtTime(iso) { return new Date(iso).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: CAL.tz }); }
    function fmtDay(iso) { return new Date(iso).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: CAL.tz }); }
    function pickDay(key, b) {
      [].forEach.call(daysEl.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var a = avail(key) || []; slotsEl.innerHTML = '';
      tLabel.textContent = new Date(key + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
      a.forEach(function (s) { var iso = s.start || s.time || s, sb = document.createElement('button'); sb.type = 'button'; sb.className = 'fx_slot'; sb.textContent = fmtTime(iso) + ' Uhr';
        sb.addEventListener('click', function () { pick = iso; go('Details'); }); slotsEl.appendChild(sb); });
    }

    /* Kontaktdaten: gleicher Schritt für Buchung und Anfrage */
    var goBtn = $('[data-kdc-go]'), goErr = $('[data-kdc-goerr]');
    function details(focus) {
      var req = mode !== 'Termin' || answers.Art === ONSITE || answers.Art === 'Noch offen';
      [].forEach.call(root.querySelectorAll('[data-kdc-only]'), function (el) { el.hidden = el.getAttribute('data-kdc-only') !== (req ? 'Anfrage' : 'Termin'); });
      $('[data-kdc-dq]').textContent = req ? 'Wohin dürfen wir Ihnen schreiben?' : 'Fast geschafft.';
      var when = $('[data-kdc-when]');
      if (!req && pick) when.textContent = fmtDay(pick) + ' um ' + fmtTime(pick) + ' Uhr, ' + (ev ? ev.len + ' Minuten ' : '') + kind() + '.';
      else if (answers.Art === ONSITE) when.textContent = C.onsiteWhen;
      else when.textContent = 'Wir melden uns persönlich bei Ihnen.';
      $('[data-kdc-topt]').hidden = answers.Art === 'Telefonat';
      $('[data-kdc-gotxt]').textContent = req ? 'Anfrage senden' : 'Termin buchen';
      $('[data-kdc-toreq2]').hidden = true; goErr.textContent = '';
      if (focus !== false) setTimeout(function () { $('[data-kdc-n]').focus({ preventScroll: true }); }, 350);
    }
    function ferr(sel, msg) { var f = $(sel).closest('.fx_field'); f.classList.toggle('is-err', !!msg); f.querySelector('.fx_err').textContent = msg || ''; return !msg; }
    [].forEach.call(root.querySelectorAll('[data-kdc-n],[data-kdc-m],[data-kdc-t]'), function (inp) { inp.addEventListener('input', function () { ferr('#' + inp.id, ''); }); });
    root.querySelectorAll('.fx_form input:not([type=checkbox]):not([type=submit])').forEach(function (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } }); });
    $('[data-kdc-ds]').addEventListener('change', function () { $('[data-kdc-dsw]').classList.remove('is-err'); });
    function vals() { return { n: $('[data-kdc-n]').value.trim(), m: $('[data-kdc-m]').value.trim(), f: $('[data-kdc-f]').value.trim(), t: $('[data-kdc-t]').value.trim(), w: $('[data-kdc-w]').value.trim(), x: $('[data-kdc-x]').value.trim(), ds: $('[data-kdc-ds]').checked }; }
    function check(v) {
      var ok = ferr('#kdc-n', v.n ? '' : 'Bitte geben Sie Ihren Namen an.');
      ok = ferr('#kdc-m', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.m) ? '' : 'Bitte prüfen Sie die E-Mail-Adresse.') && ok;
      ok = ferr('#kdc-t', answers.Art === 'Telefonat' && v.t.replace(/\D/g, '').length < 6 ? 'Für das Telefonat brauchen wir Ihre Nummer.' : '') && ok;
      $('[data-kdc-dsw]').classList.toggle('is-err', !v.ds); return v.ds && ok;
    }
    function submit() {
      if (goBtn.disabled) return;
      var v = vals(); if (!check(v)) { var e = root.querySelector('.fx_field.is-err input'); if (e) e.focus(); return; }
      var req = mode !== 'Termin' || answers.Art === ONSITE || answers.Art === 'Noch offen';
      if (req) { sync(); dl({ event: 'kdc_request', kdc_art: answers.Art || '' }); $('[data-kdc-submit]').click(); return; }
      book(v);
    }
    goBtn.addEventListener('click', submit);
    function book(v) {
      if (!pick || !ev) return;
      goBtn.disabled = true; $('[data-kdc-gotxt]').textContent = 'Wird gebucht …'; goErr.textContent = '';
      var tz = 'Europe/Berlin'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch (e) {}
      var notes = [C.note + ' ' + C.company, 'Präsentation: ' + kind(), v.f ? 'Funktion: ' + v.f : '', v.t ? 'Telefon: ' + v.t : '', v.x ? 'Nachricht: ' + v.x : ''].filter(Boolean).join(' | ');
      var resp = { notes: notes };
      ev.fields.forEach(function (f) {
        if (!f || f.hidden || !f.slug) return;
        if (f.slug === 'attendeePhoneNumber' && v.t) { resp[f.slug] = v.t; return; }
        if (f.isDefault || ['name', 'email', 'notes', 'guests', 'rescheduleReason', 'location', 'title', 'attendeePhoneNumber', 'smsReminderNumber'].indexOf(f.slug) > -1 || !f.required) return;
        var t = ((f.label || '') + ' ' + f.slug).toLowerCase();
        if (/firma|company|unternehmen|marke|brand/.test(t)) resp[f.slug] = C.company;
        else if ((f.type === 'select' || f.type === 'radio') && f.options && f.options.length) resp[f.slug] = f.options[0].value || f.options[0].label || f.options[0];
        else if ((f.type === 'multiselect' || f.type === 'checkbox') && f.options && f.options.length) resp[f.slug] = [f.options[0].value || f.options[0].label || f.options[0]];
        else if (f.type === 'boolean') resp[f.slug] = true;
        else if (f.type === 'number') resp[f.slug] = 0;
        else if (f.type === 'url') resp[f.slug] = C.site;
        else resp[f.slug] = 'Siehe Notizen';
      });
      fetch('https://api.cal.com/v2/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json', 'cal-api-version': '2024-08-13' },
        body: JSON.stringify({ start: new Date(pick).toISOString(), eventTypeSlug: ev.slug, username: CAL.user, attendee: { name: v.n, email: v.m, timeZone: tz, language: 'de' }, bookingFieldsResponses: resp, metadata: { quelle: 'Konzeptseite ' + C.company } }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }, function () { return { ok: false, j: null }; }); })
        .then(function (res) {
          if (!(res.ok && res.j && res.j.status === 'success')) throw res;
          booked = true; dl({ event: 'kdc_booking', kdc_art: kind() });
          $('[data-kdc-donetxt]').textContent = answers.Art === 'Telefonat'
            ? 'Vielen Dank. Wir rufen Sie am ' + fmtDay(pick) + ' um ' + fmtTime(pick) + ' Uhr an. Die Bestätigung ist unterwegs in Ihr Postfach. Leo & Oliver'
            : 'Vielen Dank. Wir sehen uns am ' + fmtDay(pick) + ' um ' + fmtTime(pick) + ' Uhr. Die Einladung mit dem Video-Link ist unterwegs in Ihr Postfach. Leo & Oliver';
          root.classList.add('is-booked'); requestAnimationFrame(function () { requestAnimationFrame(keep); });
        }).catch(function (res) {
          if (window.console) console.warn('[KD Kontakt] Buchung fehlgeschlagen', res);
          goBtn.disabled = false; $('[data-kdc-gotxt]').textContent = 'Termin buchen';
          goErr.textContent = 'Das hat nicht geklappt. Vielleicht ist der Termin gerade vergeben. Bitte wählen Sie einen anderen.';
          $('[data-kdc-toreq2]').hidden = false; slotData = null; slotP = null;
        });
    }
    function toRequest() { mode = 'Anfrage'; sync(); var w = root.querySelector('[data-key="Weg"] .fx_opt[data-val="Anfrage"]'); if (w) { [].forEach.call(w.parentNode.children, function (x) { x.setAttribute('aria-checked', x === w ? 'true' : 'false'); }); } go('Details'); }
    $('[data-kdc-toreq]').addEventListener('click', toRequest);
    $('[data-kdc-toreq2]').addEventListener('click', toRequest);
    /* Enter in Auswahlschritten schickt nicht ab, nur der Anfrage-Weg übermittelt das Webflow-Formular */
    form.addEventListener('submit', function (e) { if (cur !== 'Details' || booked || (mode === 'Termin' && answers.Art !== ONSITE && answers.Art !== 'Noch offen')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    /* "Lieber schreiben?" links: direkt zur Anfrage */
    [].forEach.call(document.querySelectorAll('[data-kdc-write]'), function (a) { a.addEventListener('click', function (e) {
      e.preventDefault(); if (!answers.Art) { answers.Art = 'Noch offen'; } mode = 'Anfrage'; hist = cur === 'Details' ? hist : hist.concat([cur]); show('Details');
      var s = root.closest('section') || root; var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      s.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' }); }); });
    show('Art', false);
  }
  /* Anker: Die allgemeine Ferch-Kontaktsektion (id "Kontakt") ist auf dieser Seite ausgeblendet. Die neue Sektion übernimmt
     die ID sofort beim Ausführen (vor DOMContentLoaded), damit die #Kontakt-Links und der schwebende Button sie finden */
  var sec = document.querySelector('[data-kdc-section]');
  if (sec && !document.getElementById('Kontakt')) sec.id = 'Kontakt';
  /* Schwebender Ferch-Button (fx-fab): hier "Präsentation vereinbaren" statt "Kostenloser 15-Min-Call" */
  function fab() { var a = document.querySelector('.fx-fab'); if (!a) return false; var b = a.querySelector('.fx-fab_text b'); if (b) b.textContent = 'Präsentation vereinbaren';
    a.setAttribute('aria-label', 'Präsentation ' + C.whatGen + ' vereinbaren, direkt mit Leo und Oliver'); if (sec) a.setAttribute('href', '#Kontakt'); return true; }
  if (sec && !fab() && window.MutationObserver) { var mo = new MutationObserver(function () { if (fab()) mo.disconnect(); }); mo.observe(document.body, { childList: true }); setTimeout(function () { mo.disconnect(); }, 20000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
