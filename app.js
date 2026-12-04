// BarraKite — versão pública (site estático)
// Praia da Barra do Ceará, Fortaleza – CE
// Vento ao vivo: Open-Meteo. Maré: tabela de dezembro/2026 embutida.
// Rankings e trilha de downwind ficam neste aparelho (localStorage / sessão).

(function () {
  'use strict';

  var WHATSAPP_NUMBER = '5585992542919';
  var LAT = -3.69;
  var LON = -38.60;

  // ---------- Abas ----------
  var tabs = document.querySelectorAll('.tab');
  var panels = document.querySelectorAll('.panel');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach(function (p) { p.classList.remove('active'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      var panel = document.getElementById('tab-' + tab.dataset.tab);
      if (panel) panel.classList.add('active');
    });
  });

  // ---------- Utilidades ----------
  function kmhToKnots(kmh) { return kmh / 1.852; }

  function windDirText(deg) {
    if (deg == null || isNaN(deg)) return '--';
    var dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
    return dirs[Math.round(deg / 45) % 8] + ' (' + Math.round(deg) + '°)';
  }

  function kiteSuggestion(knots) {
    if (knots == null || isNaN(knots)) return '—';
    if (knots < 10) return 'Sugestão: kite 14–17 m (vento fraco).';
    if (knots < 14) return 'Sugestão: kite 12 m.';
    if (knots < 18) return 'Sugestão: kite 10 m.';
    if (knots < 22) return 'Sugestão: kite 9 m.';
    if (knots < 26) return 'Sugestão: kite 7 m.';
    return 'Sugestão: kite 5–6 m (vento forte — cuidado).';
  }

  function openWhatsApp(message) {
    var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
    window.open(url, '_blank', 'noopener');
    return url;
  }

  // ---------- Condições: vento ao vivo (Open-Meteo) ----------
  function loadConditions() {
    var detail = document.getElementById('wind-detail');
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + LAT +
      '&longitude=' + LON +
      '&current=wind_speed_10m,wind_direction_10m,wind_gusts_10m,temperature_2m' +
      '&hourly=wind_speed_10m&timezone=America%2FFortaleza&forecast_days=2';
    fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var cur = data.current || {};
        var knots = kmhToKnots(cur.wind_speed_10m);
        var gust = kmhToKnots(cur.wind_gusts_10m);
        document.getElementById('wind-knots').textContent =
          isNaN(knots) ? '--' : knots.toFixed(1).replace('.', ',');
        document.getElementById('wind-gust').textContent =
          isNaN(gust) ? '--' : gust.toFixed(1).replace('.', ',') + ' nós';
        document.getElementById('wind-dir').textContent = windDirText(cur.wind_direction_10m);
        document.getElementById('air-temp').textContent =
          cur.temperature_2m != null ? Math.round(cur.temperature_2m) + ' °C' : '--';
        document.getElementById('kite-rec').textContent = kiteSuggestion(knots);
        if (detail) {
          var timeLabel = '';
          if (cur.time) {
            timeLabel = 'Medição das ' + String(cur.time).slice(11, 16) +
              ' (horário de Fortaleza) · ';
          }
          detail.textContent = timeLabel +
            'Vento ao vivo na Praia da Barra do Ceará, atualizado a cada 5 minutos. ' +
            'Sem internet, o vento ao vivo não atualiza — a maré abaixo continua disponível.';
        }
        renderHourly(data.hourly);
      })
      .catch(function () {
        if (detail) {
          detail.textContent = 'Não foi possível carregar o vento ao vivo (verifique a internet). ' +
            'A tábua de maré abaixo continua disponível.';
        }
        document.getElementById('kite-rec').textContent = 'Kite sugerido: confira o vento ao vivo quando houver internet.';
      });

    // Ondas (API marítima — opcional; se falhar, fica como "--")
    fetch('https://marine-api.open-meteo.com/v1/marine?latitude=' + LAT +
      '&longitude=' + LON + '&current=wave_height&timezone=America%2FFortaleza')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var h = data.current && data.current.wave_height;
        document.getElementById('wave-height').textContent =
          h != null ? String(h).replace('.', ',') + ' m' : '--';
      })
      .catch(function () { /* mantém "--" */ });
  }

  function renderHourly(hourly) {
    var chart = document.getElementById('hourly-chart');
    var best = document.getElementById('best-window');
    if (!chart || !hourly || !hourly.time) return;
    var now = new Date();
    var items = [];
    for (var i = 0; i < hourly.time.length; i++) {
      var t = new Date(hourly.time[i]);
      if (t < now) continue;
      items.push({ hour: t.getHours(), knots: kmhToKnots(hourly.wind_speed_10m[i]) });
      if (items.length >= 12) break;
    }
    if (!items.length) { best.textContent = 'Sem previsão hora a hora no momento.'; return; }
    var max = Math.max.apply(null, items.map(function (x) { return x.knots; })) || 1;
    chart.innerHTML = '';
    items.forEach(function (x) {
      var col = document.createElement('div');
      col.className = 'bar-col';
      var val = document.createElement('span');
      val.className = 'bar-val';
      val.textContent = x.knots.toFixed(1).replace('.', ',');
      var bar = document.createElement('div');
      bar.className = 'bar';
      bar.style.height = Math.max(8, Math.round((x.knots / max) * 80)) + 'px';
      var hour = document.createElement('span');
      hour.className = 'bar-hour';
      hour.textContent = x.hour + 'h';
      col.appendChild(val);
      col.appendChild(bar);
      col.appendChild(hour);
      chart.appendChild(col);
    });
    var bestItem = items.reduce(function (a, b) { return b.knots > a.knots ? b : a; }, items[0]);
    best.textContent = 'Melhor janela nas próximas horas: por volta das ' + bestItem.hour +
      'h, com cerca de ' + bestItem.knots.toFixed(1).replace('.', ',') + ' nós.';
  }

  // ---------- Maré: próxima maré ----------
  function nextTide() {
    // Tabela embutida (dezembro/2026, Fortaleza — Porto de Mucuripe).
    var tides = [
      { d: 4, h: 1, m: 5, label: 'Preia-mar de 2,3 m (04/12, 1:05)' },
      { d: 4, h: 7, m: 15, label: 'Baixa-mar de 0,7 m (04/12, 7:15)' },
      { d: 4, h: 13, m: 28, label: 'Preia-mar de 2,4 m (04/12, 13:28)' },
      { d: 4, h: 19, m: 43, label: 'Baixa-mar de 0,7 m (04/12, 19:43)' },
      { d: 5, h: 2, m: 1, label: 'Preia-mar de 2,3 m (05/12, 2:01)' },
      { d: 5, h: 8, m: 3, label: 'Baixa-mar de 0,7 m (05/12, 8:03)' },
      { d: 5, h: 14, m: 15, label: 'Preia-mar de 2,5 m (05/12, 14:15)' },
      { d: 5, h: 20, m: 31, label: 'Baixa-mar de 0,6 m (05/12, 20:31)' },
      { d: 6, h: 2, m: 50, label: 'Preia-mar de 2,4 m (06/12, 2:50)' },
      { d: 6, h: 8, m: 46, label: 'Baixa-mar de 0,6 m (06/12, 8:46)' },
      { d: 6, h: 15, m: 1, label: 'Preia-mar de 2,5 m (06/12, 15:01)' },
      { d: 6, h: 21, m: 15, label: 'Baixa-mar de 0,5 m (06/12, 21:15)' },
      { d: 7, h: 3, m: 30, label: 'Preia-mar de 2,4 m (07/12, 3:30)' },
      { d: 7, h: 9, m: 24, label: 'Baixa-mar de 0,6 m (07/12, 9:24)' },
      { d: 7, h: 15, m: 41, label: 'Preia-mar de 2,6 m (07/12, 15:41)' },
      { d: 7, h: 21, m: 56, label: 'Baixa-mar de 0,4 m (07/12, 21:56)' }
    ];
    var now = new Date();
    var el = document.getElementById('next-tide');
    if (!el) return;
    for (var i = 0; i < tides.length; i++) {
      var t = new Date(2026, 11, tides[i].d, tides[i].h, tides[i].m);
      if (t > now) { el.textContent = 'Próxima maré: ' + tides[i].label + '.'; return; }
    }
    el.textContent = 'Próxima maré: consulte a tabela acima — esta versão cobre 04 a 07/12/2026.';
  }

  // ---------- Downwind GPS ----------
  var groupCode = null;
  var watchId = null;
  var lastPos = null;
  var totalKm = 0;

  function makeCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var code = '';
    for (var i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  function haversineKm(a, b) {
    var R = 6371;
    var dLat = (b.lat - a.lat) * Math.PI / 180;
    var dLon = (b.lon - a.lon) * Math.PI / 180;
    var la1 = a.lat * Math.PI / 180;
    var la2 = b.lat * Math.PI / 180;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  document.getElementById('btn-create-group').addEventListener('click', function () {
    var name = document.getElementById('group-name').value.trim();
    if (!name) {
      document.getElementById('group-status').textContent = 'Dê um nome ao grupo antes de criar.';
      return;
    }
    groupCode = makeCode();
    document.getElementById('group-status').textContent =
      'Grupo "' + name + '" criado! Código: ' + groupCode +
      ' — compartilhe o código com os amigos para entrarem no mesmo downwind.';
  });

  document.getElementById('btn-join-group').addEventListener('click', function () {
    var code = document.getElementById('group-code-input').value.trim().toUpperCase();
    if (code.length !== 4) {
      document.getElementById('group-status').textContent = 'Digite o código de 4 caracteres do grupo.';
      return;
    }
    groupCode = code;
    document.getElementById('group-status').textContent =
      'Você entrou no grupo ' + groupCode + '. Inicie o rastreamento para acompanhar sua trilha.';
  });

  document.getElementById('btn-start-track').addEventListener('click', function () {
    if (!navigator.geolocation) {
      document.getElementById('track-status').textContent = 'Este navegador não suporta GPS.';
      return;
    }
    document.getElementById('btn-start-track').disabled = true;
    document.getElementById('btn-stop-track').disabled = false;
    document.getElementById('track-status').textContent = 'Rastreando… sua posição atualiza aqui.';
    watchId = navigator.geolocation.watchPosition(
      function (pos) {
        var p = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        document.getElementById('current-pos').textContent =
          p.lat.toFixed(5) + ', ' + p.lon.toFixed(5);
        if (lastPos) totalKm += haversineKm(lastPos, p);
        lastPos = p;
        document.getElementById('track-km').textContent = totalKm.toFixed(2).replace('.', ',');
        var log = document.getElementById('track-log');
        var li = document.createElement('li');
        li.textContent = new Date().toLocaleTimeString('pt-BR') + ' — ' +
          p.lat.toFixed(5) + ', ' + p.lon.toFixed(5) + ' — ' +
          totalKm.toFixed(2).replace('.', ',') + ' km';
        log.prepend(li);
      },
      function (err) {
        document.getElementById('track-status').textContent =
          'Não foi possível obter o GPS (' + err.message + '). Verifique a permissão de localização.';
        document.getElementById('btn-start-track').disabled = false;
        document.getElementById('btn-stop-track').disabled = true;
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
  });

  document.getElementById('btn-stop-track').addEventListener('click', function () {
    if (watchId != null) navigator.geolocation.clearWatch(watchId);
    watchId = null;
    document.getElementById('btn-start-track').disabled = false;
    document.getElementById('btn-stop-track').disabled = true;
    document.getElementById('track-status').textContent =
      'Trilha parada. Você percorreu ' + totalKm.toFixed(2).replace('.', ',') +
      ' km — registre a distância na aba Rankings.';
  });

  // ---------- Rankings (localStorage) ----------
  var STORE_KEY = 'barrakite-records-v1';

  function loadRecords() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); }
    catch (e) { return []; }
  }

  function saveRecords(records) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(records)); } catch (e) { /* sem armazenamento */ }
  }

  function renderRankings() {
    var records = loadRecords();
    var jumpList = document.getElementById('rank-jump');
    var distList = document.getElementById('rank-distance');
    var recentList = document.getElementById('recent-records');
    jumpList.innerHTML = '';
    distList.innerHTML = '';
    recentList.innerHTML = '';

    var byJump = records.slice().sort(function (a, b) { return (b.jump || 0) - (a.jump || 0); });
    var byDist = records.slice().sort(function (a, b) { return (b.distance || 0) - (a.distance || 0); });

    function fill(list, arr, fmt) {
      if (!arr.length) {
        var li = document.createElement('li');
        li.textContent = 'Nenhum registro ainda.';
        list.appendChild(li);
        return;
      }
      arr.slice(0, 5).forEach(function (r, i) {
        var li2 = document.createElement('li');
        li2.textContent = (i + 1) + 'º — ' + r.name + ' — ' + fmt(r);
        list.appendChild(li2);
      });
    }

    fill(jumpList, byJump.filter(function (r) { return r.jump > 0; }), function (r) {
      return String(r.jump).replace('.', ',') + ' m';
    });
    fill(distList, byDist.filter(function (r) { return r.distance > 0; }), function (r) {
      return String(r.distance).replace('.', ',') + ' km';
    });

    if (!records.length) {
      var li = document.createElement('li');
      li.textContent = 'Nenhum registro ainda.';
      recentList.appendChild(li);
    } else {
      records.slice(-5).reverse().forEach(function (r) {
        var li2 = document.createElement('li');
        li2.textContent = r.name + ' — salto ' + String(r.jump || 0).replace('.', ',') +
          ' m · ' + String(r.distance || 0).replace('.', ',') + ' km — ' + (r.when || '');
        recentList.appendChild(li2);
      });
    }
  }

  document.getElementById('btn-save-record').addEventListener('click', function () {
    var name = document.getElementById('rec-name').value.trim();
    var jump = parseFloat(document.getElementById('rec-jump').value);
    var distance = parseFloat(document.getElementById('rec-distance').value);
    var feedback = document.getElementById('record-feedback');
    if (!name || (isNaN(jump) && isNaN(distance))) {
      feedback.textContent = 'Informe seu nome e pelo menos o salto ou a distância.';
      return;
    }
    var records = loadRecords();
    records.push({
      name: name,
      jump: isNaN(jump) ? 0 : jump,
      distance: isNaN(distance) ? 0 : distance,
      when: new Date().toLocaleString('pt-BR')
    });
    saveRecords(records);
    renderRankings();
    feedback.textContent = 'Registro salvo!';
    document.getElementById('rec-jump').value = '';
    document.getElementById('rec-distance').value = '';
  });

  // ---------- Guarderia: WhatsApp ----------
  document.getElementById('btn-kite-request').addEventListener('click', function () {
    var name = document.getElementById('kite-name').value.trim();
    var size = document.getElementById('kite-size').value.trim();
    var when = document.getElementById('kite-when').value.trim();
    var board = document.getElementById('kite-board').checked ? 'sim' : 'não';
    var harness = document.getElementById('kite-harness').checked ? 'sim' : 'não';
    var feedback = document.getElementById('kite-feedback');
    if (!name || !size || !when) {
      feedback.textContent = 'Preencha nome, tamanho do kite e dia/horário.';
      return;
    }
    var msg = 'Olá! Sou ' + name + ' e quero pedir para montar meu kite.\n' +
      'Tamanho do kite: ' + size + ' m\n' +
      'Quero pronto: ' + when + '\n' +
      'Montar prancha junto: ' + board + '\n' +
      'Montar trapézio junto: ' + harness;
    openWhatsApp(msg);
    feedback.textContent = 'Pedido enviado! Abrimos o WhatsApp da guarderia com a mensagem pronta.';
  });

  document.getElementById('btn-svc-request').addEventListener('click', function () {
    var name = document.getElementById('svc-name').value.trim();
    var type = document.getElementById('svc-type').value;
    var details = document.getElementById('svc-details').value.trim();
    var date = document.getElementById('svc-date').value.trim();
    var feedback = document.getElementById('svc-feedback');
    if (!name) {
      feedback.textContent = 'Informe seu nome.';
      return;
    }
    var msg = 'Olá! Sou ' + name + ' e quero solicitar um serviço da guarderia.\n' +
      'Serviço: ' + type + '\n' +
      'Detalhes: ' + (details || '—') + '\n' +
      'Data: ' + (date || '—');
    openWhatsApp(msg);
    feedback.textContent = 'Abrimos o WhatsApp da guarderia com a mensagem pronta.';
  });

  // ---------- Início ----------
  loadConditions();
  nextTide();
  renderRankings();
  // Atualiza o vento e a próxima maré a cada 5 minutos.
  setInterval(function () { loadConditions(); nextTide(); }, 5 * 60 * 1000);
})();
