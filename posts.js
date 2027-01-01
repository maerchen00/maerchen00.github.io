/* 글 정보. 새 글은 맨 위에 한 항목을 추가한다 (최신순).
   썸네일은 thumbs/<id>.jpg (720×450), 사진 출처는 thumbs/CREDITS.md에 적는다 */
window.BLOG = {
  CATS: {"Economics": "경제", "Finance": "금융", "Math": "수학", "Club": "학회 개인보고서"},
  POSTS: [
    { id: "slutsky-lagrangian", cat: "Economics", date: "2026. 11", len: "15분 읽기", url: "posts/economics/slutsky-lagrangian.html", title: "슬러츠키 방정식 ① 라그랑주 승수와 유테 헤시안", desc: "효용극대화의 1계 조건을 전미분해 대체효과와 소득효과를 분리한다. 유테 헤시안에서 슬러츠키 방정식과 대체행렬의 대칭성·음반정치성을 유도하고 수치 예시로 확인한다.", tags: ["미시경제", "슬러츠키", "수식"] },
    { id: "year-end-macro-report", cat: "Club", date: "2026. 11", len: "14쪽", url: "posts/club/year-end-macro-report.html", title: "기말 경기 분석 보고서", desc: "10월 초 함께 정점에 오른 유가와 AI 성장 프리미엄이 11월 초 동반 조정을 받았지만 원인은 달랐다. 두 프리미엄의 조정을 정점·균열·재평가 세 국면으로 추적한다.", tags: ["거시경제", "유가", "보고서"] },
    { id: "portfolio-report", cat: "Club", date: "2026. 9", len: "5쪽", url: "posts/club/portfolio-report.html", title: "개인 포트폴리오 보고서", desc: "10개 자산을 평균-분산 최적화로 배분한다. 비중 상한 25%는 샤프비율을 0.82에서 0.79로 낮추는 데 그치면서 편입 자산을 4개에서 6개로 늘린다.", tags: ["포트폴리오", "평균-분산", "보고서"] },
    { id: "kodex-bank", cat: "Club", date: "2026. 9", len: "21쪽", url: "posts/club/kodex-bank.html", title: "국내 은행주 ETF (KODEX 은행)", desc: "기준금리 재인상에 따른 NIM 확장과 밸류업 제도화를 근거로 KODEX 은행에 매수 의견을 제시하고, 일본 은행주 리레이팅 선례를 어디까지 적용할 수 있는지 검토한다.", tags: ["ETF", "은행주", "보고서"] },
    { id: "yield-curve", cat: "Club", date: "2026. 9", len: "13쪽", url: "posts/club/yield-curve.html", title: "수익률 곡선 분석 및 예측", desc: "미 국채 수익률 곡선의 역전 해소를 세 국면으로 나눠 Chow 검정과 분기점 탐색으로 교차검증한다. 중동 전쟁 이후의 금리 상승은 2~5년물이 주도했다.", tags: ["채권", "금리", "보고서"] },
    { id: "macro-indicators", cat: "Club", date: "2026. 9", len: "12쪽", url: "posts/club/macro-indicators.html", title: "경기지표 분석", desc: "실업률과 CPI는 안정적이지만 그 이면에서 소비와 자본재가 서로 다른 속도로 움직인다. AI 설비투자가 만든 이중속도 국면을 고용·생산·자본시장·소비·물가로 나눠 살핀다.", tags: ["거시경제", "AI 투자", "보고서"] },
    { id: "grid-search", cat: "Finance", date: "2026. 9", len: "9분 읽기", url: "posts/finance/grid-search.html", title: "리밸런싱 파라미터 최적화는 성과를 개선하는가", desc: "세 규칙의 파라미터를 IS에서 최적화해 OS에 그대로 적용한다. 2배·3배 모두에서 최적값이 재현된 규칙은 추세추종뿐이었지만, 정적 재조정을 앞선 쪽은 변동성 기반 규칙이었다.", tags: ["레버리지 ETF", "백테스트", "리밸런싱"] },
    { id: "leverage-rebalancing", cat: "Finance", date: "2026. 8", len: "11분 읽기", url: "posts/finance/leverage-rebalancing.html", title: "레버리지 ETF의 일일 리밸런싱은 최선인가", desc: "일일 재조정을 포함한 7개 규칙을 나스닥100으로 백테스트한다. 변동성에 연동한 규칙은 낙폭과 샤프비율을 개선했지만, 추세추종은 일일 재조정보다 나빴다.", tags: ["레버리지 ETF", "백테스트", "리밸런싱"] },
    { id: "gbm-verification", cat: "Math", date: "2026. 8", len: "10분 읽기", url: "posts/math/gbm-verification.html", title: "기하 브라운 운동은 주가를 얼마나 잘 설명하는가", desc: "GBM의 세 가정을 KO·NVDA·S&amp;P500의 5년치 일간 수익률로 검증한다. 정규성과 변동성의 상수성은 모두 깨졌고, 이탈은 개별 종목보다 지수에서 더 컸다.", tags: ["확률과정", "GBM", "실증"] },
    { id: "volatility-harvesting", cat: "Finance", date: "2025. 7", len: "19분 읽기", url: "posts/finance/volatility-harvesting.html", title: "리밸런싱은 변동성을 수익으로 바꾸는가", desc: "각각은 손실을 내는 두 자산도 상관관계가 낮으면 리밸런싱으로 수익을 낼 수 있다. 그 조건을 분산 드래그와 최적 비중 공식으로 도출하고 닛케이·일본 국채로 확인한다.", tags: ["리밸런싱", "포트폴리오", "수식"] },
    { id: "capm-report", cat: "Finance", date: "2025. 6", len: "19분 읽기", url: "posts/finance/capm-report.html", title: "CAPM은 미래 수익률을 설명하는가", desc: "2018–2022년에 추정한 증권시장선으로 2023–2025년 수익률을 설명한다. 베타는 수익률의 방향을 유의하게 설명했지만, 크기는 과소추정했고 설명력도 19%에 그쳤다.", tags: ["CAPM", "포트폴리오", "실증"] },
    { id: "great-depression", cat: "Economics", date: "2025. 5", len: "12분 읽기", url: "posts/economics/great-depression.html", title: "오스트리아 학파는 대공황을 어떻게 설명하는가", desc: "오스트리아 학파 경기변동이론(ABCT)을 통해 1920년대 신용팽창이 어떻게 대공황의 구조적 원인이 되었는지를 검토한다.", tags: ["대공황", "오스트리아 학파", "경기변동"] },
  ],
  SERIES: [
    { name: "레버리지 ETF 설계", posts: ["leverage-rebalancing", "grid-search"], plan: [] },
    { name: "옵션가격", posts: ["gbm-verification"], plan: ["브라운 운동과 이토 정리", "블랙-숄즈 방정식 유도"] },
    { name: "슬러츠키 방정식", posts: ["slutsky-lagrangian"], plan: ["지출함수와 셰퍼드 보조정리", "주제 미정"] },
  ],
};
