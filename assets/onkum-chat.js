/* ============================================================
   ONKKUM SPACE — Artist Desk chat widget (15 languages)
   · quick topics (greeting video ₩39,000 · corporate/collab ₩300,000 · IP · channels)
   · free question → Onkkum artist manual → Cloudflare worker answer
   · enquiry form → flowform.to/onkkumspace@gmail.com (email intake)
   ============================================================ */
(function () {
  'use strict';

  var WORKER = 'https://se-chatbot-ai.shortsevolve-ai.workers.dev/';
  var FLOWFORM = 'https://flowform.to/onkkumspace@gmail.com';
  var SITE_ID = 'onkkum';
  var MAIL = 'onkkumspace@gmail.com';
  var root = document.documentElement;
  var charKey = root.getAttribute('data-char') || 'luna';
  var CHAR_LABEL = charKey === 'kromi' ? 'Kromi (크로미)' : 'Luna (루나)';

  var S = {
    lang: 'ko',
    open: false,
    started: false,
    busy: false,
    log: [],
    els: {}
  };

  function pack() {
    var ALL = window.ONKUM_I18N_15 || {};
    var l = ALL[S.lang] || ALL.en || {};
    return l.chat || {};
  }
  function t(key) { var p = pack(); return p[key] != null ? p[key] : key; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function logTurn(role, text) {
    if (!text) return;
    S.log.push({ role: role, text: String(text).slice(0, 800) });
    if (S.log.length > 40) S.log.shift();
  }

  function transcript() {
    if (!S.log.length) return '-';
    return S.log.map(function (m) { return (m.role === 'user' ? 'Visitor' : 'Desk') + ': ' + m.text; }).join('\n');
  }

  /* ---------- build widget ---------- */
  function build() {
    var wrap = el('div', 'okc-root');
    wrap.id = 'okcRoot';

    var launch = el('button', 'okc-launch');
    launch.type = 'button';
    launch.setAttribute('aria-expanded', 'false');
    launch.setAttribute('aria-controls', 'okcPanel');
    launch.innerHTML = '<span class="okc-launch-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-8.4 8.4 9 9 0 0 1-3.2-.6L4 21l1.7-4.9a8.4 8.4 0 1 1 15.3-4.6z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/></svg></span><span class="okc-launch-t"></span>';
    launch.addEventListener('click', function () { open(); });

    var panel = el('section', 'okc-panel');
    panel.id = 'okcPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-labelledby', 'okcTitle');
    panel.setAttribute('tabindex', '-1');

    var head = el('header', 'okc-head');
    head.innerHTML = '<span class="okc-avatar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 5.6L20 10l-5.8 1.4L12 17l-2.2-5.6L4 10l5.8-1.4z"/><path d="M19 17l.7 1.8L21.5 19.5l-1.8.7L19 22l-.7-1.8L16.5 19.5l1.8-.7z"/></svg></span>';
    var headTxt = el('div', 'okc-head-txt');
    var headStrong = el('strong', '', '');
    headStrong.id = 'okcTitle';
    var headSub = el('span', '', '');
    headTxt.appendChild(headStrong);
    headTxt.appendChild(headSub);
    var closeBtn = el('button', 'okc-close', '\u2715');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', function () { close(); });
    head.appendChild(headTxt);
    head.appendChild(closeBtn);

    var body = el('div', 'okc-body');
    body.id = 'okcBody';
    body.setAttribute('aria-live', 'polite');

    var form = el('form', 'okc-form');
    form.id = 'okcForm';
    form.setAttribute('novalidate', '');
    var input = el('input');
    input.type = 'text';
    input.id = 'okcInput';
    input.autocomplete = 'off';
    input.maxLength = 500;
    var send = el('button', 'okc-send', '');
    send.type = 'submit';
    form.appendChild(input);
    form.appendChild(send);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var q = input.value.trim();
      if (!q || S.busy) return;
      input.value = '';
      addUser(q);
      askAI(q);
    });

    panel.appendChild(head);
    panel.appendChild(body);
    panel.appendChild(form);
    wrap.appendChild(launch);
    wrap.appendChild(panel);
    document.body.appendChild(wrap);

    S.els = {
      wrap: wrap, launch: launch, panel: panel, headStrong: headStrong, headSub: headSub,
      close: closeBtn, body: body, form: form, input: input, send: send
    };

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && S.open) close();
    });
    document.addEventListener('okc:lang', function (ev) {
      var l = ev.detail && ev.detail.lang;
      if (l) { S.lang = l; refreshStatic(); refreshInlineTexts(); }
    });
  }

  function refreshStatic() {
    var e = S.els;
    if (!e.panel) return;
    e.launch.querySelector('.okc-launch-t').textContent = t('launch');
    e.launch.setAttribute('aria-label', t('title'));
    e.headStrong.textContent = t('title');
    e.headSub.textContent = t('sub');
    e.close.setAttribute('aria-label', t('close'));
    e.input.setAttribute('placeholder', t('ph'));
    e.input.setAttribute('aria-label', t('ph'));
    e.send.textContent = t('send');
  }

  function refreshInlineTexts() {
    var nodes = document.querySelectorAll('[data-chat]');
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].getAttribute('data-chat');
      var v = t(k);
      if (nodes[i].hasAttribute('data-chat-ph')) nodes[i].setAttribute('placeholder', v);
      else if (nodes[i].hasAttribute('data-chat-aria')) nodes[i].setAttribute('aria-label', v);
      else nodes[i].textContent = v;
    }
    var chips = document.querySelectorAll('.okc-chip[data-chip]');
    for (var j = 0; j < chips.length; j++) {
      var ck = chips[j].getAttribute('data-chip');
      chips[j].textContent = t(ck);
    }
    if (!S.started) return;
    var firstGreet = document.querySelector('.okc-msg[data-greet="1"]');
    if (firstGreet && S.log.length === 0) firstGreet.textContent = t('greet');
  }

  /* ---------- messages ---------- */
  function scrollBottom() {
    var b = S.els.body;
    if (b) b.scrollTop = b.scrollHeight;
  }

  function addBot(text, opts) {
    var msg = el('div', 'okc-msg bot', text);
    if (opts && opts.greet) msg.setAttribute('data-greet', '1');
    S.els.body.appendChild(msg);
    logTurn('bot', text);
    scrollBottom();
    return msg;
  }
  function addUser(text) {
    var msg = el('div', 'okc-msg user', text);
    S.els.body.appendChild(msg);
    logTurn('user', text);
    scrollBottom();
  }

  function addChips(keys) {
    var box = el('div', 'okc-quick');
    keys.forEach(function (k) {
      var b = el('button', 'okc-chip' + (k === 'q5' ? ' okc-chip-primary' : (k === 'again' ? ' okc-chip-ghost' : '')), t(k));
      b.type = 'button';
      b.setAttribute('data-chip', k);
      b.addEventListener('click', function () { onChip(k, b); });
      box.appendChild(b);
    });
    S.els.body.appendChild(box);
    scrollBottom();
  }

  function removeChips() {
    var boxes = S.els.body.querySelectorAll('.okc-quick');
    for (var i = 0; i < boxes.length; i++) boxes[i].parentNode.removeChild(boxes[i]);
  }

  function onChip(k) {
    if (k === 'again') { resetChat(); return; }
    if (k === 'q5') { addUser(t('q5')); showLeadForm(); return; }
    if (k === 'q1' || k === 'q2' || k === 'q3' || k === 'q4') {
      removeChips();
      addUser(t(k));
      var ans = t('a' + k.slice(1));
      var typing = el('div', 'okc-typing');
      typing.innerHTML = '<i></i><i></i><i></i>';
      S.els.body.appendChild(typing);
      scrollBottom();
      setTimeout(function () {
        if (typing.parentNode) typing.parentNode.removeChild(typing);
        addBot(ans);
        addChips(['q5', 'again']);
      }, 260);
    }
  }

  function resetChat() {
    S.els.body.innerHTML = '';
    S.log = [];
    addBot(t('greet'), { greet: true });
    addChips(['q1', 'q2', 'q3', 'q4', 'q5']);
  }

  /* ---------- AI answer ---------- */
  function askAI(q) {
    if (S.busy) return;
    S.busy = true;
    removeChips();
    var typing = el('div', 'okc-typing');
    typing.innerHTML = '<i></i><i></i><i></i>';
    S.els.body.appendChild(typing);
    scrollBottom();

    var done = false;
    function finish(answer) {
      if (done) return;
      done = true;
      if (typing.parentNode) typing.parentNode.removeChild(typing);
      if (answer) addBot(answer); else addBot(t('fail'));
      addChips(['q5', 'again']);
      S.busy = false;
    }

    function attempt(n) {
      var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 15000) : null;
      var opts = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, lang: S.lang, manual: t('manual'), siteId: SITE_ID, step: 0 })
      };
      if (ctrl) opts.signal = ctrl.signal;
      fetch(WORKER, opts)
        .then(function (r) { return r.json().catch(function () { return null; }).then(function (d) { return { status: r.status, data: d }; }); })
        .then(function (res) {
          if (timer) clearTimeout(timer);
          var d = res.data;
          if (res.status === 200 && d && d.ok && typeof d.answer === 'string' && d.answer.replace(/\s+/g, '')) {
            finish(d.answer.trim());
          } else if (n < 1) {
            setTimeout(function () { attempt(n + 1); }, 900);
          } else {
            finish(null);
          }
        })
        .catch(function () {
          if (timer) clearTimeout(timer);
          if (n < 1) setTimeout(function () { attempt(n + 1); }, 900);
          else finish(null);
        });
    }
    attempt(0);
  }

  /* ---------- enquiry form (FlowForm email intake) ---------- */
  function mailtoLink(name, email, topicLabel, msg) {
    var subj = '[Onkkum Artist Desk] ' + topicLabel + (name ? ' — ' + name : '');
    var body = 'Name: ' + (name || '') + '\nEmail: ' + (email || '') + '\nTopic: ' + topicLabel + '\nCharacter: ' + CHAR_LABEL + '\n\n' + (msg || '');
    return 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
  }

  function showLeadForm() {
    removeChips();
    var existing = document.getElementById('okcLead');
    if (existing) existing.parentNode.removeChild(existing);

    var p = pack();
    var form = el('form', 'okc-lead');
    form.id = 'okcLead';
    form.setAttribute('novalidate', '');

    var h = el('h4', '', t('formtitle'));
    h.setAttribute('data-chat', 'formtitle');
    var desc = el('p', '', t('formdesc'));
    desc.setAttribute('data-chat', 'formdesc');
    form.appendChild(h);
    form.appendChild(desc);

    function field(labelKey, inputEl) {
      var lab = el('label');
      var span = el('span', '', t(labelKey));
      span.setAttribute('data-chat', labelKey);
      lab.appendChild(span);
      lab.appendChild(inputEl);
      return lab;
    }

    var nameIn = el('input'); nameIn.type = 'text'; nameIn.id = 'okcName'; nameIn.autocomplete = 'name'; nameIn.maxLength = 80;
    nameIn.placeholder = t('nameph'); nameIn.setAttribute('data-chat-ph', 'nameph');
    var emailIn = el('input'); emailIn.type = 'email'; emailIn.id = 'okcEmail'; emailIn.autocomplete = 'email'; emailIn.maxLength = 120;
    emailIn.placeholder = t('emailph'); emailIn.setAttribute('data-chat-ph', 'emailph');
    var topicSel = el('select'); topicSel.id = 'okcTopic';
    [['q1', 'q1'], ['q2', 'q2'], ['q3', 'q3'], ['q4', 'q4'], ['other', 'topic.other']].forEach(function (pair) {
      var o = el('option', '', t(pair[1]));
      o.value = pair[0];
      o.setAttribute('data-chat', pair[1]);
      topicSel.appendChild(o);
    });
    var msgIn = el('textarea'); msgIn.id = 'okcMsg'; msgIn.maxLength = 1200;
    msgIn.placeholder = t('msgph'); msgIn.setAttribute('data-chat-ph', 'msgph');
    var lastUser = '';
    for (var i = S.log.length - 1; i >= 0; i--) { if (S.log[i].role === 'user') { lastUser = S.log[i].text; break; } }
    if (lastUser && lastUser !== t('q5')) msgIn.value = lastUser;

    form.appendChild(field('name', nameIn));
    form.appendChild(field('email', emailIn));
    form.appendChild(field('topic', topicSel));
    form.appendChild(field('msg', msgIn));

    var consentLab = el('label', 'okc-consent');
    var consent = el('input'); consent.type = 'checkbox'; consent.id = 'okcConsent';
    var cspan = el('span', '', t('consent'));
    cspan.setAttribute('data-chat', 'consent');
    consentLab.appendChild(consent);
    consentLab.appendChild(cspan);
    form.appendChild(consentLab);

    var actions = el('div', 'okc-lead-actions');
    var submit = el('button', 'okc-submit', t('submit'));
    submit.type = 'submit';
    submit.setAttribute('data-chat', 'submit');
    var mail = el('a', '', t('mail'));
    mail.href = mailtoLink('', '', t('q1'), '');
    mail.setAttribute('data-chat', 'mail');
    actions.appendChild(submit);
    actions.appendChild(mail);
    form.appendChild(actions);

    var status = el('p', 'okc-status');
    status.setAttribute('role', 'status');
    form.appendChild(status);

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (submit.disabled) return;
      var name = nameIn.value.trim();
      var email = emailIn.value.trim();
      var msg = msgIn.value.trim();
      var topicKey = topicSel.value;
      var topicLabel = t(topicKey === 'other' ? 'topic.other' : topicKey);
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !msg || !consent.checked) {
        status.className = 'okc-status err';
        status.textContent = t('need');
        return;
      }
      submit.disabled = true;
      submit.textContent = t('sending');
      status.className = 'okc-status';
      status.textContent = '';

      var payload = {
        _subject: '[온꿈 아티스트 데스크] ' + topicLabel + ' — ' + name,
        _gotcha: '',
        '사이트': location.href,
        '캐릭터': CHAR_LABEL,
        '언어': S.lang,
        '이름': name,
        '이메일': email,
        '문의 유형': topicLabel,
        '문의 내용': msg,
        '대화 요약': transcript().slice(0, 1500),
        '개인정보 동의': '동의',
        name: name,
        email: email,
        message: msg,
        language: S.lang
      };
      mail.href = mailtoLink(name, email, topicLabel, msg);

      fetch(FLOWFORM, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (o) { return { ok: r.ok && String(o.success) !== 'false', data: o }; }); })
        .then(function (res) {
          if (res.ok) {
            if (form.parentNode) form.parentNode.removeChild(form);
            addBot(t('ok'));
            addChips(['again']);
            S.els.input.focus();
          } else {
            submit.disabled = false;
            submit.textContent = t('submit');
            status.className = 'okc-status err';
            status.textContent = t('err');
          }
        })
        .catch(function () {
          submit.disabled = false;
          submit.textContent = t('submit');
          status.className = 'okc-status err';
          status.textContent = t('err');
        });
    });

    S.els.body.appendChild(form);
    scrollBottom();
    try { nameIn.focus(); } catch (e) {}
  }

  /* ---------- open / close ---------- */
  function open(topic) {
    if (!S.els.panel) return;
    S.open = true;
    S.els.panel.classList.add('open');
    S.els.launch.setAttribute('aria-expanded', 'true');
    if (!S.started) {
      S.started = true;
      resetChat();
    }
    scrollBottom();
    setTimeout(function () {
      try { S.els.panel.focus({ preventScroll: true }); } catch (e) {}
    }, 60);
    if (topic && topic >= 1 && topic <= 5) {
      setTimeout(function () { onChip('q' + topic); }, 180);
    } else {
      setTimeout(function () { try { S.els.input.focus({ preventScroll: true }); } catch (e) {} }, 260);
    }
  }
  function close() {
    if (!S.els.panel) return;
    S.open = false;
    S.els.panel.classList.remove('open');
    S.els.launch.setAttribute('aria-expanded', 'false');
    try { S.els.launch.focus({ preventScroll: true }); } catch (e) {}
  }

  function init() {
    S.lang = document.documentElement.getAttribute('data-lang') || 'ko';
    build();
    refreshStatic();
  }

  window.OkkumChat = { open: open, close: close };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
