/*
  Fanfare QR-Kassa v1.1.1
  Lokale EPC SCT QR-codegenerator. Geen backend, tracking, cookies,
  bankcallback of betaalbevestiging.
*/
(function () {
  'use strict';

  var config = window.KASSA_CONFIG;
  var amount = document.getElementById('amount');
  var memo = document.getElementById('memo');
  var amountError = document.getElementById('amount-error');
  var memoError = document.getElementById('memo-error');
  var qrEmpty = document.getElementById('qr-empty');
  var qrReady = document.getElementById('qr-ready');
  var qrWrap = document.getElementById('qr-svg-wrap');
  var readyAmount = document.getElementById('qr-amount');
  var readyMemo = document.getElementById('qr-memo');
  var network = document.getElementById('network-state');
  var countdown = document.getElementById('countdown');
  var adminPanel = document.getElementById('admin-content');
  var adminMemo = document.getElementById('admin-default-memo');
  var adminSeconds = document.getElementById('admin-reset-seconds');
  var adminError = document.getElementById('admin-error');
  var resetTimer = null;
  var resetDeadline = 0;
  var countdownTimer = null;
  var settings = null;

  function formatIban(s) { return s.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim(); }

  function validIban(iban) {
    var s = iban.replace(/\s/g, '').toUpperCase();
    if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(s)) return false;
    var moved = s.slice(4) + s.slice(0, 4);
    var remainder = 0;
    for (var i = 0; i < moved.length; i++) {
      var code = moved.charCodeAt(i);
      var number = code >= 65 && code <= 90 ? String(code - 55) : moved.charAt(i);
      for (var j = 0; j < number.length; j++) remainder = (remainder * 10 + Number(number.charAt(j))) % 97;
    }
    return remainder === 1;
  }

  function formatCurrency(cents) {
    return new Intl.NumberFormat('nl-BE', {style: 'currency', currency: 'EUR'}).format(cents / 100);
  }

  function parseAmount(input) {
    var s = input.trim().replace(/\s/g, '').replace(/^€/, '');
    if (!s) return {empty: true};
    if (!/^\d{1,6}(?:[,.]\d{1,2})?$/.test(s)) return {error: 'Gebruik een geldig bedrag, bijvoorbeeld 7,50.'};
    var parts = s.replace(',', '.').split('.');
    var cents = Number(parts[0]) * 100 + Number((parts[1] || '').padEnd(2, '0'));
    if (!Number.isSafeInteger(cents) || cents < 1 || cents > Math.round(config.maximumAmount * 100)) {
      return {error: 'Geef een bedrag van minstens € 0,01 en maximaal € 999.999,99 in.'};
    }
    return {cents: cents};
  }

  function makeEpcPayload(cents, remittance) {
    var sum = (cents / 100).toFixed(2);
    var lines = ['BCD', '002', '1', 'SCT', '', config.beneficiary,
      config.iban.replace(/\s/g, ''), 'EUR' + sum, '', '', remittance];
    while (lines.length && lines[lines.length - 1] === '') lines.pop();
    return lines.join('\n');
  }

  function utf8Binary(str) {
    var bytes = new TextEncoder().encode(str);
    var data = '';
    for (var i = 0; i < bytes.length; i++) data += String.fromCharCode(bytes[i]);
    return data;
  }

  function makeSvgQr(text) {
    var binary = utf8Binary(text);
    var qr = new window.BAR_QR.QRCode(0, window.BAR_QR.Level.M);
    qr.addData(binary);
    qr.make();
    if (qr.typeNumber > 13) throw new Error('EPC QR-versie is te groot');
    var size = qr.getModuleCount();
    var quiet = 4;
    var total = size + quiet * 2;
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + total + ' ' + total);
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'EPC QR-code voor ' + config.beneficiary);
    svg.setAttribute('shape-rendering', 'crispEdges');
    var bg = document.createElementNS(ns, 'rect');
    bg.setAttribute('width', String(total));
    bg.setAttribute('height', String(total));
    bg.setAttribute('fill', '#fff');
    svg.appendChild(bg);
    var path = document.createElementNS(ns, 'path');
    path.setAttribute('fill', '#101c34');
    var d = [];
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size;) {
        if (!qr.isDark(y, x)) { x++; continue; }
        var start = x;
        while (x < size && qr.isDark(y, x)) x++;
        d.push('M' + (start + quiet) + ' ' + (y + quiet) + 'h' + (x - start) + 'v1h-' + (x - start) + 'z');
      }
    }
    path.setAttribute('d', d.join(''));
    svg.appendChild(path);
    return svg;
  }

  function safeLocalStorageGet() {
    try { return localStorage.getItem(config.settingsStorageKey); } catch (e) { return null; }
  }

  function safeLocalStorageSet(value) {
    try { localStorage.setItem(config.settingsStorageKey, value); return true; } catch (e) { return false; }
  }

  function normalizeMemo(value) {
    var text = String(value == null ? '' : value).replace(/[\r\n]+/g, ' ').trim();
    if (!text) text = config.defaultMemo;
    return text.slice(0, 140);
  }

  function localDateStamp(date) {
    var d = date || new Date();
    var year = String(d.getFullYear());
    var month = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return year + month + day;
  }

  function defaultPaymentMemo() {
    return normalizeMemo(settings.defaultMemo) + ' ' + localDateStamp();
  }

  function loadSettings() {
    var result = {
      defaultMemo: config.defaultMemo,
      autoResetSeconds: config.defaultAutoResetSeconds
    };
    var raw = safeLocalStorageGet();
    if (!raw) return result;
    try {
      var saved = JSON.parse(raw);
      if (typeof saved.defaultMemo === 'string' && saved.defaultMemo.trim()) result.defaultMemo = normalizeMemo(saved.defaultMemo);
      var seconds = Number(saved.autoResetSeconds);
      if (Number.isInteger(seconds) && seconds >= 0 && seconds <= 600) result.autoResetSeconds = seconds;
    } catch (e) {}
    return result;
  }

  function stopAutoReset() {
    if (resetTimer) clearTimeout(resetTimer);
    if (countdownTimer) clearInterval(countdownTimer);
    resetTimer = null;
    countdownTimer = null;
    resetDeadline = 0;
    countdown.textContent = '';
  }

  function updateCountdown() {
    if (!resetDeadline) { countdown.textContent = ''; return; }
    var left = Math.max(0, Math.ceil((resetDeadline - Date.now()) / 1000));
    countdown.textContent = 'Automatisch nieuw in ' + left + ' s';
  }

  function startAutoReset() {
    stopAutoReset();
    var seconds = Number(settings.autoResetSeconds) || 0;
    if (seconds <= 0 || qrReady.hidden) return;
    resetDeadline = Date.now() + seconds * 1000;
    updateCountdown();
    countdownTimer = setInterval(updateCountdown, 250);
    resetTimer = setTimeout(function () { resetPayment(true); }, seconds * 1000);
  }

  function clearQr() {
    stopAutoReset();
    qrEmpty.hidden = false;
    qrReady.hidden = true;
    while (qrWrap.firstChild) qrWrap.removeChild(qrWrap.firstChild);
  }

  function updateQr() {
    var sum = parseAmount(amount.value);
    var note = memo.value.trim();
    var noteBytes = new TextEncoder().encode(note).length;
    document.getElementById('memo-count').textContent = memo.value.length + ' / 140';
    amountError.hidden = !sum.error;
    amountError.textContent = sum.error || '';
    memoError.hidden = !(noteBytes > 140 || /[\r\n]/.test(note));
    memoError.textContent = noteBytes > 140 ? 'De mededeling is te lang in UTF-8 (maximum 140 bytes).' : 'Geen regeleinden toegelaten.';
    if (sum.empty || sum.error || noteBytes > 140 || /[\r\n]/.test(note)) { clearQr(); return; }
    try {
      var payload = makeEpcPayload(sum.cents, note);
      if (new TextEncoder().encode(payload).length > 331) throw new Error('Te veel QR-gegevens');
      while (qrWrap.firstChild) qrWrap.removeChild(qrWrap.firstChild);
      qrWrap.appendChild(makeSvgQr(payload));
      readyAmount.textContent = formatCurrency(sum.cents);
      readyMemo.textContent = note || 'Geen mededeling';
      qrEmpty.hidden = true;
      qrReady.hidden = false;
      startAutoReset();
    } catch (error) {
      console.error(error);
      clearQr();
      amountError.textContent = 'QR-code kon niet worden gemaakt. Verkort de mededeling.';
      amountError.hidden = false;
    }
  }

  function showQrAfterManualEntry() {
    updateQr();
    if (qrReady.hidden) {
      amount.focus();
      return false;
    }
    amount.blur();
    /* Geef de mobiele browser een ogenblik om het scherm na het sluiten
       van het softwaretoetsenbord opnieuw te berekenen. */
    setTimeout(function () {
      document.getElementById('qr-panel').scrollIntoView({behavior: 'smooth', block: 'start'});
    }, 80);
    return true;
  }

  function resetPayment(auto) {
    stopAutoReset();
    amount.value = '';
    memo.value = defaultPaymentMemo();
    updateQr();
    if (!auto) amount.focus();
    window.scrollTo({top: 0, behavior: auto ? 'auto' : 'smooth'});
  }

  function showNetwork() {
    network.textContent = navigator.onLine ? '● App werkt ook offline na installatie' : '● Offline modus actief';
  }

  function openAdmin() {
    stopAutoReset();
    adminMemo.value = settings.defaultMemo;
    adminSeconds.value = settings.autoResetSeconds;
    adminError.hidden = true;
    adminPanel.hidden = false;
    document.getElementById('admin-toggle').setAttribute('aria-expanded', 'true');
    adminPanel.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  function closeAdmin(restartTimer) {
    adminPanel.hidden = true;
    document.getElementById('admin-toggle').setAttribute('aria-expanded', 'false');
    if (restartTimer && !qrReady.hidden) startAutoReset();
  }

  function saveAdmin() {
    var newMemo = normalizeMemo(adminMemo.value);
    var newSeconds = Number(adminSeconds.value);
    var datedMemo = newMemo + ' ' + localDateStamp();
    var memoBytes = new TextEncoder().encode(datedMemo).length;
    if (memoBytes > 140) {
      adminError.textContent = 'De standaardmededeling is te lang. De datum JJJJMMDD wordt automatisch toegevoegd.';
      adminError.hidden = false;
      return;
    }
    if (!Number.isInteger(newSeconds) || newSeconds < 0 || newSeconds > 600) {
      adminError.textContent = 'Gebruik 0 tot 600 seconden.';
      adminError.hidden = false;
      return;
    }
    var updated = {defaultMemo: newMemo, autoResetSeconds: newSeconds};
    if (!safeLocalStorageSet(JSON.stringify(updated))) {
      adminError.textContent = 'Instellingen konden niet op deze telefoon worden opgeslagen.';
      adminError.hidden = false;
      return;
    }
    settings = updated;
    memo.value = defaultPaymentMemo();
    updateQr();
    closeAdmin(true);
  }

  function initializePwa() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    navigator.serviceWorker.register('./sw.js').then(function (registration) {
      var wasControlled = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (wasControlled) {
          document.getElementById('update-banner').hidden = false;
          location.reload();
        }
        wasControlled = true;
      });
      if (navigator.onLine) registration.update().catch(function () {});
    }).catch(function (error) { console.warn('Offline installatie kon niet starten', error); });
  }

  function init() {
    if (!config || !window.BAR_QR || !validIban(config.iban)) {
      document.querySelector('main').innerHTML = '<section class="card fatal">Opstartfout: bankgegevens of QR-bibliotheek ontbreken. Gebruik deze versie niet.</section>';
      return;
    }
    settings = loadSettings();
    document.querySelectorAll('[data-version]').forEach(function (el) { el.textContent = config.appVersion; });
    document.getElementById('beneficiary').textContent = config.beneficiary;
    document.getElementById('iban').textContent = formatIban(config.iban);
    memo.value = defaultPaymentMemo();
    document.getElementById('memo-count').textContent = memo.value.length + ' / 140';

    amount.addEventListener('input', updateQr);
    memo.addEventListener('input', updateQr);
    amount.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        showQrAfterManualEntry();
      }
    });
    document.getElementById('amount-go').addEventListener('click', function () {
      showQrAfterManualEntry();
    });
    memo.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') {
        ev.preventDefault(); memo.blur();
        if (!qrReady.hidden) document.getElementById('qr-panel').scrollIntoView({behavior: 'smooth', block: 'start'});
      }
    });
    document.querySelectorAll('.preset').forEach(function (button) {
      button.addEventListener('click', function () {
        amount.value = button.dataset.amount;
        updateQr();
        document.getElementById('qr-panel').scrollIntoView({behavior: 'smooth', block: 'start'});
      });
    });
    document.querySelectorAll('.reset-action').forEach(function (button) {
      button.addEventListener('click', function () { resetPayment(false); });
    });
    document.getElementById('help-toggle').addEventListener('click', function () {
      var section = document.getElementById('help-content');
      section.hidden = !section.hidden;
      this.setAttribute('aria-expanded', String(!section.hidden));
    });
    document.getElementById('admin-toggle').addEventListener('click', function () {
      if (adminPanel.hidden) openAdmin(); else closeAdmin(true);
    });
    document.getElementById('admin-close').addEventListener('click', function () { closeAdmin(true); });
    document.getElementById('admin-save').addEventListener('click', saveAdmin);
    window.addEventListener('online', showNetwork);
    window.addEventListener('offline', showNetwork);
    showNetwork();
    clearQr();
    initializePwa();
  }

  init();
  window.FANFARE_QR_TEST = {
    parseAmount: parseAmount,
    makeEpcPayload: makeEpcPayload,
    validIban: validIban,
    loadSettings: loadSettings,
    localDateStamp: localDateStamp,
    defaultPaymentMemo: defaultPaymentMemo,
    showQrAfterManualEntry: showQrAfterManualEntry
  };
})();
