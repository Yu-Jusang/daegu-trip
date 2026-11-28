// 대구 1박 2일: 숙소 후보 3곳의 동선 지도 + 일정 (Leaflet + OpenStreetMap)
(function () {
  // 지하철 1호선 (동촌 → 안지랑), OpenStreetMap 역 좌표 (동구청은 대략)
  const line1 = [
    ['동촌', 35.88601, 128.65039], ['아양교', 35.88721, 128.63990], ['동구청', 35.88290, 128.63300],
    ['동대구', 35.87743, 128.62752], ['신천', 35.87462, 128.61756], ['칠성시장', 35.87609, 128.60507],
    ['대구', 35.87600, 128.59605], ['중앙로', 35.87074, 128.59403], ['반월당', 35.86551, 128.59340],
    ['명덕', 35.85695, 128.59074], ['교대', 35.85040, 128.59054], ['영대병원', 35.84441, 128.58862],
    ['현충로', 35.84084, 128.58129], ['안지랑', 35.83920, 128.57382],
  ];

  // approx: true = 그 일대라는 뜻 (정확한 지점 아님)
  const P = {
    dongdaegu: { ll: [35.87900, 128.62830], name: '동대구역' },
    nana:      { ll: [35.86900, 128.60350], name: '후보 1 · 동성로 나나 (대구 중구 동인동2가 223)', approx: true },
    boeing:    { ll: [35.89300, 128.64700], name: '후보 2 · 대구공항 보잉 (대구 동구 지저동 767-2)', approx: true },
    eco:       { ll: [35.89350, 128.60750], name: '후보 3 · 경북대 에코 (대구 북구 산격동 1498-55)', approx: true },
    lunch:     { ll: [35.86800, 128.59500], name: '반월당 · 중앙로 · 동성로 일대', approx: true },
    geundae:   { ll: [35.86794, 128.58784], name: '근대골목 (계산성당)' },
    spark:     { ll: [35.86880, 128.59560], name: '동성로 스파크 (옥상 관람차)', approx: true },
    apsan:     { ll: [35.82433, 128.58699], name: '앞산 케이블카 승강장' },
    anjirang:  { ll: [35.83700, 128.57620], name: '안지랑 곱창골목', approx: true },
    dongseong: { ll: [35.86837, 128.59478], name: '동성로' },
    dongchonmak: { ll: [35.88650, 128.64800], name: '동촌 일대 막창집', approx: true },
    ayang:     { ll: [35.88650, 128.64200], name: '아양기찻길', approx: true },
    dongchon:  { ll: [35.88300, 128.65300], name: '동촌유원지', approx: true },
    knu:       { ll: [35.89244, 128.60924], name: '경북대 북문' },
    chilseong: { ll: [35.87700, 128.60400], name: '칠성시장', approx: true },
  };

  const GUIDE = {"geundae": "g-geundae", "spark": "g-spark", "dongseong": "g-spark", "apsan": "g-apsan", "anjirang": "g-anjirang", "lunch": "g-lunch", "ayang": "g-ayang", "dongchon": "g-dongchon", "knu": "g-knu", "chilseong": "g-chilseong"};
  const LUNCH = '따로국밥 · 납작만두 · 찜갈비 · 중화비빔밥 중 그날 기분대로';
  const PARTY = '레크리에이션 → 야식 배달(치킨 · 떡볶이) → 술자리, 새벽 2시 무렵까지';

  // m: sub | walk | taxi ; sub: [탈 역, 내릴 역]
  const C = {
    1: {
      label: '후보 1 · 동성로 나나', stay: 'nana',
      stops: [
        { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: '바로 1호선' },
        { d: 1, t: '12:30', k: 'nana', title: '숙소 프런트에 짐 맡기기', note: '사전에 전화로 부탁', leg: { m: 'sub', sub: ['동대구', '칠성시장'], txt: '1호선 2정거장 + 도보' } },
        { d: 1, t: '13:00', k: 'lunch', title: '점심: 대구 음식 (택 1)', note: LUNCH, leg: { m: 'walk', txt: '도보 10분' } },
        { d: 1, t: '14:00', k: 'geundae', title: '근대골목', note: '청라언덕 · 3·1만세운동길 · 계산성당 · 이상화·서상돈 고택 · 약령시', leg: { m: 'walk', txt: '도보 10분' } },
        { d: 1, t: '15:30', k: 'spark', title: '동성로 · 동성로 스파크', note: '옥상 관람차 · 오락실, 동성로 구경', leg: { m: 'walk', txt: '도보 10분' } },
        { d: 1, t: '16:30', k: 'apsan', title: '앞산 케이블카 · 전망대', note: '일몰 17:20 무렵 → 야경', leg: { m: 'taxi', txt: '택시 15분' } },
        { d: 1, t: '18:30', k: 'anjirang', title: '저녁: 안지랑 막창', note: '대구 대표 음식', leg: { m: 'walk', txt: '내려오는 길, 도보' } },
        { d: 1, t: '20:00', k: 'nana', title: '숙소 입실 · 장보기', note: '입실 20:00, 근처 편의점에서 술 · 간식', leg: { m: 'sub', sub: ['안지랑', '중앙로'], txt: '1호선 약 20분 + 도보' } },
        { d: 1, t: '20:30', k: 'nana', title: '숙소의 밤', note: PARTY },
        { d: 2, t: '11:30', k: 'nana', title: '퇴실', note: '퇴실 시간은 숙소에 확인' },
        { d: 2, t: '12:00', k: 'dongseong', title: '동성로 브런치 · 해장', note: '따로국밥도 좋음', leg: { m: 'walk', txt: '도보 10분' } },
        { d: 2, t: '13:00', k: 'dongseong', title: '볼링 · 방탈출 팀 대결', note: '6 대 6' },
        { d: 2, t: '14:30', k: 'dongdaegu', title: '동대구역 해산', note: '기념품: 삼송빵집', leg: { m: 'sub', sub: ['중앙로', '동대구'], txt: '1호선 4정거장' } },
      ],
    },
    2: {
      label: '후보 2 · 대구공항 보잉', stay: 'boeing',
      stops: [
        { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착 · 짐 맡기기', note: '역 보관함이나 짐 보관 앱 (숙소가 반대 방향)' },
        { d: 1, t: '12:30', k: 'lunch', title: '점심: 대구 음식 (택 1)', note: LUNCH, leg: { m: 'sub', sub: ['동대구', '중앙로'], txt: '1호선 4정거장' } },
        { d: 1, t: '14:00', k: 'geundae', title: '근대골목', note: '청라언덕 · 3·1만세운동길 · 계산성당 · 이상화·서상돈 고택 · 약령시', leg: { m: 'walk', txt: '도보 10분' } },
        { d: 1, t: '15:30', k: 'spark', title: '동성로 · 동성로 스파크', note: '옥상 관람차 · 오락실, 동성로 구경', leg: { m: 'walk', txt: '도보 10분' } },
        { d: 1, t: '16:30', k: 'dongseong', title: '동성로 카페 · 쇼핑', note: '더현대 대구도 가까움', leg: { m: 'walk', txt: '도보' } },
        { d: 1, t: '17:30', k: 'dongdaegu', title: '동대구역에서 짐 찾기', note: '', leg: { m: 'sub', sub: ['중앙로', '동대구'], txt: '1호선 4정거장' } },
        { d: 1, t: '18:00', k: 'boeing', title: '숙소 입실', note: '입실 18:00', leg: { m: 'sub', sub: ['동대구', '아양교'], txt: '1호선 2정거장 + 택시 5분' } },
        { d: 1, t: '18:30', k: 'dongchonmak', title: '저녁: 동촌 막창', note: '숙소 근처 막창집', leg: { m: 'taxi', txt: '택시 5분' } },
        { d: 1, t: '20:00', k: 'boeing', title: '숙소의 밤', note: PARTY, leg: { m: 'taxi', txt: '택시 5분, 오는 길에 장보기' } },
        { d: 2, t: '11:30', k: 'boeing', title: '퇴실', note: '퇴실 12:00' },
        { d: 2, t: '12:00', k: 'ayang', title: '아양기찻길 카페', note: '옛 철교를 고친 강변 카페 · 전망', leg: { m: 'taxi', txt: '택시 5분' } },
        { d: 2, t: '13:00', k: 'dongchon', title: '동촌유원지 산책 · 점심', note: '금호강변', leg: { m: 'walk', txt: '도보 15분' } },
        { d: 2, t: '14:30', k: 'dongdaegu', title: '동대구역 해산', note: '기념품: 삼송빵집', leg: { m: 'sub', sub: ['동촌', '동대구'], txt: '1호선 3정거장' } },
      ],
    },
    3: {
      label: '후보 3 · 경북대 에코', stay: 'eco',
      stops: [
        { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: '택시 4대로 나눠 타기' },
        { d: 1, t: '12:30', k: 'eco', title: '숙소 프런트에 짐 맡기기', note: '사전에 전화로 부탁', leg: { m: 'taxi', txt: '택시 10분' } },
        { d: 1, t: '13:00', k: 'lunch', title: '점심: 대구 음식 (택 1)', note: LUNCH, leg: { m: 'taxi', txt: '택시 10분' } },
        { d: 1, t: '14:00', k: 'geundae', title: '근대골목', note: '청라언덕 · 3·1만세운동길 · 계산성당 · 이상화·서상돈 고택 · 약령시', leg: { m: 'walk', txt: '도보 10분' } },
        { d: 1, t: '15:30', k: 'spark', title: '동성로 · 동성로 스파크', note: '옥상 관람차 · 오락실, 동성로 구경', leg: { m: 'walk', txt: '도보 10분' } },
        { d: 1, t: '16:30', k: 'apsan', title: '앞산 케이블카 · 전망대', note: '일몰 17:20 무렵 → 야경', leg: { m: 'taxi', txt: '택시 15분' } },
        { d: 1, t: '18:30', k: 'anjirang', title: '저녁: 안지랑 막창', note: '대구 대표 음식', leg: { m: 'walk', txt: '내려오는 길, 도보' } },
        { d: 1, t: '19:45', k: 'eco', title: '숙소 입실 · 장보기', note: '입실 19:00', leg: { m: 'sub', sub: ['안지랑', '칠성시장'], txt: '1호선 약 20분 + 택시 5분' } },
        { d: 1, t: '20:00', k: 'eco', title: '숙소의 밤', note: PARTY },
        { d: 2, t: '11:30', k: 'eco', title: '퇴실', note: '퇴실 시간은 숙소에 확인' },
        { d: 2, t: '12:00', k: 'knu', title: '경북대 북문 브런치 · 캠퍼스 산책', note: '대학가 맛집', leg: { m: 'walk', txt: '도보 10분' } },
        { d: 2, t: '13:30', k: 'chilseong', title: '칠성시장 구경', note: '시장 간식', leg: { m: 'taxi', txt: '택시 5분' } },
        { d: 2, t: '14:30', k: 'dongdaegu', title: '동대구역 해산', note: '기념품: 삼송빵집', leg: { m: 'sub', sub: ['칠성시장', '동대구'], txt: '1호선 2정거장' } },
      ],
    },
  };
  Object.values(C).forEach(c => c.stops.forEach((s, i) => { s.n = i + 1; }));

  const css = getComputedStyle(document.body);
  const COL = { 1: css.getPropertyValue('--day1').trim() || '#2457c5', 2: css.getPropertyValue('--day2').trim() || '#0d8a68', sub: '#d6334a' };

  const map = L.map('map', { scrollWheelZoom: false, zoomSnap: 0.5 });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 기여자',
  }).addTo(map);

  L.polyline(line1.map(s => [s[1], s[2]]), { color: COL.sub, weight: 7, opacity: 0.5 }).addTo(map);
  line1.forEach(s => {
    L.circleMarker([s[1], s[2]], { radius: 5, color: COL.sub, weight: 2, fillColor: '#fff', fillOpacity: 1 }).addTo(map);
    L.marker([s[1], s[2]], { icon: L.divIcon({ className: '', html: `<span class="stn-label">${s[0]}역</span>`, iconSize: [0, 0], iconAnchor: [-9, 6] }), interactive: false }).addTo(map);
  });

  // 숙소 후보 3곳은 항상 표시 (회색 집 아이콘), 선택한 후보만 진하게
  const stayMarks = {};
  [['1', 'nana'], ['2', 'boeing'], ['3', 'eco']].forEach(([id, k]) => {
    stayMarks[id] = L.marker(P[k].ll, { icon: L.divIcon({ className: '', html: `<div class="stay-pin" data-c="${id}">후보 ${id}</div>`, iconSize: [54, 24], iconAnchor: [27, 34] }), zIndexOffset: 500 })
      .bindPopup(`<b>${P[k].name}</b><small>대략 위치 · 정확한 위치는 지도 앱에서 주소로 확인</small>`).addTo(map);
  });

  const st = name => { const s = line1.find(x => x[0] === name); return [s[1], s[2]]; };
  const groups = {};
  const markers = {};
  Object.entries(C).forEach(([id, c]) => {
    const g = { 1: L.layerGroup(), 2: L.layerGroup() };
    const count = {};
    c.stops.forEach((s, i) => {
      if (s.leg) {
        const a = P[c.stops[i - 1].k].ll, b = P[s.k].ll;
        let pts = [a, b], dash = null;
        if (s.leg.m === 'sub') {
          const i0 = line1.findIndex(x => x[0] === s.leg.sub[0]), i1 = line1.findIndex(x => x[0] === s.leg.sub[1]);
          const seg = (i0 <= i1 ? line1.slice(i0, i1 + 1) : line1.slice(i1, i0 + 1).reverse()).map(x => [x[1], x[2]]);
          pts = [a, ...seg, b];
        } else dash = s.leg.m === 'walk' ? '2 8' : '10 8';
        L.polyline(pts, { color: COL[s.d], weight: 4, opacity: 0.9, dashArray: dash }).addTo(g[s.d]);
      }
      const k = count[s.k] = (count[s.k] || 0) + 1;
      const [lat, lng] = P[s.k].ll, shift = (k - 1) * 0.0005;
      const m = L.marker([lat - shift * 0.4, lng + shift], {
        icon: L.divIcon({ className: '', html: `<div class="pin d${s.d}" data-n="${s.n}">${s.n}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] }),
        riseOnHover: true, title: `${s.n}. ${s.title}`,
      }).bindPopup(`<b>${s.n}. ${s.title}</b><span class="t">${s.d}일차 ${s.t}</span><br>${s.note}<br><small>${P[s.k].name}${P[s.k].approx ? ' (대략 위치)' : ''}</small>${GUIDE[s.k] ? `<br><a href="#${GUIDE[s.k]}">여행지 안내 보기</a>` : ''}`).addTo(g[s.d]);
      m.on('click', () => mark(s.n, false));
      markers[id + '-' + s.n] = m;
    });
    groups[id] = g;
  });

  // 일정 타임라인 (후보별)
  const plan = document.getElementById('plan');
  Object.entries(C).forEach(([id, c]) => {
    const box = document.createElement('div');
    box.className = 'timeline'; box.dataset.c = id; box.hidden = id !== '1';
    let html = '';
    [1, 2].forEach(d => {
      html += `<p class="tl-day">${d === 1 ? '2026. 12. 26 (토) · 1일차' : '2026. 12. 27 (일) · 2일차'}</p>`;
      c.stops.filter(s => s.d === d).forEach(s => {
        const tag = s.leg ? `<span class="tag ${s.leg.m === 'sub' ? 'tag-sub' : s.leg.m === 'taxi' ? 'tag-both' : 'tag-local'}">${s.leg.txt}</span>` : '';
        html += `<article class="tl-item" data-n="${s.n}"><div class="tl-when"><time class="tl-time">${s.t}</time></div><div class="tl-body"><div class="tl-head"><h3 class="tl-title"><span class="num-badge d${s.d}">${s.n}</span>${s.title}</h3>${tag}</div><div class="tl-content"><p>${s.note}</p></div></div></article>`;
      });
    });
    box.innerHTML = html;
    plan.appendChild(box);
  });

  let cur = '1', day = 'all';
  function render() {
    Object.entries(groups).forEach(([id, g]) => [1, 2].forEach(d => {
      const on = id === cur && (day === 'all' || +day === d);
      if (on) map.addLayer(g[d]); else map.removeLayer(g[d]);
    }));
    document.querySelectorAll('.stay-pin').forEach(p => p.classList.toggle('on', p.dataset.c === cur));
    document.querySelectorAll('#plan .timeline').forEach(t => { t.hidden = t.dataset.c !== cur; });
    document.querySelectorAll('[data-cand]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cand === cur));
    document.querySelectorAll('[data-day]').forEach(b => b.setAttribute('aria-pressed', b.dataset.day === day));
    document.querySelectorAll('.cand-name').forEach(e => { e.textContent = C[cur].label; });
    const pts = C[cur].stops.filter(s => day === 'all' || s.d === +day).map(s => P[s.k].ll);
    map.fitBounds(L.latLngBounds(pts), { padding: [36, 36] });
    bindTimeline();
  }
  function mark(n, pan) {
    document.querySelectorAll('.pin').forEach(p => p.classList.toggle('on', +p.dataset.n === n));
    document.querySelectorAll('#plan .timeline:not([hidden]) .tl-item').forEach(it => it.classList.toggle('is-on', +it.dataset.n === n));
    const m = markers[cur + '-' + n];
    if (pan && m) { map.setView(m.getLatLng(), Math.max(map.getZoom(), 15)); m.openPopup(); }
  }
  function bindTimeline() {
    document.querySelectorAll('#plan .timeline:not([hidden]) .tl-item').forEach(it => {
      it.onclick = () => { mark(+it.dataset.n, true); document.getElementById('map').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    });
  }
  document.querySelectorAll('[data-cand]').forEach(b => b.addEventListener('click', () => { cur = b.dataset.cand; day = 'all'; render(); }));
  document.querySelectorAll('[data-day]').forEach(b => b.addEventListener('click', () => { day = b.dataset.day; render(); }));
  render();
})();
