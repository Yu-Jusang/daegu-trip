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
    nana:      { ll: [35.86900, 128.60350], name: '숙소 · 동성로 나나 (대구 중구 동인동2가 223)', approx: true },
    boeing:    { ll: [35.89300, 128.64700], name: '숙소 · 대구공항 보잉 (대구 동구 지저동 767-2)', approx: true },
    eco:       { ll: [35.89350, 128.60750], name: '숙소 · 경북대 에코 (대구 북구 산격동 1498-55)', approx: true },
    bisan:     { ll: [35.88650, 128.56000], name: '숙소 · 비산 호텔 오늘 (대구 서구 비산동 1825)', approx: true },
    lunch:     { ll: [35.86800, 128.59500], name: '반월당 · 중앙로 · 동성로 일대', approx: true, g: 'g-lunch' },
    geundae:   { ll: [35.86794, 128.58784], name: '근대골목 (계산성당)', g: 'g-geundae' },
    spark:     { ll: [35.86880, 128.59560], name: '동성로 스파크', approx: true, g: 'g-spark' },
    dongseong: { ll: [35.86837, 128.59478], name: '동성로', g: 'g-spark' },
    hyundai:   { ll: [35.86500, 128.59200], name: '더현대 대구 (반월당)', approx: true, g: 'g-spark' },
    apsan:     { ll: [35.82433, 128.58699], name: '앞산 케이블카 승강장', g: 'g-apsan' },
    anjirang:  { ll: [35.83700, 128.57620], name: '안지랑 곱창골목', approx: true, g: 'g-anjirang' },
    seomun:    { ll: [35.86943, 128.58070], name: '서문시장', g: 'g-seomun' },
    gamyeong:  { ll: [35.87226, 128.59204], name: '경상감영공원 · 대구근대역사관', g: 'g-gamyeong' },
    jjim:      { ll: [35.86970, 128.60500], name: '동인동 찜갈비 골목', approx: true, g: 'g-jjim' },
    gukchae:   { ll: [35.86869, 128.60195], name: '국채보상운동기념공원', g: 'g-gukchae' },
    gyodong:   { ll: [35.87450, 128.59850], name: '교동시장 (대구역 앞)', approx: true, g: 'g-gyodong' },
    dalseong:  { ll: [35.87410, 128.57783], name: '달성공원', g: 'g-dalseong' },
    suseong:   { ll: [35.82727, 128.61793], name: '수성못', g: 'g-suseong' },
    deuran:    { ll: [35.83700, 128.62300], name: '들안길 먹거리타운', approx: true, g: 'g-suseong' },
    dongchonmak: { ll: [35.88650, 128.64800], name: '동촌 · 아양교 일대 치킨집', approx: true, g: 'g-dongchon' },
    pyeonghwa: { ll: [35.88050, 128.63100], name: '평화시장 닭똥집골목 (동대구역 근처)', approx: true, g: 'g-pyeonghwa' },
    ayang:     { ll: [35.88650, 128.64200], name: '아양기찻길', approx: true, g: 'g-ayang' },
    dongchon:  { ll: [35.88300, 128.65300], name: '동촌유원지', approx: true, g: 'g-dongchon' },
    knu:       { ll: [35.89244, 128.60924], name: '경북대 북문', g: 'g-knu' },
    chilseong: { ll: [35.87700, 128.60400], name: '칠성시장', approx: true, g: 'g-chilseong' },
    park228:   { ll: [35.86930, 128.59830], name: '2.28기념중앙공원', approx: true, g: 'g-park228' },
    suseongcafe: { ll: [35.82900, 128.62100], name: '수성못 호숫가 카페거리', approx: true, g: 'g-suseong' },
  };

  const LUNCH = '따로국밥 · 납작만두 · 찜갈비 · 중화비빔밥 중 그날 기분대로';
  const JJIM = '1순위 낙영찜갈비 · 대안 벙글벙글찜갈비 · 산호찜갈비 (한 골목)';
  const LUNCH2 = '따로국밥 · 납작만두 · 중화비빔밥 · 누른국수 중 그날 기분대로';
  const NIGHT = '레크리에이션 → 야식 배달(치킨 · 떡볶이) → 술자리, 새벽 2시 무렵까지';
  const GEUNDAE = '청라언덕 · 3·1만세운동길 · 계산성당 · 이상화·서상돈 고택 · 약령시';
  const SPARK = '옥상 관람차 · 오락실, 동성로 구경';
  const S = (l, a, b) => [l, a, b];

  // leg.m: sub | walk | taxi · leg.r: 지하철 구간 [[호선, 탄 역, 내린 역], ...]
  const COURSES = {
    A: { label: '코스 A · 시내 + 앞산 야경', stay: 'nana', summary: '근대골목 · 동성로 · 앞산 전망대 야경 · 동인동 찜갈비. 대구 첫 방문에 가장 무난합니다.', stops: [
      { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: '바로 1호선' },
      { d: 1, t: '12:30', k: 'nana', title: '숙소 프런트에 짐 맡기기', note: '사전에 전화로 부탁', leg: { m: 'sub', r: [S(1, '동대구', '칠성시장')], txt: '1호선 2정거장 + 도보' } },
      { d: 1, t: '13:00', k: 'lunch', title: '점심: 대구 음식 (택 1)', note: LUNCH2, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '14:00', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '15:30', k: 'spark', title: '동성로 · 동성로 스파크', note: SPARK, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '16:30', k: 'apsan', title: '앞산 케이블카 · 전망대', note: '일몰 17:20 무렵 → 야경', leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 1, t: '18:30', k: 'jjim', title: '저녁: 동인동 찜갈비', note: '1순위 낙영찜갈비 · 대안 벙글벙글찜갈비 · 산호찜갈비 (한 골목)', leg: { m: 'sub', r: [S(1, '현충로', '중앙로')], txt: '택시로 현충로역 + 1호선 약 15분 + 도보' } },
      { d: 1, t: '20:00', k: 'nana', title: '숙소 입실 · 장보기', note: '입실 20:00, 근처 편의점에서 술 · 간식', leg: { m: 'walk', txt: '도보 5분' } },
      { d: 1, t: '20:30', k: 'nana', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '11:30', k: 'nana', title: '퇴실', note: '퇴실 시간은 숙소에 확인' },
      { d: 2, t: '12:00', k: 'dongseong', title: '동성로 브런치 · 해장', note: '따로국밥도 좋음', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 2, t: '13:00', k: 'dongseong', title: '볼링 · 방탈출 팀 대결', note: '6 대 6' },
      { d: 2, t: '14:30', k: 'dongdaegu', title: '동대구역 해산', note: '기념품: 삼송빵집', leg: { m: 'sub', r: [S(1, '중앙로', '동대구')], txt: '1호선 4정거장' } },
    ] },
    B: { label: '코스 B · 걸어서 도는 구도심 시장', stay: 'nana', summary: '서문시장 · 근대골목 · 경상감영공원 · 동인동 찜갈비 · 교동시장. 첫날 짐 맡긴 뒤로는 거의 걸어서 다닙니다.', stops: [
      { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: '바로 1호선' },
      { d: 1, t: '12:30', k: 'nana', title: '숙소 프런트에 짐 맡기기', note: '사전에 전화로 부탁', leg: { m: 'sub', r: [S(1, '동대구', '칠성시장')], txt: '1호선 2정거장 + 도보' } },
      { d: 1, t: '13:00', k: 'seomun', title: '점심: 서문시장', note: '칼국수 · 납작만두 · 씨앗호떡, 시장 구경', leg: { m: 'taxi', txt: '택시 10분' } },
      { d: 1, t: '14:15', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '15:45', k: 'gamyeong', title: '경상감영공원 · 대구근대역사관', note: '조선 경상도 관청 터와 근대 대구 전시', leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '16:45', k: 'spark', title: '동성로 · 동성로 스파크', note: SPARK, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '18:30', k: 'jjim', title: '저녁: 동인동 찜갈비', note: '1순위 낙영찜갈비 · 대안 벙글벙글찜갈비 · 산호찜갈비 (한 골목)', leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '20:00', k: 'nana', title: '숙소 입실 · 장보기', note: '입실 20:00', leg: { m: 'walk', txt: '도보 5분' } },
      { d: 1, t: '20:30', k: 'nana', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '11:30', k: 'nana', title: '퇴실', note: '퇴실 시간은 숙소에 확인' },
      { d: 2, t: '11:45', k: 'gukchae', title: '국채보상운동기념공원 산책', note: '숙소 바로 옆 공원', leg: { m: 'walk', txt: '도보 3분' } },
      { d: 2, t: '12:30', k: 'gyodong', title: '교동시장 · 해장', note: '따로국밥 · 시장 먹거리', leg: { m: 'walk', txt: '도보 15분' } },
      { d: 2, t: '14:30', k: 'dongdaegu', title: '동대구역 해산', note: '기념품: 삼송빵집', leg: { m: 'sub', r: [S(1, '대구', '동대구')], txt: '1호선 3정거장' } },
    ] },
    C: { label: '코스 C · 시내 + 수성못', stay: 'nana', summary: '근대골목 · 동성로 · 수성못 호숫가 · 들안길 복어불고기. 앞산 대신 호수 산책과 먹거리 거리.', stops: [
      { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: '바로 1호선' },
      { d: 1, t: '12:30', k: 'nana', title: '숙소 프런트에 짐 맡기기', note: '사전에 전화로 부탁', leg: { m: 'sub', r: [S(1, '동대구', '칠성시장')], txt: '1호선 2정거장 + 도보' } },
      { d: 1, t: '13:00', k: 'lunch', title: '점심: 대구 음식 (택 1)', note: LUNCH, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '14:00', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '15:15', k: 'spark', title: '동성로 · 동성로 스파크', note: SPARK, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '16:30', k: 'suseong', title: '수성못 산책 · 호숫가 카페', note: '해 질 무렵 호수 산책', leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 1, t: '18:30', k: 'deuran', title: '저녁: 들안길 복어불고기', note: '1순위 미성복어불고기 들안길 본점 · 대안 센복국', leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '20:00', k: 'nana', title: '숙소 입실 · 장보기', note: '입실 20:00', leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 1, t: '20:30', k: 'nana', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '11:30', k: 'nana', title: '퇴실', note: '퇴실 시간은 숙소에 확인' },
      { d: 2, t: '12:00', k: 'hyundai', title: '더현대 대구 · 반월당 브런치', note: '식당가 · 팝업 매장', leg: { m: 'walk', txt: '도보 15분' } },
      { d: 2, t: '13:00', k: 'dongseong', title: '볼링 · 방탈출 팀 대결', note: '6 대 6', leg: { m: 'walk', txt: '도보 5분' } },
      { d: 2, t: '14:30', k: 'dongdaegu', title: '동대구역 해산', note: '기념품: 삼송빵집', leg: { m: 'sub', r: [S(1, '반월당', '동대구')], txt: '1호선 5정거장' } },
    ] },
    D: { label: '코스 D · 시내 + 금호강 동쪽', stay: 'boeing', summary: '낮엔 시내, 저녁은 동대구역 옆 평화시장 닭똥집 · 치맥, 둘째 날은 아양기찻길 · 동촌. 숙소를 지금 바로 예약할 수 있습니다.', stops: [
      { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착 · 짐 맡기기', note: '역 보관함이나 짐 보관 앱 (숙소가 반대 방향)' },
      { d: 1, t: '12:30', k: 'lunch', title: '점심: 대구 음식 (택 1)', note: LUNCH, leg: { m: 'sub', r: [S(1, '동대구', '중앙로')], txt: '1호선 4정거장' } },
      { d: 1, t: '14:00', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '15:30', k: 'spark', title: '동성로 · 동성로 스파크', note: SPARK, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '16:30', k: 'dongseong', title: '동성로 카페 · 쇼핑', note: '더현대 대구도 가까움', leg: { m: 'walk', txt: '도보' } },
      { d: 1, t: '17:30', k: 'pyeonghwa', title: '저녁: 평화시장 닭똥집 · 치맥', note: '1순위 삼아통닭 · 대안 꼬꼬하우스 · 고인돌 (한 골목)', leg: { m: 'sub', r: [S(1, '중앙로', '동대구')], txt: '1호선 4정거장 + 도보 10분' } },
      { d: 1, t: '19:00', k: 'dongdaegu', title: '동대구역에서 짐 찾기', note: '', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '19:30', k: 'boeing', title: '숙소 입실 · 장보기', note: '입실 18:00', leg: { m: 'sub', r: [S(1, '동대구', '아양교')], txt: '1호선 2정거장 + 택시 5분' } },
      { d: 1, t: '20:00', k: 'boeing', title: '숙소의 밤', note: '레크리에이션 → 야식 배달(떡볶이 · 납작만두) → 술자리, 새벽 2시 무렵까지' },
      { d: 2, t: '11:30', k: 'boeing', title: '퇴실', note: '퇴실 12:00' },
      { d: 2, t: '12:00', k: 'ayang', title: '아양기찻길 카페', note: '옛 철교를 고친 강변 카페 · 전망', leg: { m: 'taxi', txt: '택시 5분' } },
      { d: 2, t: '13:00', k: 'dongchon', title: '동촌유원지 산책 · 점심', note: '금호강변', leg: { m: 'walk', txt: '도보 15분' } },
      { d: 2, t: '14:30', k: 'dongdaegu', title: '동대구역 해산', note: '기념품: 삼송빵집', leg: { m: 'sub', r: [S(1, '동촌', '동대구')], txt: '1호선 3정거장' } },
    ] },
    E: { label: '코스 E · 시내 + 대학가', stay: 'eco', summary: '코스 A와 낮 일정이 같고, 숙소와 둘째 날이 경북대 · 칠성시장 쪽입니다. 숙소 오갈 때 택시를 탑니다.', stops: [
      { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: '택시 4대로 나눠 타기' },
      { d: 1, t: '12:30', k: 'eco', title: '숙소 프런트에 짐 맡기기', note: '사전에 전화로 부탁', leg: { m: 'taxi', txt: '택시 10분' } },
      { d: 1, t: '13:00', k: 'lunch', title: '점심: 대구 음식 (택 1)', note: LUNCH2, leg: { m: 'taxi', txt: '택시 10분' } },
      { d: 1, t: '14:00', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '15:30', k: 'spark', title: '동성로 · 동성로 스파크', note: SPARK, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '16:30', k: 'apsan', title: '앞산 케이블카 · 전망대', note: '일몰 17:20 무렵 → 야경', leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 1, t: '18:30', k: 'jjim', title: '저녁: 동인동 찜갈비', note: '1순위 낙영찜갈비 · 대안 벙글벙글찜갈비 · 산호찜갈비 (한 골목)', leg: { m: 'sub', r: [S(1, '현충로', '중앙로')], txt: '택시로 현충로역 + 1호선 약 15분 + 도보' } },
      { d: 1, t: '20:00', k: 'eco', title: '숙소 입실 · 장보기', note: '입실 19:00', leg: { m: 'taxi', txt: '택시 10분, 오는 길에 장보기' } },
      { d: 1, t: '20:00', k: 'eco', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '11:30', k: 'eco', title: '퇴실', note: '퇴실 시간은 숙소에 확인' },
      { d: 2, t: '12:00', k: 'knu', title: '경북대 북문 브런치 · 캠퍼스 산책', note: '대학가 맛집', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 2, t: '13:30', k: 'chilseong', title: '칠성시장 구경', note: '시장 간식', leg: { m: 'taxi', txt: '택시 5분' } },
      { d: 2, t: '14:30', k: 'dongdaegu', title: '동대구역 해산', note: '기념품: 삼송빵집', leg: { m: 'sub', r: [S(1, '칠성시장', '동대구')], txt: '1호선 2정거장' } },
    ] },
    F: { label: '코스 F · 서쪽 시장 (3호선)', stay: 'bisan', summary: '서쪽 숙소에서 3호선 모노레일로 서문시장 · 달성공원을 오갑니다. 3호선은 지상으로 달려 창밖 구경이 됩니다.', stops: [
      { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: '1호선 → 명덕에서 3호선' },
      { d: 1, t: '12:45', k: 'bisan', title: '숙소 프런트에 짐 맡기기', note: '사전에 전화로 부탁', leg: { m: 'sub', r: [S(1, '동대구', '명덕'), S(3, '명덕', '만평')], txt: '1호선 → 명덕 환승 → 3호선, 약 35분 + 도보' } },
      { d: 1, t: '13:30', k: 'seomun', title: '점심: 서문시장', note: '칼국수 · 납작만두 · 씨앗호떡, 시장 구경', leg: { m: 'sub', r: [S(3, '만평', '서문시장')], txt: '3호선 4정거장' } },
      { d: 1, t: '14:45', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '16:15', k: 'spark', title: '동성로 · 동성로 스파크', note: SPARK, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '18:00', k: 'jjim', title: '저녁: 동인동 찜갈비', note: '1순위 낙영찜갈비 · 대안 벙글벙글찜갈비 · 산호찜갈비 (한 골목)', leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '19:45', k: 'bisan', title: '숙소 입실 · 장보기', note: '입실 18:00', leg: { m: 'taxi', txt: '택시 20분, 오는 길에 장보기' } },
      { d: 1, t: '20:00', k: 'bisan', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '11:30', k: 'bisan', title: '퇴실', note: '퇴실 12:00' },
      { d: 2, t: '12:00', k: 'dalseong', title: '달성공원 산책', note: '대구에서 가장 오래된 공원', leg: { m: 'sub', r: [S(3, '만평', '달성공원')], txt: '3호선 5정거장' } },
      { d: 2, t: '12:45', k: 'seomun', title: '서문시장 점심 · 해장', note: '첫날 못 먹은 것', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 2, t: '14:30', k: 'dongdaegu', title: '동대구역 해산', note: '기념품: 삼송빵집', leg: { m: 'sub', r: [S(3, '서문시장', '명덕'), S(1, '명덕', '동대구')], txt: '3호선 → 명덕 환승 → 1호선, 약 30분' } },
    ] },
    G: { label: '코스 G · 동성로 한가운데', stay: 'nana', summary: '근대골목 · 더현대 · 동성로 스파크 관람차 일몰 · 동인동 찜갈비 · 2.28공원. 택시 없이 걸어서 다니는 시내 중심 코스입니다.', stops: [
      { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: '바로 1호선' },
      { d: 1, t: '12:30', k: 'nana', title: '숙소 프런트에 짐 맡기기', note: '사전에 전화로 부탁', leg: { m: 'sub', r: [S(1, '동대구', '칠성시장')], txt: '1호선 2정거장 + 도보' } },
      { d: 1, t: '13:00', k: 'gyodong', title: '점심: 교동시장', note: '따로국밥 · 납작만두 · 시장 먹거리', leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '14:00', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '15:30', k: 'hyundai', title: '더현대 대구 구경', note: '팝업 매장 · 쉬는 시간', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '16:45', k: 'spark', title: '동성로 스파크 관람차 일몰', note: '해 지는 17:20 무렵 관람차에서 동성로 내려다보기 · 오락실', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '18:15', k: 'jjim', title: '저녁: 동인동 찜갈비', note: JJIM, leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '19:45', k: 'nana', title: '숙소 입실 · 장보기', note: '입실 20:00', leg: { m: 'walk', txt: '도보 5분' } },
      { d: 1, t: '20:00', k: 'nana', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '11:30', k: 'nana', title: '퇴실', note: '퇴실 시간은 숙소에 확인' },
      { d: 2, t: '11:45', k: 'park228', title: '2.28기념중앙공원 산책', note: '동성로 한가운데 공원', leg: { m: 'walk', txt: '도보 10분' } },
      { d: 2, t: '12:15', k: 'dongseong', title: '동성로 해장 · 브런치', note: '따로국밥 · 카페', leg: { m: 'walk', txt: '도보 5분' } },
      { d: 2, t: '13:15', k: 'dongseong', title: '볼링 · 방탈출 팀 대결', note: '6 대 6' },
      { d: 2, t: '14:30', k: 'dongdaegu', title: '동대구역 해산', note: '기념품: 삼송빵집', leg: { m: 'sub', r: [S(1, '중앙로', '동대구')], txt: '1호선 4정거장' } },
    ] },
    H: { label: '코스 H · 시내 + 수성못 아침', stay: 'nana', summary: '첫날은 서문시장 · 근대골목 · 동성로 · 찜갈비, 둘째 날 아침은 수성못 호숫가 브런치와 산책. 수성못을 밝을 때 봅니다.', stops: [
      { d: 1, t: '12:00', k: 'dongdaegu', title: '동대구역 도착', note: '바로 1호선' },
      { d: 1, t: '12:30', k: 'nana', title: '숙소 프런트에 짐 맡기기', note: '사전에 전화로 부탁', leg: { m: 'sub', r: [S(1, '동대구', '칠성시장')], txt: '1호선 2정거장 + 도보' } },
      { d: 1, t: '13:00', k: 'seomun', title: '점심: 서문시장', note: '칼국수 · 납작만두 · 씨앗호떡, 시장 구경', leg: { m: 'taxi', txt: '택시 10분' } },
      { d: 1, t: '14:15', k: 'geundae', title: '근대골목', note: GEUNDAE, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '15:45', k: 'spark', title: '동성로 · 동성로 스파크', note: SPARK, leg: { m: 'walk', txt: '도보 10분' } },
      { d: 1, t: '18:00', k: 'jjim', title: '저녁: 동인동 찜갈비', note: JJIM, leg: { m: 'walk', txt: '도보 15분' } },
      { d: 1, t: '19:45', k: 'nana', title: '숙소 입실 · 장보기', note: '입실 20:00', leg: { m: 'walk', txt: '도보 5분' } },
      { d: 1, t: '20:00', k: 'nana', title: '숙소의 밤', note: NIGHT },
      { d: 2, t: '11:00', k: 'nana', title: '퇴실', note: '조금 일찍 나서기' },
      { d: 2, t: '11:30', k: 'suseongcafe', title: '수성못 호숫가 브런치', note: '호수가 보이는 카페 · 식당', leg: { m: 'taxi', txt: '택시 15분' } },
      { d: 2, t: '12:45', k: 'suseong', title: '수성못 한 바퀴 산책', note: '둘레 산책로, 해장 겸 걷기', leg: { m: 'walk', txt: '도보' } },
      { d: 2, t: '14:30', k: 'dongdaegu', title: '동대구역 해산', note: '기념품: 삼송빵집', leg: { m: 'taxi', txt: '택시 20분 (또는 3호선 → 명덕 환승 → 1호선)' } },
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

  // 숙소 4곳은 항상 표시, 선택한 코스의 숙소만 진하게
  const STAYS = { nana: '동성로 나나', boeing: '대구공항 보잉', eco: '경북대 에코', bisan: '비산 호텔 오늘' };
  Object.entries(STAYS).forEach(([k, label]) => {
    L.marker(P[k].ll, { icon: L.divIcon({ className: '', html: `<div class="stay-pin" data-stay="${k}">${label}</div>`, iconSize: [96, 24], iconAnchor: [48, 36] }), zIndexOffset: 500 })
      .bindPopup(`<b>${P[k].name}</b><small>대략 위치 · 정확한 위치는 숙소 후보 표의 지도 링크로 확인</small>`).addTo(map);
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
