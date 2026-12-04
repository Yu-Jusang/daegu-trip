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
    dongseong: { ll: [35.86837, 128.59478], name: '동성로', g: 'g-spark' },
    hyundai:   { ll: [35.86500, 128.59200], name: '더현대 대구 (반월당)', approx: true, g: 'g-spark' },
    seomun:    { ll: [35.86943, 128.58070], name: '서문시장', g: 'g-seomun' },
    gamyeong:  { ll: [35.87226, 128.59204], name: '경상감영공원 · 대구근대역사관', g: 'g-gamyeong' },
    jjim:      { ll: [35.86970, 128.60500], name: '동인동 찜갈비 골목', approx: true, g: 'g-jjim' },
    gyodong:   { ll: [35.87450, 128.59850], name: '교동시장 (대구역 앞)', approx: true, g: 'g-gyodong' },
    suseong:   { ll: [35.82727, 128.61793], name: '수성못', g: 'g-suseong' },
    deuran:    { ll: [35.83700, 128.62300], name: '들안길 먹거리타운', approx: true, g: 'g-suseong' },
    pyeonghwa: { ll: [35.88050, 128.63100], name: '평화시장 닭똥집골목 (동대구역 근처)', approx: true, g: 'g-pyeonghwa' },
    ayang:     { ll: [35.88650, 128.64200], name: '아양기찻길', approx: true, g: 'g-ayang' },
    dongchon:  { ll: [35.88300, 128.65300], name: '동촌유원지', approx: true, g: 'g-dongchon' },
    cheukbaek: { ll: [35.92220, 128.66280], name: '도동 측백나무숲', approx: true, g: 'g-cheukbaek' },
    bullo:     { ll: [35.90850, 128.64400], name: '불로동 고분군', approx: true, g: 'g-bullo' },
    palgong:   { ll: [35.99083, 128.69482], name: '팔공산 케이블카 승강장', g: 'g-palgong' },
    donghwa:   { ll: [35.99271, 128.70471], name: '동화사', g: 'g-palgong' },
  };

  const LUNCH = '따로국밥 · 납작만두 · 찜갈비 · 중화비빔밥 중 그날 기분대로';
  const JJIM = '1순위 낙영찜갈비 · 대안 벙글벙글찜갈비 · 산호찜갈비 (한 골목)';
  const DDONG = '1순위 삼아통닭 · 대안 꼬꼬하우스 · 고인돌 (한 골목)';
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
    A: { label: '코스 A · 시내 + 닭똥집', stay: 'sansu', summary: '교동시장 · 근대골목 · 더현대 · 스파크 관람차 일몰 · 평화시장 닭똥집. 저녁을 동대구역 옆에서 먹어 짐 찾기까지 동선이 가장 짧습니다.', stops: [
      { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: BAG },
      { d: 1, t: '12:30', k: 'gyodong', title: '점심: 교동시장', note: '따로국밥 · 납작만두 · 시장 먹거리', leg: { m: 'sub', r: [S(1, '동대구', '대구')], txt: '1호선 3정거장 + 도보' } },
      { d: 1, t: '13:40', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 20분' } },
      { d: 1, t: '15:20', k: 'hyundai', title: '더현대 대구 · 동성로 구경', note: '쉬어 가기 · 카페', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '16:45', k: 'spark', title: '동성로 스파크 관람차 일몰', note: '해 지는 17:20 무렵 · 오락실', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '17:40', k: 'pyeonghwa', title: '저녁: 평화시장 닭똥집 · 치맥', note: DDONG, leg: { m: 'sub', r: [S(1, '중앙로', '동대구')], txt: '1호선 4정거장 + 도보 10분' } },
      { d: 1, t: '19:15', k: 'dongdaegu', title: '동대구역에서 짐 찾기', note: PICK, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '19:45', k: 'sansu', title: '산수촌 입실', note: IN, leg: { m: 'taxi', txt: '택시 약 20분' } },
      { d: 1, t: '20:15', k: 'sansu', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '10:30', k: 'sansu', title: '정리 · 퇴실', note: '퇴실 시간은 숙소와 확인' },
      { d: 2, t: '11:00', k: 'cheukbaek', title: '도동 측백나무숲 산책', note: '천연기념물 제1호, 숙소 바로 근처', leg: { m: 'walk', txt: '도보 5분' } },
      { d: 2, t: '11:40', k: 'dongchon', title: '동촌유원지 해장 브런치', note: '금호강변 식당 · 카페', leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 2, t: '13:00', k: 'ayang', title: '아양기찻길 산책', note: '옛 철교 위 카페 · 금호강 전망', leg: { m: 'walk', txt: '도보 15분' } },
      { d: 2, t: '14:00', k: 'dongdaegu', title: '동대구역 해산 (14:30)', note: '기념품: 삼송빵집', leg: { m: 'sub', r: [S(1, '아양교', '동대구')], txt: '1호선 2정거장' } },
    ] },
    B: { label: '코스 B · 시장 + 찜갈비 + 팔공산', stay: 'sansu', summary: '서문시장 · 근대골목 · 경상감영공원 · 동인동 찜갈비, 둘째 날은 숙소에서 가까운 팔공산 케이블카와 동화사.', stops: [
      { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: BAG },
      { d: 1, t: '12:40', k: 'seomun', title: '점심: 서문시장', note: '칼국수 · 납작만두 · 씨앗호떡, 시장 구경', leg: { m: 'sub', r: [S(1, '동대구', '명덕'), S(3, '명덕', '서문시장')], txt: '1호선 → 명덕 환승 → 3호선, 약 25분' } },
      { d: 1, t: '14:00', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '15:30', k: 'gamyeong', title: '경상감영공원 · 대구근대역사관', note: '조선 경상도 관청 터와 근대 대구 전시', leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '16:30', k: 'spark', title: '동성로 · 동성로 스파크', note: SPARK, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '18:00', k: 'jjim', title: '저녁: 동인동 찜갈비', note: JJIM, leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '19:30', k: 'dongdaegu', title: '동대구역에서 짐 찾기', note: PICK, leg: { m: 'sub', r: [S(1, '칠성시장', '동대구')], txt: '도보 + 1호선 2정거장' } },
      { d: 1, t: '20:00', k: 'sansu', title: '산수촌 입실', note: IN, leg: { m: 'taxi', txt: '택시 약 20분' } },
      { d: 1, t: '20:30', k: 'sansu', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '10:00', k: 'sansu', title: '정리 · 퇴실', note: '조금 일찍 나서기' },
      { d: 2, t: '10:30', k: 'palgong', title: '팔공산 케이블카', note: '산 위 전망대에서 대구 시내 · 팔공산 능선 조망', leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 2, t: '11:40', k: 'donghwa', title: '동화사 산책', note: '신라 때 세운 절 · 큰 석조 약사여래불', leg: { m: 'walk', txt: '도보 15분' } },
      { d: 2, t: '12:30', k: 'palgong', title: '점심: 팔공산 식당가', note: '산채비빔밥 · 손두부 · 파전', leg: { m: 'walk', txt: '도보 15분' } },
      { d: 2, t: '13:40', k: 'dongdaegu', title: '동대구역 해산 (14:30)', note: '기념품: 삼송빵집', leg: { m: 'taxi', txt: '택시 약 30분' } },
    ] },
    C: { label: '코스 C · 시내 + 수성못 일몰', stay: 'sansu', summary: '반월당 점심 · 근대골목 · 동성로 · 수성못 일몰 · 들안길 복어불고기, 둘째 날은 측백나무숲 · 불로동 고분군 · 아양기찻길.', stops: [
      { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: BAG },
      { d: 1, t: '12:30', k: 'lunch', title: '점심: 대구 음식 (택 1)', note: LUNCH, leg: { m: 'sub', r: [S(1, '동대구', '반월당')], txt: '1호선 5정거장' } },
      { d: 1, t: '13:40', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '15:10', k: 'spark', title: '동성로 · 동성로 스파크', note: SPARK, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '16:30', k: 'suseong', title: '수성못 일몰 산책', note: '해 지는 17:20 무렵 호숫가 한 바퀴', leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 1, t: '18:00', k: 'deuran', title: '저녁: 들안길 복어불고기', note: BOK, leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '19:30', k: 'dongdaegu', title: '동대구역에서 짐 찾기', note: PICK, leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 1, t: '20:00', k: 'sansu', title: '산수촌 입실', note: IN, leg: { m: 'taxi', txt: '택시 약 20분' } },
      { d: 1, t: '20:30', k: 'sansu', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '10:30', k: 'sansu', title: '정리 · 퇴실', note: '퇴실 시간은 숙소와 확인' },
      { d: 2, t: '11:00', k: 'cheukbaek', title: '도동 측백나무숲 산책', note: '천연기념물 제1호, 숙소 바로 근처', leg: { m: 'walk', txt: '도보 5분' } },
      { d: 2, t: '11:30', k: 'bullo', title: '불로동 고분군', note: '삼국 시대 무덤 언덕 산책', leg: { m: 'taxi', txt: '택시 7분' } },
      { d: 2, t: '12:20', k: 'dongchon', title: '동촌유원지 해장 브런치', note: '금호강변 식당 · 카페', leg: { m: 'taxi', txt: '택시 10분' } },
      { d: 2, t: '13:30', k: 'ayang', title: '아양기찻길 산책', note: '옛 철교 위 카페 · 금호강 전망', leg: { m: 'walk', txt: '도보 15분' } },
      { d: 2, t: '14:15', k: 'dongdaegu', title: '동대구역 해산 (14:30)', note: '기념품: 삼송빵집', leg: { m: 'sub', r: [S(1, '아양교', '동대구')], txt: '1호선 2정거장' } },
    ] },
    D: { label: '코스 D · 동성로 놀거리', stay: 'sansu', summary: '교동시장 · 볼링이나 방탈출 팀 대결 · 더현대 · 스파크 관람차 일몰 · 동인동 찜갈비. 걷는 거리가 가장 짧고, 둘째 날은 동대구역에서 브런치.', stops: [
      { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: BAG },
      { d: 1, t: '12:30', k: 'gyodong', title: '점심: 교동시장', note: '따로국밥 · 납작만두 · 시장 먹거리', leg: { m: 'sub', r: [S(1, '동대구', '대구')], txt: '1호선 3정거장 + 도보' } },
      { d: 1, t: '13:30', k: 'dongseong', title: '볼링 · 방탈출 팀 대결', note: '6 대 7 두 팀, 진 팀이 야식 세팅', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '15:30', k: 'hyundai', title: '더현대 대구 구경', note: '팝업 매장 · 쉬는 시간', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '16:45', k: 'spark', title: '동성로 스파크 관람차 일몰', note: '해 지는 17:20 무렵 · 오락실', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '18:00', k: 'jjim', title: '저녁: 동인동 찜갈비', note: JJIM, leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '19:30', k: 'dongdaegu', title: '동대구역에서 짐 찾기', note: PICK, leg: { m: 'sub', r: [S(1, '칠성시장', '동대구')], txt: '도보 + 1호선 2정거장' } },
      { d: 1, t: '20:00', k: 'sansu', title: '산수촌 입실', note: IN, leg: { m: 'taxi', txt: '택시 약 20분' } },
      { d: 1, t: '20:30', k: 'sansu', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '10:30', k: 'sansu', title: '정리 · 퇴실', note: '퇴실 시간은 숙소와 확인' },
      { d: 2, t: '11:00', k: 'cheukbaek', title: '도동 측백나무숲 산책', note: '천연기념물 제1호, 숙소 바로 근처', leg: { m: 'walk', txt: '도보 5분' } },
      { d: 2, t: '11:45', k: 'shinsegae', title: '대구신세계 브런치', note: '식당가에서 해장 · 아쿠아리움은 원하는 사람만 (유료)', leg: { m: 'taxi', txt: '택시 약 20분' } },
      { d: 2, t: '14:00', k: 'dongdaegu', title: '동대구역 해산 (14:30)', note: '기념품: 삼송빵집', leg: { m: 'walk', txt: '연결 통로' } },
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
  const STAYS = { sansu: '숙소 산수촌' };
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
