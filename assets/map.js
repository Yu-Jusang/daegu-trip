// 대구 1박 2일: 지도 + 일정 (Leaflet + OpenStreetMap)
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
    noodle:    { ll: [35.87510, 128.61740], name: '고향집칼국수 (신천역 앞)', approx: true, g: 'g-noodle' },
    lunch:     { ll: [35.87130, 128.59250], name: '국일따로국밥 (중앙로역 근처)', approx: true, g: 'g-lunch' },
    wheel:     { ll: [35.86850, 128.59880], name: '스파크랜드 (동성로6길 61)', approx: true, g: 'g-wheel' },
    hyundai:   { ll: [35.86640, 128.59080], name: '더현대 대구 (반월당역 근처)', approx: true, g: 'g-hyundai' },
    hyangchon: { ll: [35.87350, 128.59370], name: '향촌문화관', approx: true, g: 'g-hyangchon' },
    gamyeong:  { ll: [35.87200, 128.59130], name: '경상감영공원 · 대구근대역사관', approx: true, g: 'g-gamyeong' },
    spark:     { ll: [35.86880, 128.59560], name: '동성로', approx: true, g: 'g-spark' },
    tower:     { ll: [35.85350, 128.56627], name: '83타워 (두류공원 · 이월드)', g: 'g-tower' },
    palgong:   { ll: [35.99083, 128.69482], name: '팔공산 케이블카 승강장', g: 'g-palgong' },
    suseong:   { ll: [35.82727, 128.61793], name: '수성못', g: 'g-suseong' },
    deuran:    { ll: [35.83700, 128.62300], name: '들안길 먹거리타운', approx: true, g: 'g-suseong' },
  };

  const LUNCH = '1순위 국일따로국밥 · 2순위 중화반점(야끼우동) · 3순위 미성당(납작만두)';
  const BOK = '1순위 미성복어불고기 들안길 본점 · 대안 센복국';
  const NIGHT = '레크리에이션 · 노래방 → 야식 → 술자리, 새벽까지';
  const IN = '택시 3대는 바로 숙소로, 1대는 마트에 들러 장보고 입실';
  const S = (l, a, b) => [l, a, b];

  // leg.m: sub | walk | taxi · leg.r: 지하철 구간 [[호선, 탄 역, 내린 역], ...]
  const COURSES = {
    C: { label: '확정 일정', stay: 'sansu', summary: '향촌문화관 · 경상감영공원 · 동성로 관람차 · 더현대 크리스마스 · 83타워 노을 · 수성못 야경 · 복어불고기, 다음 날 팔공산 케이블카. 대구에서 가장 이름난 곳을 돕니다. 둘째 날 09:00에 나서야 합니다.', stops: [
      { d: 1, t: '11:00', k: 'dongdaegu', title: '동대구역 집합', note: '인원 확인 후 바로 출발 · 짐은 각자 메고 다니기', g: 'g-open' },
      { d: 1, t: '11:30', k: 'lunch', title: '점심: 따로국밥', alt: { shut: '줄이 너무 길거나 쉬는 날이면 <a href="https://map.kakao.com/?q=%EC%A4%91%ED%99%94%EB%B0%98%EC%A0%90%20%EB%8C%80%EA%B5%AC">중화반점</a>(야끼우동), 거기도 안 되면 <a href="https://map.kakao.com/?q=%EB%AF%B8%EC%84%B1%EB%8B%B9%20%EB%B3%B8%EC%A0%90%20%EB%8C%80%EA%B5%AC">미성당</a>(납작만두)으로 갑니다.' }, note: LUNCH, leg: { m: 'sub', r: [S(1, '동대구', '중앙로')], txt: '1호선 4정거장, 약 20분' } },
      { d: 1, t: '12:40', k: 'hyangchon', title: '향촌문화관', alt: { more: '다음 장소인 경상감영공원으로 일찍 갑니다. 산타 찾기는 선착순이라 빨리 갈수록 좋습니다.', shut: '<a href="https://map.kakao.com/?q=%EA%B5%AD%EC%B1%84%EB%B3%B4%EC%83%81%EC%9A%B4%EB%8F%99%EA%B8%B0%EB%85%90%EA%B3%B5%EC%9B%90">국채보상운동기념공원</a>으로 갑니다. 걸어서 약 15분이고, 나라 빚을 갚으려던 국채보상운동을 기념하는 공원입니다. 그다음 경상감영공원으로 돌아옵니다.' }, note: '1층 옛 거리 → 2층 백조다방 · 미션에 쓸 옛 장면 하나 고르기 · 입장료 1,000원', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '13:25', k: 'gamyeong', title: '경상감영공원 · 대구근대역사관', alt: { more: '동성로 가는 길에 <a href="https://map.kakao.com/?q=2.28%EA%B8%B0%EB%85%90%EC%A4%91%EC%95%99%EA%B3%B5%EC%9B%90">2.28기념중앙공원</a>에서 쉬어 갑니다.', shut: '역사관이 닫혀 있으면 공원만 보고 <a href="https://map.kakao.com/?q=%EA%B5%AD%EC%B1%84%EB%B3%B4%EC%83%81%EC%9A%B4%EB%8F%99%EA%B8%B0%EB%85%90%EA%B3%B5%EC%9B%90">국채보상운동기념공원</a>으로 갑니다. 공원은 닫지 않습니다.' }, note: '선화당 · 하마비 · 측우대 → 옛 은행 금고실 · 산타 찾기 행사 · 무료', leg: { m: 'walk', txt: '도보 5분' } },
      { d: 1, t: '14:00', k: 'wheel', title: '동성로 스파크랜드 관람차', alt: { more: '바로 사진 미션을 시작하고 더현대에서 더 쉽니다.', shut: '바람 때문에 멈췄거나 줄이 30분 넘으면 사진 미션을 먼저 시작합니다.' }, note: '시내 한복판 대관람차 · 탈 사람만 각자 표 사기', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '14:45', k: 'spark', title: '동성로 팀 사진 미션', alt: { more: '<a href="https://map.kakao.com/?q=%EB%8D%94%ED%98%84%EB%8C%80%20%EB%8C%80%EA%B5%AC">더현대 대구</a>에 먼저 들어가서 몸을 녹입니다.', shut: '비가 오거나 너무 추우면 바로 <a href="https://map.kakao.com/?q=%EB%8D%94%ED%98%84%EB%8C%80%20%EB%8C%80%EA%B5%AC">더현대 대구</a>로 가서 미션을 길게 합니다.' }, note: '빛 축제 포토존을 지나며 사진 5장 · 점수는 밤 팀 게임으로', leg: { m: 'walk', txt: '스파크랜드 앞에서 바로 시작' } },
      { d: 1, t: '15:15', k: 'hyundai', title: '더현대 대구 팀 미션', alt: { more: '쉬는 시간을 늘립니다. 16:10 지하철은 꼭 탑니다.', shut: '너무 붐비면 9층은 빼고 1번부터 4번까지만 합니다.' }, note: '크리스마스 인 뉴욕시티 · 미션 5개 35분 + 쉬는 시간 15분', leg: { m: 'walk', txt: '사진 찍으며 이동' } },
      { d: 1, t: '16:40', k: 'tower', title: '83타워 전망대', alt: { more: '수성못으로 일찍 출발합니다.', shut: '<a href="https://map.kakao.com/?q=%EC%95%9E%EC%82%B0%EC%BC%80%EC%9D%B4%EB%B8%94%EC%B9%B4">앞산 전망대</a>로 갑니다. 반월당에서 택시를 타고 케이블카로 올라가면 대구 야경이 한눈에 보입니다. 12월 토요일은 20시까지 하고 요금은 따로 냅니다. 바람 때문에 케이블카도 멈추면 무료로 늘 열려 있는 <a href="https://map.kakao.com/?q=%EC%95%84%EC%96%91%EA%B8%B0%EC%B0%BB%EA%B8%B8">아양기찻길</a>에서 금호강 야경을 봅니다.' }, note: '17:15 무렵 해넘이 → 도심과 이월드 조명 · 17:35에는 출발', leg: { m: 'sub', r: [S(2, '반월당', '두류')], txt: '2호선 4정거장 + 도보 15분' } },
      { d: 1, t: '18:00', k: 'suseong', title: '수성못 야경 산책', alt: { more: '못가를 더 걷거나 근처 카페에서 몸을 녹입니다.', shut: '비가 오거나 너무 추우면 산책을 빼고 들안길 식당으로 바로 갑니다. 식당에 앞당겨도 되는지 먼저 전화합니다.' }, note: '호수에 비친 도심 불빛 · 뭉티기 먹을 사람은 이 시간에 녹양구이 두산동점으로 (당일 고기가 있을 때만)', leg: { m: 'taxi', txt: '택시 25분' } },
      { d: 1, t: '18:40', k: 'deuran', title: '저녁: 들안길 복어불고기', alt: { shut: '근처 <a href="https://map.kakao.com/?q=%EC%84%BC%EB%B3%B5%EA%B5%AD%20%EB%8C%80%EA%B5%AC%20%EB%93%A4%EC%95%88%EA%B8%B8">센복국</a>에 전화합니다. 거기도 안 되면 <a href="https://map.kakao.com/?q=%EC%84%9C%EB%AC%B8%EC%8B%9C%EC%9E%A5%20%EC%95%BC%EC%8B%9C%EC%9E%A5">서문야시장</a>에서 팀별로 사 먹습니다. 12월까지 토요일 19:00–23:30에 합니다.' }, note: BOK, leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '20:40', k: 'sansu', title: '산수촌 입실', alt: { shut: '숙소로 야식 배달이 안 되면 장보는 팀이 <a href="https://map.kakao.com/?q=%ED%8F%89%ED%99%94%EC%8B%9C%EC%9E%A5%20%EB%8B%AD%EB%98%A5%EC%A7%91%EA%B3%A8%EB%AA%A9">평화시장 닭똥집골목</a>에서 포장해 옵니다.' }, note: IN, leg: { m: 'taxi', txt: '택시 약 35분' } },
      { d: 1, t: '21:00', k: 'sansu', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '09:00', k: 'sansu', title: '정리 · 퇴실', alt: { more: '일찍 일어난 사람끼리 <a href="https://map.kakao.com/?q=%EB%8C%80%EA%B5%AC%EB%8F%84%EB%8F%99%EC%B8%A1%EB%B0%B1%EB%82%98%EB%AC%B4%EC%88%B2">도동 측백나무숲</a>에 다녀옵니다. 숙소에서 걸어서 몇 분입니다.' }, note: '버스 시간 때문에 꼭 지켜야 하는 시간' },
      { d: 2, t: '09:30', k: 'palgong', title: '팔공산 케이블카', alt: { more: '근처 <a href="https://map.kakao.com/?q=%EB%8F%99%ED%99%94%EC%82%AC%20%EB%8C%80%EA%B5%AC">동화사</a>는 넓어서 시간이 모자랍니다. 산 위에서 더 쉬고 10:40 택시를 지킵니다.', shut: '도착해서 멈춘 걸 알았으면 가까운 <a href="https://map.kakao.com/?q=%EB%8F%99%ED%99%94%EC%82%AC%20%EB%8C%80%EA%B5%AC">동화사</a>로 갑니다. 9시부터 하고 무료입니다. 출발 전에 알았으면 <a href="https://map.kakao.com/?q=%EC%98%81%EB%82%A8%EC%A0%9C%EC%9D%BC%EA%B4%80">영남제일관</a>과 <a href="https://map.kakao.com/?q=%EB%8F%99%EC%B4%8C%EC%9C%A0%EC%9B%90%EC%A7%80">동촌유원지</a> 강변으로 갑니다.' }, note: '첫 운행에 맞춰 도착 · 산 위 전망과 산책 · 10:40에는 택시 타기', leg: { m: 'taxi', txt: '택시 30분' } },
      { d: 2, t: '11:20', k: 'noodle', title: '점심: 누른국수와 고디탕', alt: { more: '11시 전에 내려왔으면 오는 길에 <a href="https://map.kakao.com/?q=%EC%95%84%EC%96%91%EA%B8%B0%EC%B0%BB%EA%B8%B8">아양기찻길</a>에 들릅니다.', shut: '자리가 없거나 문을 닫았으면 지하철로 한 정거장인 <a href="https://map.kakao.com/?q=%EB%8C%80%EA%B5%AC%EC%8B%A0%EC%84%B8%EA%B3%84">대구신세계</a> 식당가에서 간단히 먹습니다. 12:10 집합은 그대로입니다.' }, note: '고향집칼국수 · 메뉴는 미리 주문 · 11:55에 나오기', leg: { m: 'taxi', txt: '택시 40분' } },
      { d: 2, t: '12:10', k: 'dongdaegu', title: '동대구 터미널 집합 · 해산', note: '12:30 서울행 고속버스 · 터미널은 동대구역 바로 옆', leg: { m: 'sub', r: [S(1, '신천', '동대구')], txt: '1호선 한 정거장, 약 15분' } },
    ] },
  };
  Object.values(COURSES).forEach(c => c.stops.forEach((s, i) => { s.n = i + 1; }));

  const css = getComputedStyle(document.body);
  const COL = { 1: css.getPropertyValue('--day1').trim() || '#2457c5', 2: css.getPropertyValue('--day2').trim() || '#0d8a68' };

  const map = L.map('map', { scrollWheelZoom: false, zoomSnap: 0.5 });
  // 말풍선 안의 안내를 펼치면 위가 잘리지 않게 지도를 옮긴다
  map.on('popupopen', e => {
    const el = e.popup.getElement(), d = el.querySelector('details');
    if (d) d.addEventListener('toggle', () => {
      const top = el.getBoundingClientRect().top - map.getContainer().getBoundingClientRect().top;
      if (d.open && top < 10) map.panBy([0, top - 10]);
    });
  });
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
    const parts = ['.g-where', '.g-talk', '.deflist', '.g-tip'].map(sel => card.querySelector(sel)).filter(Boolean).map(e => e.outerHTML).join('');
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
      const guide = guideHTML(s.g || P[s.k].g);
      const m = L.marker([lat - shift * 0.4, lng + shift], {
        icon: L.divIcon({ className: '', html: `<div class="pin d${s.d}" data-n="${s.n}">${s.n}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] }),
        riseOnHover: true, title: `${s.n}. ${s.title}`,
      }).bindPopup(`<b>${s.n}. ${s.title}</b><span class="t">${s.d}일차 ${s.t}</span><br>${s.note}<br><small>${P[s.k].name}${P[s.k].approx ? ' (대략 위치)' : ''}</small>${guide}`, { maxWidth: Math.min(340, map.getSize().x - 60) }).addTo(g[s.d]);
      m.on('click', () => mark(s.n, false));
      markers[id + '-' + s.n] = m;
    });
    groups[id] = g;
  });

  // 요약 + 타임라인
  const plan = document.getElementById('plan');
  Object.entries(COURSES).forEach(([id, c]) => {
    const box = document.createElement('div');
    box.className = 'timeline'; box.dataset.course = id;
    let html = '';
    [1, 2].forEach(d => {
      html += `<p class="tl-day">${d === 1 ? '2026. 12. 26 (토) · 1일차' : '2026. 12. 27 (일) · 2일차'}</p>`;
      c.stops.filter(s => s.d === d).forEach(s => {
        const tag = s.leg ? `<span class="tag ${s.leg.m === 'sub' ? 'tag-sub' : s.leg.m === 'taxi' ? 'tag-both' : 'tag-local'}">${s.leg.txt}</span>` : '';
        const more = guideHTML(s.g || P[s.k].g);
        const alt = s.alt ? `<dl class="tl-alt">${s.alt.more ? `<div><dt>시간이 남으면</dt><dd>${s.alt.more}</dd></div>` : ''}${s.alt.shut ? `<div><dt>못 가게 되면</dt><dd>${s.alt.shut}</dd></div>` : ''}</dl>` : '';
        html += `<article class="tl-item" data-n="${s.n}"><div class="tl-when"><time class="tl-time">${s.t}</time></div><div class="tl-body"><div class="tl-head"><h3 class="tl-title"><span class="num-badge d${s.d}">${s.n}</span>${s.title}</h3>${tag}</div><div class="tl-content"><p>${s.note}</p>${alt}${more}</div></div></article>`;
      });
    });
    box.innerHTML = html;
    plan.appendChild(box);
  });

  const cur = 'C'; let day = 'all';
  function render() {
    Object.entries(groups).forEach(([id, g]) => [1, 2].forEach(d => {
      const on = id === cur && (day === 'all' || +day === d);
      if (on) map.addLayer(g[d]); else map.removeLayer(g[d]);
    }));
    const c = COURSES[cur];
    document.querySelectorAll('.stay-pin').forEach(p => p.classList.toggle('on', p.dataset.stay === c.stay));
    document.querySelectorAll('#plan .timeline').forEach(t => { t.hidden = t.dataset.course !== cur; });
    document.querySelectorAll('[data-day]').forEach(b => b.setAttribute('aria-pressed', b.dataset.day === day));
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
  document.querySelectorAll('[data-day]').forEach(b => b.addEventListener('click', () => { day = b.dataset.day; render(); }));
  render();
})();
