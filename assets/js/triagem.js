/* =========================================================
   Ana Souza — triagem.js
   Formulário em 4 etapas → mensagem pronta no WhatsApp
   ========================================================= */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var form = $('#triagemForm');
  if (!form) return;

  var WA = form.dataset.whatsapp || '5561999451011';
  var KEY = 'as:triagem:v1';
  var STEPS = 4;

  var state = {
    nome: '',
    idade: '',
    modal: '',
    objetivo: '',
    motivos: [],
    intensidade: 5,
    tempo: '',
    turno: '',
    relato: '',
    consent: false
  };

  var step = 0;
  var panels = $$('.pn', form);
  var pb = $('#pb');
  var prog = $('.prog');
  var err = $('#err');
  var btnBack = $('#bk');
  var btnNext = $('#nx');
  var btnSend = $('#send');
  var btnCopy = $('#copy');
  var preview = $('#pv');
  var draftNote = $('#draftNote');

  /* ---------- Chips ---------- */
  $$('.chips[data-k]', form).forEach(function (group) {
    var key = group.dataset.k;
    var multi = group.dataset.multi === 'true';

    $$('.chip', group).forEach(function (chip) {
      chip.setAttribute('role', 'button');
      chip.addEventListener('click', function () {
        var label = chip.dataset.value || chip.textContent.trim();

        if (multi) {
          var on = chip.getAttribute('aria-pressed') !== 'true';
          chip.setAttribute('aria-pressed', on ? 'true' : 'false');
          var i = state[key].indexOf(label);
          if (on && i < 0) state[key].push(label);
          if (!on && i > -1) state[key].splice(i, 1);
        } else {
          var wasOn = chip.getAttribute('aria-pressed') === 'true';
          $$('.chip', group).forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
          if (!wasOn) chip.setAttribute('aria-pressed', 'true');
          state[key] = wasOn ? '' : label;
        }
        clearErr();
        render();
        save();
      });
    });
  });

  /* ---------- Campos ---------- */
  var nome = $('#nome', form);
  var idade = $('#idade', form);
  var relato = $('#txt', form);
  var consent = $('#consent', form);

  if (nome) nome.addEventListener('input', function () { state.nome = nome.value; clearErr(); render(); save(); });
  if (idade) idade.addEventListener('input', function () { state.idade = idade.value; render(); save(); });
  if (relato) relato.addEventListener('input', function () { state.relato = relato.value; render(); save(); });
  if (consent) consent.addEventListener('change', function () { state.consent = consent.checked; clearErr(); render(); save(); });

  /* ---------- Intensidade ---------- */
  var range = $('#int', form);
  var iv = $('#iv');
  if (range) {
    range.addEventListener('input', function () {
      state.intensidade = Number(range.value);
      if (iv) iv.textContent = range.value;
      render();
      save();
    });
  }

  /* ---------- Mensagem ---------- */
  function buildMessage() {
    var s = state;
    var linhas = [];
    linhas.push('Olá, Dra. Ana! Meu nome é ' + (s.nome.trim() || '___') + '. Gostaria de iniciar um atendimento.');
    linhas.push('');
    if (s.objetivo) linhas.push('*Objetivo:* ' + s.objetivo);
    linhas.push('*O que me trouxe:* ' + (s.motivos.length ? s.motivos.join(', ') : 'não informado'));
    linhas.push('*Intensidade do incômodo:* ' + s.intensidade + '/10');
    linhas.push('*Há quanto tempo:* ' + (s.tempo || 'não informado'));
    linhas.push('*Atendimento:* ' + (s.modal || 'não informado'));
    linhas.push('*Melhor período:* ' + (s.turno || 'não informado'));
    if (s.idade) linhas.push('*Idade:* ' + s.idade);
    if (s.relato.trim()) {
      linhas.push('');
      linhas.push('*Minha situação:*');
      linhas.push(s.relato.trim());
    }
    linhas.push('');
    linhas.push('Mensagem montada pela triagem do site.');
    return linhas.join('\n');
  }

  function render() {
    var msg = buildMessage();
    if (preview) preview.textContent = msg;
    if (btnSend) btnSend.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    if (btnCopy) btnCopy.disabled = !state.nome.trim();
  }

  /* ---------- Navegação ---------- */
  function show(n) {
    step = Math.max(0, Math.min(STEPS - 1, n));
    panels.forEach(function (p, i) { p.classList.toggle('a', i === step); });

    if (pb) pb.style.width = ((step + 1) / STEPS) * 100 + '%';
    if (prog) prog.setAttribute('aria-valuenow', String((step + 1) * 25));
    var stepNow = $('#stepNow');
    if (stepNow) stepNow.textContent = String(step + 1);

    if (btnBack) btnBack.style.visibility = step ? 'visible' : 'hidden';
    if (btnNext) btnNext.style.display = step === STEPS - 1 ? 'none' : 'inline-flex';
    if (btnSend) btnSend.style.display = step === STEPS - 1 ? 'inline-flex' : 'none';
    if (btnCopy) btnCopy.style.display = step === STEPS - 1 ? 'inline-flex' : 'none';

    clearErr();
    render();

    var active = panels[step];
    if (active) {
      var focavel = active.querySelector('input:not([type=hidden]):not([type=checkbox]), select, textarea');
      if (focavel && step > 0) setTimeout(function () { focavel.focus({ preventScroll: true }); }, 320);
    }

    var top = form.getBoundingClientRect().top + window.scrollY - 110;
    if (window.scrollY > top + 40) window.scrollTo({ top: top, behavior: 'smooth' });
  }

  function setErr(msg) {
    if (err) err.textContent = msg;
    if (err && msg) err.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function clearErr() { if (err) err.textContent = ''; }

  function validate() {
    if (step === 0) {
      if (state.nome.trim().length < 2) { setErr('Por favor, informe seu nome (pelo menos 2 letras).'); return false; }
      if (!state.modal) { setErr('Escolha o formato de atendimento que prefere.'); return false; }
    }
    if (step === 1) {
      if (!state.objetivo) { setErr('Conte o que você busca: terapia, avaliação neuropsicológica ou ainda não sabe.'); return false; }
      if (!state.motivos.length) { setErr('Escolha pelo menos um tema que te trouxe aqui.'); return false; }
    }
    if (step === 2) {
      if (!state.tempo) { setErr('Há quanto tempo isso está presente? Escolha uma opção.'); return false; }
    }
    if (step === 3) {
      if (!state.consent) { setErr('Para enviar, é necessário autorizar o contato e o uso dos dados desta triagem.'); return false; }
    }
    return true;
  }

  if (btnNext) {
    btnNext.addEventListener('click', function () {
      if (!validate()) return;
      show(step + 1);
    });
  }

  if (btnBack) {
    btnBack.addEventListener('click', function () { show(step - 1); });
  }

  if (btnSend) {
    btnSend.addEventListener('click', function (e) {
      if (!validate()) { e.preventDefault(); return; }
      render();
      save();
      // pequeno atraso para o href já estar atualizado em navegadores antigos
      var href = btnSend.href;
      e.preventDefault();
      window.open(href, '_blank', 'noopener');
    });
  }

  /* ---------- Copiar ---------- */
  if (btnCopy) {
    btnCopy.addEventListener('click', function () {
      var msg = buildMessage();
      function done() {
        var old = btnCopy.textContent;
        btnCopy.textContent = 'Mensagem copiada ✓';
        setTimeout(function () { btnCopy.textContent = old; }, 2200);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(done).catch(fallback);
      } else {
        fallback();
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = msg;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { setErr('Não foi possível copiar. Selecione a prévia e copie manualmente.'); }
        document.body.removeChild(ta);
      }
    });
  }

  /* ---------- Enter avança ---------- */
  if (nome) {
    nome.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); if (validate()) show(step + 1); }
    });
  }

  /* ---------- Persistência ---------- */
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function restore() {
    var raw = null;
    try { raw = sessionStorage.getItem(KEY); } catch (e) {}
    if (!raw) return false;
    try {
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return false;
      Object.keys(state).forEach(function (k) {
        if (data[k] !== undefined) state[k] = data[k];
      });
      return true;
    } catch (e) { return false; }
  }

  function syncUI() {
    if (nome) nome.value = state.nome;
    if (idade) idade.value = state.idade;
    if (relato) relato.value = state.relato;
    if (consent) consent.checked = !!state.consent;
    if (range) range.value = state.intensidade;
    if (iv) iv.textContent = state.intensidade;

    $$('.chips[data-k]', form).forEach(function (group) {
      var key = group.dataset.k;
      var multi = group.dataset.multi === 'true';
      $$('.chip', group).forEach(function (chip) {
        var label = chip.dataset.value || chip.textContent.trim();
        var on = multi ? state[key].indexOf(label) > -1 : state[key] === label;
        chip.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
  }

  /* ---------- Init ---------- */
  var restored = restore();
  syncUI();
  show(0);
  render();

  if (restored && draftNote) {
    draftNote.hidden = false;
    draftNote.textContent = 'Retomamos as respostas que você já tinha preenchido.';
  }
})();
