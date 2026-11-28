// 대구 1박 2일 동선 지도 (Leaflet + OpenStreetMap)
(function () {
  // 지하철 1호선 (동대구 → 안지랑), OpenStreetMap 역 좌표
  const line1 = [
    ['동대구', 35.87743, 128.62752], ['신천', 35.87462, 128.61756], ['칠성시장', 35.87609, 128.60507],
    ['대구역', 35.87600, 128.59605], ['중앙로', 35.87074, 128.59403], ['반월당', 35.86551, 128.59340],
    ['명덕', 35.85695, 128.59074], ['교대', 35.85040, 128.59054], ['영대병원', 35.84441, 128.58862],
    ['현충로', 35.84084, 128.58129], ['안지랑', 35.83920, 128.57382],
  ];
  const st = name => { const s = line1.find(x => x[0] === name); return [s[1], s[2]]; };

  // approx: true 는 정확한 지점이 아니라 그 일대라는 뜻
  const P = {
    dongdaegu: { ll: [35.87900, 128.62830], name: '동대구역' },
    stay:      { ll: [35.84470, 128.58930], name: '숙소 (갤러리 하우스)', approx: true },
    jjim:      { ll: [35.87000, 128.60400], name: '동인동 찜갈비 골목', approx: true },
    geundae:   { ll: [35.86794, 128.58784], name: '근대골목 (계산성당)' },
    kim:       { ll: [35.85990, 128.60640], name: '김광석 다시그리기길', approx: true },
    apsan:     { ll: [35.82433, 128.58699], name: '앞산 케이블카 승강장' },
    anjirang:  { ll: [35.83700, 128.57620], name: '안지랑 곱창골목', approx: true },
    mart:      { ll: [35.84300, 128.58700], name: '마트 · 편의점 (숙소 근처)', approx: true },
    cafe:      { ll: [35.83350, 128.59000], name: '앞산 카페거리', approx: true },
    tower:     { ll: [35.85350, 128.56627], name: '두류공원 · 83타워' },
  };

  // sub: [탈 역, 내릴 역]
  const stops = [
    { n: 1,  d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: '내리자마자 1호선 타기' },
    { n: 2,  d: 1, t: '12:30', k: 'stay', title: '숙소에 짐 놓기', note: '호스트에게 미리 허락받기', leg: { m: 'sub', sub: ['동대구', '영대병원'] } },
    { n: 3,  d: 1, t: '13:00', k: 'jjim', title: '점심: 동인동 찜갈비', note: '12명 단체 예약', leg: { m: 'sub', sub: ['영대병원', '반월당'] } },
    { n: 4,  d: 1, t: '14:00', k: 'geundae', title: '근대골목', note: '청라언덕 · 3·1만세운동길 · 계산성당 · 약령시', leg: { m: 'walk' } },
    { n: 5,  d: 1, t: '15:30', k: 'kim', title: '김광석 다시그리기길', note: '벽화 거리, 단체 사진', leg: { m: 'walk' } },
    { n: 6,  d: 1, t: '16:30', k: 'apsan', title: '앞산 케이블카 · 전망대', note: '일몰 17:20 무렵 → 야경', leg: { m: 'taxi' } },
    { n: 7,  d: 1, t: '18:30', k: 'anjirang', title: '저녁: 안지랑 막창', note: '대구 대표 음식, 12명 자리 미리 잡기', leg: { m: 'walk' } },
    { n: 8,  d: 1, t: '19:30', k: 'mart', title: '술 · 간식 사기', note: '숙소 근처 마트나 편의점', leg: { m: 'taxi' } },
    { n: 9,  d: 1, t: '20:00', k: 'stay', title: '숙소: 레크리에이션 · 야식', note: '시끄러운 건 23시 전, 야식은 배달', leg: { m: 'walk' } },
    { n: 10, d: 2, t: '10:30', k: 'stay', title: '정리 · 체크아웃', note: '체크아웃 11:00' },
    { n: 11, d: 2, t: '11:00', k: 'cafe', title: '앞산 카페거리 브런치', note: '해장 겸 커피', leg: { m: 'taxi' } },
    { n: 12, d: 2, t: '12:30', k: 'tower', title: '마무리 활동 (택 1)', note: '83타워 전망대 또는 반월당 볼링·방탈출', leg: { m: 'taxi' } },
    { n: 13, d: 2, t: '14:30', k: 'dongdaegu', title: '동대구역 해산', note: '영대병원역에서 1호선 한 번에', leg: { m: 'sub', sub: ['영대병원', '동대구'], from: 'stay' } },
  ];

  const css = getComputedStyle(document.body);
  const C = {
    d1: css.getPropertyValue('--day1').trim() || '#2457c5',
    d2: css.getPropertyValue('--day2').trim() || '#0d8a68',
    sub: '#d6334a',
  };

  const map = L.map('map', { scrollWheelZoom: false, zoomSnap: 0.5 });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 기여자',
  }).addTo(map);

  // 1호선
  L.polyline(line1.map(s => [s[1], s[2]]), { color: C.sub, weight: 7, opacity: 0.55 }).addTo(map);
  line1.forEach(s => {
    L.circleMarker([s[1], s[2]], { radius: 5, color: C.sub, weight: 2, fillColor: '#fff', fillOpacity: 1 }).addTo(map);
    L.marker([s[1], s[2]], {
      icon: L.divIcon({ className: '', html: `<span class="stn-label">${s[0]}역</span>`, iconSize: [0, 0], iconAnchor: [-9, 6] }),
      interactive: false,
    }).addTo(map);
  });

  // 이동 경로
  const layers = { 1: L.layerGroup().addTo(map), 2: L.layerGroup().addTo(map) };
  stops.forEach((s, i) => {
    if (!s.leg) return;
    const a = P[s.leg.from || stops[i - 1].k].ll, b = P[s.k].ll;
    let pts = [a, b], dash = null;
    if (s.leg.m === 'sub') {
      const i0 = line1.findIndex(x => x[0] === s.leg.sub[0]), i1 = line1.findIndex(x => x[0] === s.leg.sub[1]);
      const seg = (i0 <= i1 ? line1.slice(i0, i1 + 1) : line1.slice(i1, i0 + 1).reverse()).map(x => [x[1], x[2]]);
      pts = [a, ...seg, b];
    } else dash = s.leg.m === 'walk' ? '2 8' : '10 8';
    L.polyline(pts, { color: s.d === 1 ? C.d1 : C.d2, weight: s.leg.m === 'sub' ? 4 : 4, opacity: 0.9, dashArray: dash }).addTo(layers[s.d]);
  });

  // 번호 핀 (같은 장소에 여러 번이면 옆으로 조금씩 비켜 놓기)
  const markers = {};
  const count = {};
  stops.forEach(s => {
    const k = count[s.k] = (count[s.k] || 0) + 1;
    const [lat, lng] = P[s.k].ll;
    const shift = (k - 1) * 0.00045;
    const m = L.marker([lat + shift * 0.3, lng + shift], {
      icon: L.divIcon({ className: '', html: `<div class="pin d${s.d}" data-n="${s.n}">${s.n}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] }),
      riseOnHover: true, title: `${s.n}. ${s.title}`,
    }).addTo(layers[s.d]);
    m.bindPopup(`<b>${s.n}. ${s.title}</b><span class="t">${s.d}일차 ${s.t}</span><br>${s.note}<br><small>${P[s.k].name}${P[s.k].approx ? ' (대략 위치)' : ''}</small>`);
    m.on('click', () => highlight(s.n, false));
    markers[s.n] = m;
  });

  // 숙소 대략 범위
  L.circle(P.stay.ll, { radius: 250, color: C.d1, weight: 1, dashArray: '4 4', fillOpacity: 0.06 })
    .bindTooltip('숙소는 이 근처 (정확한 위치는 예약 후 안내)').addTo(map);

  const all = L.latLngBounds([...Object.values(P).map(p => p.ll), ...line1.map(s => [s[1], s[2]])]);
  map.fitBounds(all, { padding: [24, 24] });

  function highlight(n, pan) {
    document.querySelectorAll('.pin').forEach(p => p.classList.toggle('on', +p.dataset.n === n));
    document.querySelectorAll('.tl-item[data-n]').forEach(it => it.classList.toggle('is-on', +it.dataset.n === n));
    if (pan && markers[n]) { map.setView(markers[n].getLatLng(), Math.max(map.getZoom(), 15)); markers[n].openPopup(); }
  }

  document.querySelectorAll('.tl-item[data-n]').forEach(it => it.addEventListener('click', () => {
    highlight(+it.dataset.n, true);
    document.getElementById('map').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));

  document.querySelectorAll('.map-tools button').forEach(btn => btn.addEventListener('click', () => {
    const d = btn.dataset.day;
    document.querySelectorAll('.map-tools button').forEach(b => b.setAttribute('aria-pressed', b === btn));
    [1, 2].forEach(k => { if (d === 'all' || +d === k) map.addLayer(layers[k]); else map.removeLayer(layers[k]); });
    if (d === 'all') map.fitBounds(all, { padding: [24, 24] });
    else map.fitBounds(L.latLngBounds(stops.filter(s => s.d === +d).map(s => P[s.k].ll)), { padding: [40, 40] });
  }));
})();
