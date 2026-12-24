// 대구 1박 2일: 코스 후보 지도 + 일정 (Leaflet + OpenStreetMap)
(function () {
  // 지하철 (OpenStreetMap 역 좌표, 동구청 · 원대는 대략)
  const LINES = {
    1: { color: '#d6334a', st: [
      ['동촌', 35.88601, 128.65039], ['아양교', 35.88721, 128.63990], ['동구청', 35.88290, 128.63300],
      ['동대구', 35.87743, 128.62752], ['신천', 35.87462, 128.61756], ['칠성시장', 35.87609, 128.60507],
      ['대구', 35.87600, 128.59605], ['중앙로', 35.87074, 128.59403], ['반월당', 35.86551, 128.59340],
      ['명덕', 35.85695, 128.59074], ['교대', 35.85040, 128.59054], ['영대병원', 35.84441, 128.58862],
      ['현충로', 35.84084, 128.58129], ['안지랑', 35.83920, 128.57382]] },
    2: { color: '#1f9d55', st: [
      ['반월당', 35.86551, 128.59340], ['청라언덕', 35.86421, 128.58233], ['반고개', 35.86200, 128.57330],
      ['내당', 35.85930, 128.56400], ['두류', 35.85700, 128.55600]] },
    3: { color: '#e0a400', st: [
      ['명덕', 35.85695, 128.59074], ['남산', 35.85669, 128.58341], ['청라언덕', 35.86421, 128.58233],
      ['서문시장', 35.86967, 128.58227], ['달성공원', 35.87568, 128.58209], ['북구청', 35.88381, 128.58143],
      ['원대', 35.88700, 128.57450], ['팔달시장', 35.88885, 128.56786], ['만평', 35.88985, 128.56103]] },
  };

  // approx: true = 그 일대라는 뜻 (정확한 지점 아님) · g: 여행지 안내 카드 id
  const P = {
    dongdaegu: { ll: [35.87900, 128.62830], name: '동대구역' },
    sansu:     { ll: [35.92400, 128.66650], name: '숙소 · 산수촌 (대구 동구 도평로 271)', approx: true, g: 'g-sansu' },
    shinsegae: { ll: [35.87860, 128.62920], name: '대구신세계 (동대구역 연결)', approx: true, g: 'g-shinsegae' },
    lunch:     { ll: [35.86800, 128.59500], name: '반월당 · 중앙로 · 동성로 일대', approx: true, g: 'g-lunch' },
    geundae:   { ll: [35.86794, 128.58784], name: '근대골목 (계산성당)', g: 'g-geundae' },
    spark:     { ll: [35.86880, 128.59560], name: '동성로 스파크', approx: true, g: 'g-spark' },
    apsan:     { ll: [35.82433, 128.58699], name: '앞산 케이블카 승강장', g: 'g-apsan' },
    haenumi:   { ll: [35.83000, 128.57600], name: '앞산해넘이전망대', approx: true, g: 'g-haenumi' },
    tower:     { ll: [35.85350, 128.56627], name: '83타워 (두류공원 · 이월드)', g: 'g-tower' },
    palgong:   { ll: [35.99083, 128.69482], name: '팔공산 케이블카 승강장', g: 'g-palgong' },
    yeongnam:  { ll: [35.87900, 128.65500], name: '영남제일관 (망우공원)', approx: true, g: 'g-yeongnam' },
    jjim:      { ll: [35.86970, 128.60500], name: '동인동 찜갈비 골목', approx: true, g: 'g-jjim' },
    suseong:   { ll: [35.82727, 128.61793], name: '수성못', g: 'g-suseong' },
    deuran:    { ll: [35.83700, 128.62300], name: '들안길 먹거리타운', approx: true, g: 'g-suseong' },
  };

  const LUNCH = '따로국밥 · 납작만두 · 찜갈비 · 중화비빔밥 중 그날 기분대로';
  const JJIM = '1순위 낙영찜갈비 · 대안 벙글벙글찜갈비 · 산호찜갈비 (한 골목)';
  const BOK = '1순위 미성복어불고기 들안길 본점 · 대안 센복국';
  const NIGHT = '레크리에이션 · 노래방 → 야식 → 술자리, 새벽까지';
  const GEUNDAE = '청라언덕 · 3·1만세운동길 · 계산성당 · 이상화·서상돈 고택 · 약령시';
  const SPARK = '옥상 관람차 · 오락실, 동성로 구경';
  const BAG = '역 물품보관함에 짐 맡기기 (대형 칸 여러 개에 나눠 넣기)';
  const PICK = '보관함에서 짐 찾기 · 술 · 안주 장보기';
  const IN = '택시 4대로 이동 · 입실';
  const S = (l, a, b) => [l, a, b];

  // leg.m: sub | walk | taxi · leg.r: 지하철 구간 [[호선, 탄 역, 내린 역], ...]
  const COURSES = {
    A: { label: '코스 A · 앞산 야경 (추천)', stay: 'sansu', summary: '근대골목 · 동성로 · 앞산 전망대 노을과 야경 · 찜갈비, 다음 날 영남제일관. 대구 시내가 한눈에 들어오는 전망대가 중심입니다.', stops: [
      { d: 1, t: '11:00', k: 'dongdaegu', title: '동대구역 집합', note: BAG },
      { d: 1, t: '11:20', k: 'shinsegae', title: '동대구역 주변 둘러보기', note: '대구신세계 구경 · 카페 · 단체 사진', leg: { m: 'walk', txt: '연결 통로' } },
      { d: 1, t: '12:30', k: 'lunch', title: '점심: 대구 음식 (택 1)', note: LUNCH, leg: { m: 'sub', r: [S(1, '동대구', '반월당')], txt: '1호선 5정거장' } },
      { d: 1, t: '13:40', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '15:10', k: 'spark', title: '동성로 · 동성로 스파크', note: SPARK, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '16:20', k: 'apsan', title: '앞산 케이블카 · 전망대', note: '17:15 무렵 해넘이 → 불 켜진 대구 시내 전체가 발아래', leg: { m: 'taxi', txt: '택시 20분' } },
      { d: 1, t: '18:40', k: 'jjim', title: '저녁: 동인동 찜갈비', note: JJIM, leg: { m: 'taxi', txt: '택시 20분' } },
      { d: 1, t: '20:10', k: 'dongdaegu', title: '동대구역에서 짐 찾기', note: PICK, leg: { m: 'sub', r: [S(1, '칠성시장', '동대구')], txt: '도보 + 1호선 2정거장' } },
      { d: 1, t: '20:40', k: 'sansu', title: '산수촌 입실', note: IN, leg: { m: 'taxi', txt: '택시 약 20분' } },
      { d: 1, t: '21:00', k: 'sansu', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '10:00', k: 'sansu', title: '정리 · 퇴실', note: '늦어도 이 시간에는 나서기' },
      { d: 2, t: '10:20', k: 'yeongnam', title: '영남제일관', note: '금호강 옆 언덕에 선 큰 성문 · 단체 사진', leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 2, t: '11:10', k: 'shinsegae', title: '대구신세계에서 해장 브런치', note: '식당가 · 기념품 사기', leg: { m: 'taxi', txt: '택시 10분' } },
      { d: 2, t: '12:10', k: 'dongdaegu', title: '동대구 터미널 집합 · 해산', note: '12:30 서울행 고속버스 · 터미널은 동대구역 바로 옆', leg: { m: 'walk', txt: '도보 5분' } },
    ] },
    B: { label: '코스 B · 노을과 호수', stay: 'sansu', summary: '근대골목 · 동성로 · 앞산해넘이전망대 노을 · 수성못 야경 · 복어불고기, 다음 날 영남제일관. 산에 오르지 않고 입장료가 없습니다.', stops: [
      { d: 1, t: '11:00', k: 'dongdaegu', title: '동대구역 집합', note: BAG },
      { d: 1, t: '11:20', k: 'shinsegae', title: '동대구역 주변 둘러보기', note: '대구신세계 구경 · 카페 · 단체 사진', leg: { m: 'walk', txt: '연결 통로' } },
      { d: 1, t: '12:30', k: 'lunch', title: '점심: 대구 음식 (택 1)', note: LUNCH, leg: { m: 'sub', r: [S(1, '동대구', '반월당')], txt: '1호선 5정거장' } },
      { d: 1, t: '13:40', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '15:10', k: 'spark', title: '동성로 · 동성로 스파크', note: SPARK, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '16:40', k: 'haenumi', title: '앞산해넘이전망대', note: '산에 오르지 않고 보는 노을과 도심', leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 1, t: '17:50', k: 'suseong', title: '수성못 야경 산책', note: '호수에 비친 도심 불빛', leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 1, t: '18:40', k: 'deuran', title: '저녁: 들안길 복어불고기', note: BOK, leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '20:10', k: 'dongdaegu', title: '동대구역에서 짐 찾기', note: PICK, leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 1, t: '20:40', k: 'sansu', title: '산수촌 입실', note: IN, leg: { m: 'taxi', txt: '택시 약 20분' } },
      { d: 1, t: '21:00', k: 'sansu', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '10:00', k: 'sansu', title: '정리 · 퇴실', note: '늦어도 이 시간에는 나서기' },
      { d: 2, t: '10:20', k: 'yeongnam', title: '영남제일관', note: '금호강 옆 언덕에 선 큰 성문 · 단체 사진', leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 2, t: '11:10', k: 'shinsegae', title: '대구신세계에서 해장 브런치', note: '식당가 · 기념품 사기', leg: { m: 'taxi', txt: '택시 10분' } },
      { d: 2, t: '12:10', k: 'dongdaegu', title: '동대구 터미널 집합 · 해산', note: '12:30 서울행 고속버스 · 터미널은 동대구역 바로 옆', leg: { m: 'walk', txt: '도보 5분' } },
    ] },
    C: { label: '코스 C · 대표 명소', stay: 'sansu', summary: '근대골목 · 동성로 · 83타워 노을 · 수성못 야경 · 복어불고기, 다음 날 팔공산 케이블카. 대구에서 가장 이름난 곳을 돕니다. 둘째 날 09:00에 나서야 합니다.', stops: [
      { d: 1, t: '11:00', k: 'dongdaegu', title: '동대구역 집합', note: BAG },
      { d: 1, t: '11:20', k: 'shinsegae', title: '동대구역 주변 둘러보기', note: '대구신세계 구경 · 카페 · 단체 사진', leg: { m: 'walk', txt: '연결 통로' } },
      { d: 1, t: '12:30', k: 'lunch', title: '점심: 대구 음식 (택 1)', note: LUNCH, leg: { m: 'sub', r: [S(1, '동대구', '반월당')], txt: '1호선 5정거장' } },
      { d: 1, t: '13:40', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '15:10', k: 'spark', title: '동성로 · 동성로 스파크', note: SPARK, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '16:40', k: 'tower', title: '83타워 전망대', note: '17:15 무렵 해넘이 → 도심과 이월드 조명 · 17:35에는 출발', leg: { m: 'sub', r: [S(2, '반월당', '두류')], txt: '2호선 4정거장 + 도보 15분' } },
      { d: 1, t: '18:00', k: 'suseong', title: '수성못 야경 산책', note: '호수에 비친 도심 불빛', leg: { m: 'taxi', txt: '택시 25분' } },
      { d: 1, t: '18:40', k: 'deuran', title: '저녁: 들안길 복어불고기', note: BOK, leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '20:10', k: 'dongdaegu', title: '동대구역에서 짐 찾기', note: PICK, leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 1, t: '20:40', k: 'sansu', title: '산수촌 입실', note: IN, leg: { m: 'taxi', txt: '택시 약 20분' } },
      { d: 1, t: '21:00', k: 'sansu', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '09:00', k: 'sansu', title: '정리 · 퇴실', note: '버스 시간 때문에 꼭 지켜야 하는 시간' },
      { d: 2, t: '09:30', k: 'palgong', title: '팔공산 케이블카', note: '첫 운행에 맞춰 도착 · 산 위 전망과 산책 · 10:50에는 택시 타기', leg: { m: 'taxi', txt: '택시 30분' } },
      { d: 2, t: '11:35', k: 'shinsegae', title: '대구신세계에서 간단히 브런치', note: '빨리 나오는 메뉴나 포장', leg: { m: 'taxi', txt: '택시 40분' } },
      { d: 2, t: '12:10', k: 'dongdaegu', title: '동대구 터미널 집합 · 해산', note: '12:30 서울행 고속버스 · 터미널은 동대구역 바로 옆', leg: { m: 'walk', txt: '도보 5분' } },
    ] },
  };
  Object.values(COURSES).forEach(c => c.stops.forEach((s, i) => { s.n = i + 1; }));

  const css = getComputedStyle(document.body);
  const COL = { 1: css.getPropertyValue('--day1').trim() || '#2457c5', 2: css.getPropertyValue('--day2').trim() || '#0d8a68' };

  const map = L.map('map', { scrollWheelZoom: false, zoomSnap: 0.5 });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 기여자',
  }).addTo(map);

  Object.entries(LINES).forEach(([no, ln]) => {
    L.polyline(ln.st.map(s => [s[1], s[2]]), { color: ln.color, weight: 7, opacity: 0.5 }).addTo(map);
    ln.st.forEach(s => {
      L.circleMarker([s[1], s[2]], { radius: 5, color: ln.color, weight: 2, fillColor: '#fff', fillOpacity: 1 }).addTo(map);
      L.marker([s[1], s[2]], { icon: L.divIcon({ className: '', html: `<span class="stn-label l${no}">${s[0]}역</span>`, iconSize: [0, 0], iconAnchor: [-9, 6] }), interactive: false }).addTo(map);
    });
  });

  // 숙소는 항상 표시
  const STAYS = { sansu: '산수촌' };
  Object.entries(STAYS).forEach(([k, label]) => {
    L.marker(P[k].ll, { icon: L.divIcon({ className: '', html: `<div class="stay-pin" data-stay="${k}">${label}</div>`, iconSize: [96, 24], iconAnchor: [48, 36] }), zIndexOffset: 500 })
      .bindPopup(`<b>${P[k].name}</b><small>대략 위치 · 정확한 위치는 숙소 표의 지도 링크로 확인</small>`).addTo(map);
  });

  // 여행지 안내 카드 내용을 그대로 가져와 펼치기/접기로 보여 준다
  const guideHTML = gid => {
    const card = gid && document.getElementById(gid);
    if (!card) return '';
    const parts = ['.g-where', '.deflist', '.g-tip'].map(sel => card.querySelector(sel)).filter(Boolean).map(e => e.outerHTML).join('');
    return `<details class="tl-guide"><summary>여행지 안내</summary><div class="tl-guide-body">${parts}</div></details>`;
  };

  const seg = (no, a, b) => {
    const st = LINES[no].st; const i0 = st.findIndex(x => x[0] === a), i1 = st.findIndex(x => x[0] === b);
    return (i0 <= i1 ? st.slice(i0, i1 + 1) : st.slice(i1, i0 + 1).reverse()).map(x => [x[1], x[2]]);
  };
  const groups = {}, markers = {};
  Object.entries(COURSES).forEach(([id, c]) => {
    const g = { 1: L.layerGroup(), 2: L.layerGroup() };
    const count = {};
    c.stops.forEach((s, i) => {
      if (s.leg) {
        const a = P[c.stops[i - 1].k].ll, b = P[s.k].ll;
        let pts = [a, b], dash = null;
        if (s.leg.m === 'sub') pts = [a, ...s.leg.r.flatMap(r => seg(...r)), b];
        else dash = s.leg.m === 'walk' ? '2 8' : '10 8';
        L.polyline(pts, { color: COL[s.d], weight: 4, opacity: 0.9, dashArray: dash }).addTo(g[s.d]);
      }
      const k = count[s.k] = (count[s.k] || 0) + 1;
      const [lat, lng] = P[s.k].ll, shift = (k - 1) * 0.0005;
      const guide = guideHTML(P[s.k].g);
      const m = L.marker([lat - shift * 0.4, lng + shift], {
        icon: L.divIcon({ className: '', html: `<div class="pin d${s.d}" data-n="${s.n}">${s.n}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] }),
        riseOnHover: true, title: `${s.n}. ${s.title}`,
      }).bindPopup(`<b>${s.n}. ${s.title}</b><span class="t">${s.d}일차 ${s.t}</span><br>${s.note}<br><small>${P[s.k].name}${P[s.k].approx ? ' (대략 위치)' : ''}</small>${guide}`, { maxWidth: 340 }).addTo(g[s.d]);
      m.on('click', () => mark(s.n, false));
      markers[id + '-' + s.n] = m;
    });
    groups[id] = g;
  });

  // 코스 버튼 + 요약 + 타임라인
  const bar = document.getElementById('course-bar');
  const plan = document.getElementById('plan');
  Object.entries(COURSES).forEach(([id, c]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.course = id; b.textContent = c.label;
    bar.appendChild(b);
    const box = document.createElement('div');
    box.className = 'timeline'; box.dataset.course = id;
    let html = '';
    [1, 2].forEach(d => {
      html += `<p class="tl-day">${d === 1 ? '2026. 12. 26 (토) · 1일차' : '2026. 12. 27 (일) · 2일차'}</p>`;
      c.stops.filter(s => s.d === d).forEach(s => {
        const tag = s.leg ? `<span class="tag ${s.leg.m === 'sub' ? 'tag-sub' : s.leg.m === 'taxi' ? 'tag-both' : 'tag-local'}">${s.leg.txt}</span>` : '';
        const more = guideHTML(P[s.k].g);
        html += `<article class="tl-item" data-n="${s.n}"><div class="tl-when"><time class="tl-time">${s.t}</time></div><div class="tl-body"><div class="tl-head"><h3 class="tl-title"><span class="num-badge d${s.d}">${s.n}</span>${s.title}</h3>${tag}</div><div class="tl-content"><p>${s.note}</p>${more}</div></div></article>`;
      });
    });
    box.innerHTML = html;
    plan.appendChild(box);
  });

  let cur = 'A', day = 'all';
  function render() {
    Object.entries(groups).forEach(([id, g]) => [1, 2].forEach(d => {
      const on = id === cur && (day === 'all' || +day === d);
      if (on) map.addLayer(g[d]); else map.removeLayer(g[d]);
    }));
    const c = COURSES[cur];
    document.querySelectorAll('.stay-pin').forEach(p => p.classList.toggle('on', p.dataset.stay === c.stay));
    document.querySelectorAll('#plan .timeline').forEach(t => { t.hidden = t.dataset.course !== cur; });
    bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.course === cur));
    document.querySelectorAll('[data-day]').forEach(b => b.setAttribute('aria-pressed', b.dataset.day === day));
    document.querySelectorAll('.course-name').forEach(e => { e.textContent = c.label; });
    document.querySelectorAll('.course-sum').forEach(e => { e.textContent = `숙소 ${STAYS[c.stay]} · ${c.summary}`; });
    const pts = c.stops.filter(s => day === 'all' || s.d === +day).map(s => P[s.k].ll);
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
      it.onclick = e => { if (e.target.closest('a, details')) return; mark(+it.dataset.n, true); document.getElementById('map').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    });
  }
  bar.addEventListener('click', e => { const b = e.target.closest('button[data-course]'); if (!b) return; cur = b.dataset.course; day = 'all'; render(); });
  document.querySelectorAll('[data-day]').forEach(b => b.addEventListener('click', () => { day = b.dataset.day; render(); }));
  render();
})();
