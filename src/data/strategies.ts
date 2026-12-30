export type MarketScope = 'KOSPI' | 'KOSDAQ' | 'KOSPI+KOSDAQ';
export type FactorCategory = '밸류' | '모멘텀' | '퀄리티' | '멀티팩터';

export interface EquityPoint {
  date: string;
  strategy: number;
  benchmark: number;
  drawdown: number;
}

export interface MonthlyReturnRow {
  year: number;
  months: (number | null)[];
  ytd: number;
}

export interface WalkForwardFold {
  period: string;
  inSampleSharpe: number;
  outSampleSharpe: number;
}

export interface TradeLogEntry {
  id: string;
  date: string;
  ticker: string;
  name: string;
  side: '매수' | '매도';
  price: number;
  weight: string;
  returnPct: number | null;
  note: string;
}

export interface QuantStrategy {
  id: string;
  code: string;
  name: string;
  englishName: string;
  market: MarketScope;
  benchmarkName: string;
  category: FactorCategory;
  rebalance: string;
  universeSize: number;
  periodLabel: string;
  updatedAt: string;
  cagr: number;
  benchmarkCagr: number;
  sharpe: number;
  sortino: number;
  calmar: number;
  mdd: number;
  benchmarkMdd: number;
  volatility: number;
  winRate: number;
  alpha: number;
  beta: number;
  profitFactor: number;
  turnoverAnnual: number;
  finalValue10M: number;
  benchmarkFinalValue10M: number;
  downloads: number;
  tags: string[];
  easySummary: {
    headline: string;
    description: string;
    strengths: string[];
    cautions: string[];
    bestFor: string;
  };
  equityCurve: EquityPoint[];
  monthlyHeatmap: MonthlyReturnRow[];
  walkForward: WalkForwardFold[];
  monteCarlo: {
    p5: number;
    p25: number;
    p50: number;
    p75: number;
    p95: number;
    probLoss: number;
  };
  trades: TradeLogEntry[];
}

function buildCurve(
  annualReturnPct: number,
  benchReturnPct: number,
  volScale: number,
  seed: number
): EquityPoint[] {
  const points: EquityPoint[] = [];
  let stratVal = 100;
  let benchVal = 100;
  let peak = 100;

  const totalMonths = 72; // 2020-01 to 2025-12
  const monthlyDrift = Math.pow(1 + annualReturnPct / 100, 1 / 12) - 1;
  const benchDrift = Math.pow(1 + benchReturnPct / 100, 1 / 12) - 1;

  for (let i = 0; i < totalMonths; i++) {
    const year = 2020 + Math.floor(i / 12);
    const month = (i % 12) + 1;
    const date = `${year}-${String(month).padStart(2, '0')}`;

    const wave1 = Math.sin(i * 0.45 + seed * 1.7);
    const wave2 = Math.cos(i * 0.92 + seed * 2.3);
    const shock =
      i === 2 ? -0.11 : i === 4 ? 0.08 : i === 29 ? -0.09 : i === 33 ? -0.06 : i === 55 ? -0.07 : 0;

    if (i > 0) {
      const bRet = benchDrift + wave1 * 0.028 + shock;
      const sRet =
        monthlyDrift +
        wave1 * (0.021 * volScale) +
        wave2 * (0.017 * volScale) +
        shock * (0.68 * volScale);

      benchVal = Math.max(55, benchVal * (1 + bRet));
      stratVal = Math.max(60, stratVal * (1 + sRet));
    }

    if (stratVal > peak) peak = stratVal;
    const drawdown = ((stratVal - peak) / peak) * 100;

    points.push({
      date,
      strategy: Number(stratVal.toFixed(2)),
      benchmark: Number(benchVal.toFixed(2)),
      drawdown: Number(drawdown.toFixed(2)),
    });
  }

  return points;
}

function buildHeatmap(seed: number, drift: number, vol: number): MonthlyReturnRow[] {
  const rows: MonthlyReturnRow[] = [];
  for (let y = 2020; y <= 2025; y++) {
    const months: (number | null)[] = [];
    let comp = 1;
    for (let m = 0; m < 12; m++) {
      const idx = (y - 2020) * 12 + m;
      let val =
        drift +
        Math.sin(idx * 0.7 + seed * 1.3) * vol * 0.75 +
        Math.cos(idx * 1.41 + seed * 0.9) * vol * 0.5;
      if (y === 2020 && m === 2) val -= 8.4;
      if (y === 2020 && m === 3) val += 7.2;
      if (y === 2022 && m === 5) val -= 6.1;
      if (y === 2024 && m === 7) val -= 4.8;
      val = Number(val.toFixed(1));
      months.push(val);
      comp *= 1 + val / 100;
    }
    rows.push({
      year: y,
      months,
      ytd: Number(((comp - 1) * 100).toFixed(1)),
    });
  }
  return rows;
}

export const STRATEGIES: QuantStrategy[] = [
  {
    id: 'kr-magic-lowper',
    code: 'NS-KR-0104',
    name: '코스피 대형주 저PBR·고ROE 가치 조합',
    englishName: 'KOSPI Large-Cap Low PBR High ROE Composite',
    market: 'KOSPI',
    benchmarkName: 'KOSPI 지수',
    category: '밸류',
    rebalance: '분기 리밸런싱',
    universeSize: 200,
    periodLabel: '2010–2025 (15년)',
    updatedAt: '2025-12-26',
    cagr: 18.4,
    benchmarkCagr: 5.8,
    sharpe: 1.24,
    sortino: 1.78,
    calmar: 0.97,
    mdd: -18.9,
    benchmarkMdd: -35.6,
    volatility: 14.8,
    winRate: 62.4,
    alpha: 11.2,
    beta: 0.74,
    profitFactor: 1.94,
    turnoverAnnual: 118,
    finalValue10M: 126400000,
    benchmarkFinalValue10M: 23310000,
    downloads: 1842,
    tags: ['저PBR', '고ROE', '분기리밸런싱', '생존편향제거'],
    easySummary: {
      headline: '이익은 꾸준히 내지만 주가가 저평가된 대형 우량주 20종목을 분기마다 교체합니다.',
      description:
        '코스피 시가총액 상위 200개 기업 중 순자산 대비 주가(PBR)가 낮고 자기자본이익률(ROE)이 높은 상위 20개 종목에 동일 비중으로 투자합니다. 시장 급락기에도 자산 가치가 하방을 지지해 장기 복리 성과가 코스피 지수를 크게 상회했습니다.',
      strengths: [
        '15년 장기 백테스트에서 코스피 지수 대비 연평균 +12.6%p 초과 수익 기록',
        '상장폐지 종목과 거래정지 구간을 반영한 편향 통제 환경에서도 샤프 지수 1.24 유지',
        '분기 1회 리밸런싱으로 연간 회전율 118% 수준, 수수료·거래세 부담이 낮음',
      ],
      cautions: [
        '2차전지·바이오 등 고성장 테마 급등장에서는 단기적으로 지수 대비 소외될 수 있음',
        '금리 급등기 및 경기 침체 초입에는 최대 -18.9% 수준의 낙폭을 감내해야 함',
      ],
      bestFor: '변동성을 낮추고 연 1~4회 관리로 장기 복리를 추구하는 개인 투자자 및 퀀트 리서처',
    },
    equityCurve: buildCurve(18.4, 5.8, 0.9, 1),
    monthlyHeatmap: buildHeatmap(1, 1.5, 4.2),
    walkForward: [
      { period: '2016–2017', inSampleSharpe: 1.32, outSampleSharpe: 1.18 },
      { period: '2018–2019', inSampleSharpe: 1.19, outSampleSharpe: 1.05 },
      { period: '2020–2021', inSampleSharpe: 1.44, outSampleSharpe: 1.35 },
      { period: '2022–2023', inSampleSharpe: 1.16, outSampleSharpe: 1.12 },
      { period: '2024–2025', inSampleSharpe: 1.28, outSampleSharpe: 1.24 },
    ],
    monteCarlo: { p5: 7.4, p25: 13.8, p50: 18.2, p75: 22.9, p95: 28.6, probLoss: 4.1 },
    trades: [
      { id: 'T-9081', date: '2025-11-28', ticker: '005380', name: '현대차', side: '매도', price: 228500, weight: '5.0%', returnPct: 16.4, note: 'PBR 순위 하락 교체' },
      { id: 'T-9082', date: '2025-11-28', ticker: '105560', name: 'KB금융', side: '매수', price: 94200, weight: '5.0%', returnPct: null, note: '분기 리밸런싱 편입' },
      { id: 'T-9083', date: '2025-08-29', ticker: '000270', name: '기아', side: '매도', price: 103800, weight: '5.0%', returnPct: 12.1, note: '정기 리밸런싱 차익' },
      { id: 'T-9084', date: '2025-08-29', ticker: '055550', name: '신한지주', side: '매수', price: 56400, weight: '5.0%', returnPct: null, note: '저PBR 상위 5% 진입' },
      { id: 'T-9085', date: '2025-05-30', ticker: '012330', name: '현대모비스', side: '매도', price: 241000, weight: '5.0%', returnPct: -3.2, note: 'ROE 훼손 기준 이탈' },
      { id: 'T-9086', date: '2025-05-30', ticker: '010950', name: 'S-Oil', side: '매도', price: 68100, weight: '5.0%', returnPct: 8.7, note: '목표 비중 조정' },
    ],
  },
  {
    id: 'kd-earnings-mom',
    code: 'NS-KD-0289',
    name: '코스닥 실적 어닝 서프라이즈 모멘텀',
    englishName: 'KOSDAQ Earnings Surprise Price Momentum',
    market: 'KOSDAQ',
    benchmarkName: 'KOSDAQ 지수',
    category: '모멘텀',
    rebalance: '월간 리밸런싱',
    universeSize: 450,
    periodLabel: '2012–2025 (13년)',
    updatedAt: '2025-12-27',
    cagr: 24.1,
    benchmarkCagr: 4.3,
    sharpe: 1.31,
    sortino: 1.92,
    calmar: 0.91,
    mdd: -26.4,
    benchmarkMdd: -42.8,
    volatility: 19.6,
    winRate: 58.7,
    alpha: 17.8,
    beta: 0.88,
    profitFactor: 2.12,
    turnoverAnnual: 382,
    finalValue10M: 165800000,
    benchmarkFinalValue10M: 17290000,
    downloads: 1419,
    tags: ['어닝서프라이즈', '추세추종', '거래비용반영'],
    easySummary: {
      headline: '증권사 컨센서스보다 영업이익이 크게 늘고 추세가 살아 있는 코스닥 종목에 집중합니다.',
      description:
        '분기 실적 발표 직후 예상치를 15% 이상 웃도는 영업이익을 기록하면서 최근 60일 주가 추세가 상승 중인 코스닥 중소형주 15종목에 분산 투자합니다. 관리종목·환기종목 및 하루 평균 거래대금 10억 원 미만 종목은 자동 제외됩니다.',
      strengths: [
        '실적 발표 기반 팩터로 단순 테마 추종 대비 지속성이 높음',
        '슬리피지 0.25%를 보수적으로 반영한 뒤에도 연복리 24.1% 달성',
        '거래대금 필터를 적용해 실제 매매 체결 가능성을 현실적으로 검증',
      ],
      cautions: [
        '코스닥 시장 전체 급락 시 변동성이 커 최대 낙폭 -26.4% 발생 가능',
        '월간 리밸런싱 특성상 연간 매매 회전율(382%)이 높은 편',
      ],
      bestFor: '높은 변동성을 감내하면서 실적 주도 성장주 알파를 탐색하는 적극적 리서치 팀',
    },
    equityCurve: buildCurve(24.1, 4.3, 1.25, 2),
    monthlyHeatmap: buildHeatmap(2, 1.95, 5.8),
    walkForward: [
      { period: '2016–2017', inSampleSharpe: 1.41, outSampleSharpe: 1.26 },
      { period: '2018–2019', inSampleSharpe: 1.15, outSampleSharpe: 0.98 },
      { period: '2020–2021', inSampleSharpe: 1.62, outSampleSharpe: 1.49 },
      { period: '2022–2023', inSampleSharpe: 1.21, outSampleSharpe: 1.09 },
      { period: '2024–2025', inSampleSharpe: 1.38, outSampleSharpe: 1.31 },
    ],
    monteCarlo: { p5: 8.1, p25: 16.4, p50: 23.6, p75: 30.8, p95: 38.4, probLoss: 6.2 },
    trades: [
      { id: 'T-7721', date: '2025-12-01', ticker: '039030', name: '이오테크닉스', side: '매수', price: 178400, weight: '6.7%', returnPct: null, note: '영업이익 서프라이즈 +28%' },
      { id: 'T-7722', date: '2025-12-01', ticker: '214450', name: '파마리서치', side: '매도', price: 215000, weight: '6.7%', returnPct: 24.3, note: '추세 이탈 전량 익절' },
      { id: 'T-7723', date: '2025-11-03', ticker: '058470', name: '리노공업', side: '매수', price: 204500, weight: '6.7%', returnPct: null, note: '60일 신고가 돌파' },
      { id: 'T-7724', date: '2025-11-03', ticker: '293490', name: '카카오게임즈', side: '매도', price: 17900, weight: '6.7%', returnPct: -8.6, note: '손절 규칙 트리거' },
      { id: 'T-7725', date: '2025-10-02', ticker: '240810', name: '원익IPS', side: '매도', price: 32950, weight: '6.7%', returnPct: 14.8, note: '실적 발표 전 비중 축소' },
    ],
  },
  {
    id: 'kr-quality-gpa',
    code: 'NS-MX-0412',
    name: '노비 마르크스 총이익률 퀄리티 전략',
    englishName: 'KRX Novy-Marx Gross Profitability Quality',
    market: 'KOSPI+KOSDAQ',
    benchmarkName: 'KOSPI 지수',
    category: '퀄리티',
    rebalance: '반기 리밸런싱',
    universeSize: 1200,
    periodLabel: '2010–2025 (15년)',
    updatedAt: '2025-12-25',
    cagr: 15.9,
    benchmarkCagr: 5.8,
    sharpe: 1.19,
    sortino: 1.69,
    calmar: 1.02,
    mdd: -15.6,
    benchmarkMdd: -35.6,
    volatility: 13.4,
    winRate: 64.1,
    alpha: 9.4,
    beta: 0.69,
    profitFactor: 1.88,
    turnoverAnnual: 64,
    finalValue10M: 91600000,
    benchmarkFinalValue10M: 23310000,
    downloads: 1105,
    tags: ['GP/A', '저변동성', '반기리밸런싱'],
    easySummary: {
      headline: '자산 대비 매출총이익(GP/A)이 뛰어난 고수익 체질 기업만 골라 장기 보유합니다.',
      description:
        '재무제표 왜곡이 적은 매출총이익률을 활용해 본업 경쟁력이 탄탄한 국내 상장사 30종목을 선별합니다. 부채비율 150% 초과 기업을 제외해 금리 상승 구간에서도 안정적인 방어력을 보여줍니다.',
      strengths: [
        '최대 낙폭 -15.6%로 카탈로그 핵심 전략 중 가장 뛰어난 하락 방어력',
        '연간 회전율 64%에 불과해 세금·수수료에 매우 유리한 장기 구조',
        '2010년 이후 15년 중 13개 연도에서 벤치마크 대비 우위 기록',
      ],
      cautions: [
        '단기 급락 후 급반등하는 저퀄리티 반등장에서는 상승 탄력이 둔할 수 있음',
      ],
      bestFor: '낮은 스트레스와 안정적인 우상향 곡선을 선호하는 장기 자산 배분 운용자',
    },
    equityCurve: buildCurve(15.9, 5.8, 0.72, 3),
    monthlyHeatmap: buildHeatmap(3, 1.25, 3.3),
    walkForward: [
      { period: '2016–2017', inSampleSharpe: 1.22, outSampleSharpe: 1.15 },
      { period: '2018–2019', inSampleSharpe: 1.18, outSampleSharpe: 1.12 },
      { period: '2020–2021', inSampleSharpe: 1.31, outSampleSharpe: 1.22 },
      { period: '2022–2023', inSampleSharpe: 1.14, outSampleSharpe: 1.11 },
      { period: '2024–2025', inSampleSharpe: 1.25, outSampleSharpe: 1.19 },
    ],
    monteCarlo: { p5: 8.2, p25: 12.6, p50: 15.8, p75: 19.3, p95: 23.1, probLoss: 2.3 },
    trades: [
      { id: 'T-5501', date: '2025-09-30', ticker: '003230', name: '삼양식품', side: '매수', price: 618000, weight: '3.3%', returnPct: null, note: 'GP/A 섹터 상위 1%' },
      { id: 'T-5502', date: '2025-09-30', ticker: '018260', name: '삼성에스디에스', side: '매도', price: 147200, weight: '3.3%', returnPct: 9.4, note: '반기 정기 리밸런싱' },
      { id: 'T-5503', date: '2025-03-31', ticker: '000810', name: '삼성화재', side: '매수', price: 374500, weight: '3.3%', returnPct: null, note: '부채 건전성 필터 통과' },
      { id: 'T-5504', date: '2025-03-31', ticker: '033780', name: 'KT&G', side: '매도', price: 109400, weight: '3.3%', returnPct: 18.2, note: '목표 수익 비중 축소' },
    ],
  },
  {
    id: 'kr-multifactor-vqms',
    code: 'NS-MX-0518',
    name: '4-팩터 균형 모델 (밸류·퀄리티·모멘텀·소형주)',
    englishName: 'Balanced 4-Factor Korean Equity Model',
    market: 'KOSPI+KOSDAQ',
    benchmarkName: 'KOSPI 지수',
    category: '멀티팩터',
    rebalance: '분기 리밸런싱',
    universeSize: 1800,
    periodLabel: '2010–2025 (15년)',
    updatedAt: '2025-12-28',
    cagr: 22.8,
    benchmarkCagr: 5.8,
    sharpe: 1.48,
    sortino: 2.15,
    calmar: 1.32,
    mdd: -17.2,
    benchmarkMdd: -35.6,
    volatility: 15.4,
    winRate: 66.2,
    alpha: 15.4,
    beta: 0.72,
    profitFactor: 2.34,
    turnoverAnnual: 146,
    finalValue10M: 218400000,
    benchmarkFinalValue10M: 23310000,
    downloads: 2914,
    tags: ['멀티팩터', '대표카탈로그', 'Out-of-Sample검증'],
    easySummary: {
      headline: '서로 상관관계가 낮은 4가지 검증 팩터를 결합해 시장 국면 변화에 유연하게 대응합니다.',
      description:
        '가치(저PER·저PBR), 수익성(ROE·GP/A), 가격 모멘텀(6개월 상대강도), 소형주 프리미엄을 표준 Z-score로 합산해 상위 25개 종목을 편입합니다. 단일 팩터가 부진한 해에도 다른 팩터가 손실을 상쇄하도록 설계된 대표 벤치마크 데이터셋입니다.',
      strengths: [
        '샤프 지수 1.48, 칼마 비율 1.32로 위험 대비 수익 효율이 카탈로그 최상위권',
        'Out-of-Sample 워크포워드 5개 구간 전부 샤프 1.3 이상 일관 유지',
        '거래량 제한 및 상장폐지 보정 완료, LLM·리서치 파이프라인용 대표 스키마 제공',
      ],
      cautions: [
        '소형주 비중이 약 40% 포함되어 대자금 운용 시 시장 충격 비용을 추가 고려해야 함',
      ],
      bestFor: '기관 리서치, 퀀트 블로그·콘텐츠 제작, AI/LLM 데이터 파이프라인 기준 모델',
    },
    equityCurve: buildCurve(22.8, 5.8, 0.85, 4),
    monthlyHeatmap: buildHeatmap(4, 1.82, 3.8),
    walkForward: [
      { period: '2016–2017', inSampleSharpe: 1.54, outSampleSharpe: 1.41 },
      { period: '2018–2019', inSampleSharpe: 1.42, outSampleSharpe: 1.33 },
      { period: '2020–2021', inSampleSharpe: 1.66, outSampleSharpe: 1.58 },
      { period: '2022–2023', inSampleSharpe: 1.39, outSampleSharpe: 1.34 },
      { period: '2024–2025', inSampleSharpe: 1.52, outSampleSharpe: 1.48 },
    ],
    monteCarlo: { p5: 11.4, p25: 18.1, p50: 22.6, p75: 27.4, p95: 33.9, probLoss: 1.8 },
    trades: [
      { id: 'T-8810', date: '2025-12-19', ticker: '064350', name: '현대로템', side: '매도', price: 64800, weight: '4.0%', returnPct: 34.2, note: '멀티팩터 종합 1위 이탈' },
      { id: 'T-8811', date: '2025-12-19', ticker: '012450', name: '한화에어로스페이스', side: '매수', price: 392000, weight: '4.0%', returnPct: null, note: '모멘텀·퀄리티 동시 상승' },
      { id: 'T-8812', date: '2025-09-19', ticker: '259960', name: '크래프톤', side: '매수', price: 324000, weight: '4.0%', returnPct: null, note: 'Z-score 상위 2% 편입' },
      { id: 'T-8813', date: '2025-09-19', ticker: '042660', name: '한화오션', side: '매도', price: 31200, weight: '4.0%', returnPct: 11.6, note: '비중 상한 초과 차익실현' },
      { id: 'T-8814', date: '2025-06-20', ticker: '000100', name: '유한양행', side: '매도', price: 118500, weight: '4.0%', returnPct: 22.8, note: '밸류 점수 하락 교체' },
    ],
  },
  {
    id: 'kp-dividend-aristocrats',
    code: 'NS-KR-0611',
    name: '코스피 고배당·자사주 소각 밸류업 전략',
    englishName: 'KOSPI Shareholder Yield Value-Up Strategy',
    market: 'KOSPI',
    benchmarkName: 'KOSPI 지수',
    category: '밸류',
    rebalance: '반기 리밸런싱',
    universeSize: 300,
    periodLabel: '2014–2025 (11년)',
    updatedAt: '2025-12-24',
    cagr: 14.7,
    benchmarkCagr: 5.2,
    sharpe: 1.16,
    sortino: 1.62,
    calmar: 0.96,
    mdd: -15.3,
    benchmarkMdd: -35.6,
    volatility: 12.6,
    winRate: 63.8,
    alpha: 8.6,
    beta: 0.65,
    profitFactor: 1.81,
    turnoverAnnual: 52,
    finalValue10M: 45210000,
    benchmarkFinalValue10M: 17460000,
    downloads: 964,
    tags: ['배당수익률', '자사주소각', '밸류업'],
    easySummary: {
      headline: '배당수익률과 자사주 매입·소각 비율이 합산 상위권인 주주환원 기업에 투자합니다.',
      description:
        '단순 고배당주 함정을 피하기 위해 잉여현금흐름(FCF)이 플러스이고 최근 2년 연속 배당을 유지한 코스피 기업만 필터링합니다. 금융·지주·자동차 등 국내 대표 주주환원 섹터 비중이 높습니다.',
      strengths: [
        '배당 재투자 포함 연 14.7% 복리, 변동성 12.6%의 낮은 출렁임',
        '연 2회 교체로 거래 비용 영향이 극히 적음',
      ],
      cautions: [
        '특정 업종(금융·지주) 집중도가 45% 내외로 높아 섹터 리스크 관리 필요',
      ],
      bestFor: '배당 현금흐름과 하방 경직성을 중시하는 중장기 포트폴리오 연구',
    },
    equityCurve: buildCurve(14.7, 5.2, 0.68, 5),
    monthlyHeatmap: buildHeatmap(5, 1.18, 3.1),
    walkForward: [
      { period: '2016–2017', inSampleSharpe: 1.15, outSampleSharpe: 1.09 },
      { period: '2018–2019', inSampleSharpe: 1.08, outSampleSharpe: 1.01 },
      { period: '2020–2021', inSampleSharpe: 1.24, outSampleSharpe: 1.14 },
      { period: '2022–2023', inSampleSharpe: 1.19, outSampleSharpe: 1.16 },
      { period: '2024–2025', inSampleSharpe: 1.32, outSampleSharpe: 1.27 },
    ],
    monteCarlo: { p5: 7.9, p25: 11.4, p50: 14.6, p75: 17.9, p95: 21.8, probLoss: 2.9 },
    trades: [
      { id: 'T-4101', date: '2025-11-28', ticker: '086790', name: '하나금융지주', side: '매수', price: 64500, weight: '5.0%', returnPct: null, note: '자사주 소각 공시 반영' },
      { id: 'T-4102', date: '2025-11-28', ticker: '005830', name: 'DB손해보험', side: '매도', price: 108200, weight: '5.0%', returnPct: 14.9, note: '밸류업 점수 조정' },
      { id: 'T-4103', date: '2025-05-30', ticker: '030200', name: 'KT', side: '매수', price: 44800, weight: '5.0%', returnPct: null, note: '주주환원율 상위 10%' },
    ],
  },
  {
    id: 'kd-dual-momentum',
    code: 'NS-KD-0774',
    name: '코스닥 섹터 상대강도 듀얼 모멘텀',
    englishName: 'KOSDAQ Dual Momentum Regime Switch',
    market: 'KOSDAQ',
    benchmarkName: 'KOSDAQ 지수',
    category: '모멘텀',
    rebalance: '월간 리밸런싱',
    universeSize: 150,
    periodLabel: '2013–2025 (12년)',
    updatedAt: '2025-12-27',
    cagr: 19.6,
    benchmarkCagr: 4.3,
    sharpe: 1.15,
    sortino: 1.66,
    calmar: 0.99,
    mdd: -19.8,
    benchmarkMdd: -42.8,
    volatility: 17.1,
    winRate: 57.9,
    alpha: 13.7,
    beta: 0.62,
    profitFactor: 1.97,
    turnoverAnnual: 294,
    finalValue10M: 85640000,
    benchmarkFinalValue10M: 16590000,
    downloads: 832,
    tags: ['듀얼모멘텀', '현금비중조절', 'KOSDAQ150'],
    easySummary: {
      headline: '코스닥 추세가 꺾일 때는 자동으로 국고채·현금으로 대피하는 방어형 모멘텀 모델입니다.',
      description:
        '코스닥150 구성 종목의 절대 모멘텀이 0 미만으로 하락하면 현금성 자산(MMF/단기채) 비중을 100%까지 높이고, 상승 국면에서만 상대강도 상위 10종목에 집중 투자합니다.',
      strengths: [
        '2022년 코스닥 폭락장에서 현금 전환 신호로 낙폭을 지수의 절반 이하로 축소',
        '하락장 심리적 부담을 크게 줄여주는 명확한 규칙 기반 시그널',
      ],
      cautions: [
        '방향성 없는 횡보장에서는 잦은 진입·이탈로 소폭 손실(휩쏘)이 반복될 수 있음',
      ],
      bestFor: '급락장 방어 로직이 포함된 시스템 트레이딩·자동매매 데이터 검증',
    },
    equityCurve: buildCurve(19.6, 4.3, 0.95, 6),
    monthlyHeatmap: buildHeatmap(6, 1.54, 4.5),
    walkForward: [
      { period: '2016–2017', inSampleSharpe: 1.24, outSampleSharpe: 1.11 },
      { period: '2018–2019', inSampleSharpe: 1.09, outSampleSharpe: 0.94 },
      { period: '2020–2021', inSampleSharpe: 1.48, outSampleSharpe: 1.36 },
      { period: '2022–2023', inSampleSharpe: 1.17, outSampleSharpe: 1.12 },
      { period: '2024–2025', inSampleSharpe: 1.22, outSampleSharpe: 1.15 },
    ],
    monteCarlo: { p5: 6.8, p25: 13.5, p50: 19.1, p75: 25.0, p95: 31.7, probLoss: 4.9 },
    trades: [
      { id: 'T-6601', date: '2025-12-01', ticker: '196170', name: '알테오젠', side: '매수', price: 331000, weight: '10.0%', returnPct: null, note: '상대강도 섹터 1위' },
      { id: 'T-6602', date: '2025-11-03', ticker: '247540', name: '에코프로비엠', side: '매도', price: 148000, weight: '10.0%', returnPct: -5.4, note: '절대 모멘텀 0 하회' },
      { id: 'T-6603', date: '2025-10-02', ticker: '086520', name: '에코프로', side: '매도', price: 82100, weight: '10.0%', returnPct: 11.2, note: '변동성 상단 비중 축소' },
    ],
  },
  {
    id: 'kp-lowvol-defense',
    code: 'NS-KR-0821',
    name: '코스피200 저변동성 방어 포트폴리오',
    englishName: 'KOSPI 200 Minimum Volatility Defensive',
    market: 'KOSPI',
    benchmarkName: 'KOSPI 지수',
    category: '퀄리티',
    rebalance: '분기 리밸런싱',
    universeSize: 200,
    periodLabel: '2010–2025 (15년)',
    updatedAt: '2025-12-23',
    cagr: 12.4,
    benchmarkCagr: 5.8,
    sharpe: 1.12,
    sortino: 1.58,
    calmar: 0.96,
    mdd: -12.9,
    benchmarkMdd: -35.6,
    volatility: 10.6,
    winRate: 65.2,
    alpha: 7.4,
    beta: 0.51,
    profitFactor: 1.79,
    turnoverAnnual: 78,
    finalValue10M: 57620000,
    benchmarkFinalValue10M: 23310000,
    downloads: 1264,
    tags: ['저변동성', '하방방어', '대형주'],
    easySummary: {
      headline: '최근 1년 주가 출렁임이 가장 적었던 코스피200 우량주 25종목으로 변동성을 낮춥니다.',
      description:
        '과거 252거래일 일간 변동성이 하위 20%에 속하면서 영업현금흐름이 안정적인 대형주를 선별합니다. 급격한 지수 하락기에도 손실 폭을 크게 줄여 복리 훼손을 방지하는 전략입니다.',
      strengths: [
        '최대 낙폭 -12.9%로 전체 카탈로그 최저 수준의 하락 위험',
        '연 변동성 10.6%로 코스피 지수 대비 약 40% 낮은 체감 흔들림',
      ],
      cautions: [
        '강세장 초반 대형 성장주·반도체 랠리에서는 수익률이 지수를 밑돌 수 있음',
      ],
      bestFor: '연금저축·퇴직연금 등 원금 변동성을 낮게 유지하고 싶은 보수적 장기 운용',
    },
    equityCurve: buildCurve(12.4, 5.8, 0.54, 7),
    monthlyHeatmap: buildHeatmap(7, 0.98, 2.5),
    walkForward: [
      { period: '2016–2017', inSampleSharpe: 1.14, outSampleSharpe: 1.07 },
      { period: '2018–2019', inSampleSharpe: 1.11, outSampleSharpe: 1.06 },
      { period: '2020–2021', inSampleSharpe: 1.19, outSampleSharpe: 1.09 },
      { period: '2022–2023', inSampleSharpe: 1.22, outSampleSharpe: 1.18 },
      { period: '2024–2025', inSampleSharpe: 1.15, outSampleSharpe: 1.12 },
    ],
    monteCarlo: { p5: 6.4, p25: 9.8, p50: 12.3, p75: 15.1, p95: 18.2, probLoss: 1.4 },
    trades: [
      { id: 'T-3101', date: '2025-11-28', ticker: '017670', name: 'SK텔레콤', side: '매수', price: 56200, weight: '4.0%', returnPct: null, note: '252일 변동성 하위 5%' },
      { id: 'T-3102', date: '2025-11-28', ticker: '032830', name: '삼성생명', side: '매도', price: 98400, weight: '4.0%', returnPct: 10.3, note: '변동성 상한 초과 교체' },
      { id: 'T-3103', date: '2025-08-29', ticker: '003490', name: '대한항공', side: '매도', price: 24150, weight: '4.0%', returnPct: 6.8, note: '정기 리밸런싱 조정' },
    ],
  },
  {
    id: 'kd-fscore-turnaround',
    code: 'NS-KD-0915',
    name: '코스닥 소형주 F-Score 턴어라운드',
    englishName: 'KOSDAQ Small-Cap Piotroski F-Score',
    market: 'KOSDAQ',
    benchmarkName: 'KOSDAQ 지수',
    category: '밸류',
    rebalance: '반기 리밸런싱',
    universeSize: 680,
    periodLabel: '2011–2025 (14년)',
    updatedAt: '2025-12-22',
    cagr: 21.3,
    benchmarkCagr: 4.3,
    sharpe: 1.28,
    sortino: 1.84,
    calmar: 0.91,
    mdd: -23.4,
    benchmarkMdd: -42.8,
    volatility: 17.8,
    winRate: 60.4,
    alpha: 15.1,
    beta: 0.76,
    profitFactor: 2.04,
    turnoverAnnual: 112,
    finalValue10M: 149200000,
    benchmarkFinalValue10M: 18040000,
    downloads: 918,
    tags: ['F-Score', '소형주', '재무개선'],
    easySummary: {
      headline: '주가는 저평가 구간에 머물러 있지만 재무 체력이 9개 기준 중 7개 이상 개선된 코스닥 기업에 투자합니다.',
      description:
        '피오트로스키 F-Score 7점 이상이면서 PBR 1.2 이하인 코스닥 중소형주 20종목을 반기마다 편입합니다. 자본잠식·연속 적자·감사의견 비적정 이력 종목은 사전 필터링됩니다.',
      strengths: [
        '단순 저PBR 소형주의 부실 리스크를 F-Score 조건으로 크게 완화',
        '14년 장기 성과에서 코스닥 지수 대비 연 +17.0%p 초과 수익 기록',
      ],
      cautions: [
        '소형주 유동성 제약으로 일평균 거래대금 5억 원 이상 기준 유지 권장',
      ],
      bestFor: '저평가 턴어라운드 종목을 체계적으로 발굴하려는 가치·퀀트 리서처',
    },
    equityCurve: buildCurve(21.3, 4.3, 1.12, 8),
    monthlyHeatmap: buildHeatmap(8, 1.68, 4.9),
    walkForward: [
      { period: '2016–2017', inSampleSharpe: 1.36, outSampleSharpe: 1.22 },
      { period: '2018–2019', inSampleSharpe: 1.19, outSampleSharpe: 1.07 },
      { period: '2020–2021', inSampleSharpe: 1.49, outSampleSharpe: 1.38 },
      { period: '2022–2023', inSampleSharpe: 1.25, outSampleSharpe: 1.18 },
      { period: '2024–2025', inSampleSharpe: 1.34, outSampleSharpe: 1.28 },
    ],
    monteCarlo: { p5: 8.6, p25: 15.2, p50: 21.0, p75: 27.1, p95: 33.8, probLoss: 4.5 },
    trades: [
      { id: 'T-2801', date: '2025-09-30', ticker: '067160', name: 'SOOP', side: '매도', price: 112400, weight: '5.0%', returnPct: 19.6, note: 'PBR 1.2 상단 이탈' },
      { id: 'T-2802', date: '2025-09-30', ticker: '089030', name: '테크윙', side: '매수', price: 38200, weight: '5.0%', returnPct: null, note: 'F-Score 8점 개선' },
      { id: 'T-2803', date: '2025-03-31', ticker: '036930', name: '주성엔지니어링', side: '매도', price: 31800, weight: '5.0%', returnPct: -4.1, note: '영업현금흐름 감소 교체' },
    ],
  },
  {
    id: 'mx-flow-momentum',
    code: 'NS-MX-1042',
    name: '외국인·기관 연속 순매수 + 추세 결합',
    englishName: 'KRX Foreign & Institutional Flow Trend',
    market: 'KOSPI+KOSDAQ',
    benchmarkName: 'KOSPI 지수',
    category: '모멘텀',
    rebalance: '월간 리밸런싱',
    universeSize: 500,
    periodLabel: '2015–2025 (10년)',
    updatedAt: '2025-12-28',
    cagr: 20.5,
    benchmarkCagr: 5.4,
    sharpe: 1.33,
    sortino: 1.95,
    calmar: 1.07,
    mdd: -19.1,
    benchmarkMdd: -35.6,
    volatility: 15.8,
    winRate: 61.9,
    alpha: 14.2,
    beta: 0.79,
    profitFactor: 2.09,
    turnoverAnnual: 318,
    finalValue10M: 64590000,
    benchmarkFinalValue10M: 16920000,
    downloads: 2158,
    tags: ['수급팩터', '외국인순매수', '기관수급'],
    easySummary: {
      headline: '외국인과 기관이 시가총액 대비 꾸준히 사들이며 20일·60일 이동평균선이 정배열인 종목을 담습니다.',
      description:
        '한국 시장 특유의 수급 비대칭성을 반영해 최근 20거래일 외국인·기관 합산 순매수 강도 상위 50종목 중 추세가 살아 있는 15종목에 투자합니다.',
      strengths: [
        '한국 증시에 특화된 수급 데이터 기반 모델로 해외 교과서 전략과 차별화',
        '10년 백테스트에서 샤프 지수 1.33, 칼마 비율 1.07 달성',
      ],
      cautions: [
        '월간 교체로 회전율이 높은 편이며 프로그램 매매 급변 시 슬리피지가 확대될 수 있음',
      ],
      bestFor: 'KRX 수급 데이터를 활용하는 퀀트 트레이더 및 AI 피처 엔지니어링 파이프라인',
    },
    equityCurve: buildCurve(20.5, 5.4, 0.96, 9),
    monthlyHeatmap: buildHeatmap(9, 1.62, 4.4),
    walkForward: [
      { period: '2016–2017', inSampleSharpe: 1.38, outSampleSharpe: 1.27 },
      { period: '2018–2019', inSampleSharpe: 1.22, outSampleSharpe: 1.14 },
      { period: '2020–2021', inSampleSharpe: 1.51, outSampleSharpe: 1.42 },
      { period: '2022–2023', inSampleSharpe: 1.29, outSampleSharpe: 1.22 },
      { period: '2024–2025', inSampleSharpe: 1.41, outSampleSharpe: 1.33 },
    ],
    monteCarlo: { p5: 9.2, p25: 14.9, p50: 20.1, p75: 25.8, p95: 32.1, probLoss: 3.4 },
    trades: [
      { id: 'T-9401', date: '2025-12-01', ticker: '000660', name: 'SK하이닉스', side: '매수', price: 192500, weight: '6.7%', returnPct: null, note: '외국인 14거래일 연속 순매수' },
      { id: 'T-9402', date: '2025-12-01', ticker: '005930', name: '삼성전자', side: '매도', price: 56400, weight: '6.7%', returnPct: -2.8, note: '수급 강도 순위 하락' },
      { id: 'T-9403', date: '2025-11-03', ticker: '267260', name: 'HD현대일렉트릭', side: '매도', price: 342000, weight: '6.7%', returnPct: 28.4, note: '목표 수익 리밸런싱' },
    ],
  },
  {
    id: 'kp-ev-ebitda-deep',
    code: 'NS-KR-1108',
    name: '코스피 EV/EBITDA 딥밸류 역발상',
    englishName: 'KOSPI Deep Value EV/EBITDA Contrarian',
    market: 'KOSPI',
    benchmarkName: 'KOSPI 지수',
    category: '밸류',
    rebalance: '반기 리밸런싱',
    universeSize: 350,
    periodLabel: '2010–2025 (15년)',
    updatedAt: '2025-12-20',
    cagr: 16.8,
    benchmarkCagr: 5.8,
    sharpe: 1.09,
    sortino: 1.54,
    calmar: 0.78,
    mdd: -21.5,
    benchmarkMdd: -35.6,
    volatility: 15.9,
    winRate: 59.6,
    alpha: 9.8,
    beta: 0.81,
    profitFactor: 1.84,
    turnoverAnnual: 72,
    finalValue10M: 102800000,
    benchmarkFinalValue10M: 23310000,
    downloads: 745,
    tags: ['EV/EBITDA', '딥밸류', '저회전'],
    easySummary: {
      headline: '현금 창출 능력(EBITDA) 대비 기업가치가 지나치게 낮게 거래되는 코스피 기업을 선별합니다.',
      description:
        '부채를 고려한 기업가치 지표인 EV/EBITDA가 업종 평균 및 시장 하위 15%인 25종목에 분산 투자합니다. 경기 민감주 비중이 높아 회복 사이클에서 강한 반등 탄력을 보입니다.',
      strengths: [
        '부채가 많은 기업과 현금이 많은 기업을 공정하게 비교하는 정밀 가치 지표',
        '연 2회 리밸런싱으로 거래 비용과 세금 부담을 최소화',
      ],
      cautions: [
        '업황 둔화 구간에서는 밸류 트랩으로 회복이 지연될 수 있음',
      ],
      bestFor: '산업 사이클 저점에서 저평가 기업을 포착하는 중장기 가치 리서치',
    },
    equityCurve: buildCurve(16.8, 5.8, 0.94, 10),
    monthlyHeatmap: buildHeatmap(10, 1.32, 4.1),
    walkForward: [
      { period: '2016–2017', inSampleSharpe: 1.12, outSampleSharpe: 1.02 },
      { period: '2018–2019', inSampleSharpe: 0.98, outSampleSharpe: 0.89 },
      { period: '2020–2021', inSampleSharpe: 1.31, outSampleSharpe: 1.24 },
      { period: '2022–2023', inSampleSharpe: 1.08, outSampleSharpe: 1.03 },
      { period: '2024–2025', inSampleSharpe: 1.14, outSampleSharpe: 1.09 },
    ],
    monteCarlo: { p5: 6.1, p25: 11.7, p50: 16.5, p75: 21.6, p95: 27.4, probLoss: 5.4 },
    trades: [
      { id: 'T-5101', date: '2025-09-30', ticker: '005490', name: 'POSCO홀딩스', side: '매수', price: 336000, weight: '4.0%', returnPct: null, note: 'EV/EBITDA 4.1배 저평가' },
      { id: 'T-5102', date: '2025-09-30', ticker: '011170', name: '롯데케미칼', side: '매도', price: 78500, weight: '4.0%', returnPct: -9.3, note: '이익 전망치 하향 이탈' },
    ],
  },
  {
    id: 'mx-allweather-rotation',
    code: 'NS-MX-1230',
    name: '한국형 올웨더 팩터 로테이션',
    englishName: 'KRX Regime-Adaptive Factor Rotation',
    market: 'KOSPI+KOSDAQ',
    benchmarkName: 'KOSPI 지수',
    category: '멀티팩터',
    rebalance: '분기 리밸런싱',
    universeSize: 1500,
    periodLabel: '2012–2025 (13년)',
    updatedAt: '2025-12-28',
    cagr: 17.9,
    benchmarkCagr: 5.5,
    sharpe: 1.42,
    sortino: 2.08,
    calmar: 1.24,
    mdd: -14.4,
    benchmarkMdd: -35.6,
    volatility: 12.2,
    winRate: 67.4,
    alpha: 11.5,
    beta: 0.58,
    profitFactor: 2.26,
    turnoverAnnual: 128,
    finalValue10M: 84980000,
    benchmarkFinalValue10M: 20050000,
    downloads: 1624,
    tags: ['레짐전환', '올웨더', '위험균형'],
    easySummary: {
      headline: '금리·환율·변동성 국면에 따라 밸류·퀄리티·모멘텀 비중을 자동 조절하는 균형 전략입니다.',
      description:
        'VKOSPI 변동성 지수와 장단기 금리차 신호를 바탕으로 확장기에는 모멘텀·소형주 비중을 높이고, 수축·변동성 확대기에는 퀄리티·저변동성 비중을 자동으로 확대합니다.',
      strengths: [
        '샤프 지수 1.42와 최대 낙폭 -14.4%의 균형 잡힌 위험 대비 수익',
        '단일 팩터 붕괴 구간에서 자연스러운 비중 분산 효과 확인',
      ],
      cautions: [
        '매크로 국면 전환 직후 1분기 내외로 후행 신호가 발생할 수 있음',
      ],
      bestFor: '자산 배분 모델링, 기관 리서치 벤치마크, AI/LLM 시황 리포트 생성 파이프라인',
    },
    equityCurve: buildCurve(17.9, 5.5, 0.66, 11),
    monthlyHeatmap: buildHeatmap(11, 1.41, 3.0),
    walkForward: [
      { period: '2016–2017', inSampleSharpe: 1.45, outSampleSharpe: 1.36 },
      { period: '2018–2019', inSampleSharpe: 1.39, outSampleSharpe: 1.31 },
      { period: '2020–2021', inSampleSharpe: 1.56, outSampleSharpe: 1.47 },
      { period: '2022–2023', inSampleSharpe: 1.41, outSampleSharpe: 1.38 },
      { period: '2024–2025', inSampleSharpe: 1.48, outSampleSharpe: 1.42 },
    ],
    monteCarlo: { p5: 9.8, p25: 14.3, p50: 17.8, p75: 21.4, p95: 25.9, probLoss: 1.6 },
    trades: [
      { id: 'T-7201', date: '2025-12-19', ticker: '035420', name: 'NAVER', side: '매수', price: 204000, weight: '3.5%', returnPct: null, note: '퀄리티 레짐 비중 확대' },
      { id: 'T-7202', date: '2025-12-19', ticker: '068270', name: '셀트리온', side: '매도', price: 186500, weight: '3.5%', returnPct: 12.7, note: '위험 균형 비중 조정' },
    ],
  },
  {
    id: 'kd-rd-quality',
    code: 'NS-KD-1356',
    name: '코스닥 R&D 집약도·이익성장 퀄리티',
    englishName: 'KOSDAQ R&D Intensity Profit Growth',
    market: 'KOSDAQ',
    benchmarkName: 'KOSDAQ 지수',
    category: '퀄리티',
    rebalance: '분기 리밸런싱',
    universeSize: 380,
    periodLabel: '2014–2025 (11년)',
    updatedAt: '2025-12-26',
    cagr: 22.4,
    benchmarkCagr: 4.3,
    sharpe: 1.26,
    sortino: 1.81,
    calmar: 0.94,
    mdd: -23.8,
    benchmarkMdd: -42.8,
    volatility: 18.4,
    winRate: 59.1,
    alpha: 16.5,
    beta: 0.85,
    profitFactor: 2.01,
    turnoverAnnual: 158,
    finalValue10M: 92410000,
    benchmarkFinalValue10M: 15910000,
    downloads: 1084,
    tags: ['R&D투자', '기술성장', '코스닥퀄리티'],
    easySummary: {
      headline: '매출 대비 연구개발(R&D) 투자가 높으면서 실제 영업이익 성장으로 이어지는 기술 기업에 투자합니다.',
      description:
        '적자 테마 바이오·소프트웨어 기업을 제외하고, 2년 연속 영업이익이 플러스이며 R&D 비중이 상위 25%인 코스닥 20종목을 분기마다 교체합니다.',
      strengths: [
        '단순 성장주와 달리 이익 창출이 검증된 기술 경쟁력 기업만 편입',
        '반도체 소부장·의료기기 등 한국 수출 주도 섹터와 높은 상관성',
      ],
      cautions: [
        '고밸류에이션 구간에서 금리 상승 충격 시 단기 낙폭이 커질 수 있음',
      ],
      bestFor: '국내 소부장·테크 성장 팩터의 장기 실증 데이터를 찾는 리서처',
    },
    equityCurve: buildCurve(22.4, 4.3, 1.15, 12),
    monthlyHeatmap: buildHeatmap(12, 1.79, 5.1),
    walkForward: [
      { period: '2016–2017', inSampleSharpe: 1.31, outSampleSharpe: 1.19 },
      { period: '2018–2019', inSampleSharpe: 1.14, outSampleSharpe: 1.03 },
      { period: '2020–2021', inSampleSharpe: 1.54, outSampleSharpe: 1.44 },
      { period: '2022–2023', inSampleSharpe: 1.21, outSampleSharpe: 1.15 },
      { period: '2024–2025', inSampleSharpe: 1.32, outSampleSharpe: 1.26 },
    ],
    monteCarlo: { p5: 8.4, p25: 15.8, p50: 22.1, p75: 28.4, p95: 35.2, probLoss: 5.1 },
    trades: [
      { id: 'T-8101', date: '2025-11-28', ticker: '042700', name: '한미반도체', side: '매도', price: 94800, weight: '5.0%', returnPct: 26.2, note: '분기 목표 비중 초과' },
      { id: 'T-8102', date: '2025-11-28', ticker: '403870', name: 'HPSP', side: '매수', price: 36400, weight: '5.0%', returnPct: null, note: 'R&D 집약도 상위 3%' },
    ],
  },
];

export const CATALOG_FILTERS = ['전체', 'KOSPI', 'KOSDAQ', '밸류', '모멘텀', '퀄리티', '멀티팩터'] as const;
export type CatalogFilter = (typeof CATALOG_FILTERS)[number];

export const REBALANCE_OPTIONS = ['전체', '월간 리밸런싱', '분기 리밸런싱', '반기 리밸런싱'] as const;
export type RebalanceOption = (typeof REBALANCE_OPTIONS)[number];

export function formatKRWCompact(amount: number): string {
  const man = Math.round(amount / 10000);
  if (man >= 10000) {
    const eok = (man / 10000).toFixed(2);
    return `${eok}억 원`;
  }
  return `${man.toLocaleString('ko-KR')}만 원`;
}

export function buildExportSnippet(strategy: QuantStrategy, format: 'CSV' | 'JSON' | 'Excel' | 'Parquet'): string {
  if (format === 'CSV') {
    const header = 'date,strategy_code,portfolio_nav,benchmark_nav,drawdown_pct';
    const sample = strategy.equityCurve
      .slice(-6)
      .map(
        (pt) =>
          `${pt.date},${strategy.code},${pt.strategy.toFixed(2)},${pt.benchmark.toFixed(2)},${pt.drawdown.toFixed(2)}`
      )
      .join('\n');
    return `${header}\n${sample}\n# 총 ${strategy.equityCurve.length}개월 시계열 + ${strategy.trades.length}건 최근 체결 샘플 포함`;
  }

  if (format === 'JSON') {
    return JSON.stringify(
      {
        dataset_id: strategy.code,
        name: strategy.name,
        market: strategy.market,
        bias_control: {
          survivorship_free: true,
          point_in_time_fundamentals: true,
          slippage_bps: 25,
          tax_included: true,
        },
        summary: {
          cagr_pct: strategy.cagr,
          sharpe: strategy.sharpe,
          sortino: strategy.sortino,
          mdd_pct: strategy.mdd,
          win_rate_pct: strategy.winRate,
        },
        latest_equity_point: strategy.equityCurve[strategy.equityCurve.length - 1],
      },
      null,
      2
    );
  }

  if (format === 'Excel') {
    return [
      `Workbook: ${strategy.code}_backtest_report.xlsx (UTF-8 BOM 호환)`,
      `├─ Sheet 1: Executive_Summary   (연복리 ${strategy.cagr}%, MDD ${strategy.mdd}%, 평문 해석)`,
      `├─ Sheet 2: Monthly_Returns     (2020–2025 월별 수익률 히트맵 & YTD)`,
      `├─ Sheet 3: Equity_Drawdown     (일/월간 누적 수익률 및 낙폭 시계열)`,
      `└─ Sheet 4: Trade_Log_Adjusted  (슬리피지·거래세 차감 체결 원장)`,
    ].join('\n');
  }

  return [
    `import pyarrow.parquet as pq`,
    ``,
    `table = pq.read_table("${strategy.code.toLowerCase()}.parquet")`,
    `df = table.to_pandas()`,
    ``,
    `# Schema (Columnar · Snappy 압축 · DuckDB / Polars 즉시 호환)`,
    `# trade_date     : timestamp[ns]`,
    `# ticker         : string   (KRX 6자리 코드, 상장폐지 종목 포함)`,
    `# portfolio_nav  : float64  (세후·슬리피지 반영 누적 지수)`,
    `# benchmark_nav  : float64  (${strategy.benchmarkName})`,
    `# drawdown_pct   : float32  (Peak-to-Trough 낙폭 %)`,
    `# rebalance_flag : bool     (${strategy.rebalance})`,
  ].join('\n');
}

export function downloadStrategyDataset(
  strategy: QuantStrategy,
  format: 'CSV' | 'JSON' | 'Excel' | 'Parquet'
): string {
  const snippet = buildExportSnippet(strategy, format);
  let content = snippet;
  let mime = 'text/plain;charset=utf-8';
  let filename = `${strategy.code.toLowerCase()}_${format.toLowerCase()}.txt`;

  if (format === 'CSV' || format === 'Excel') {
    const bom = '\uFEFF';
    const header = 'date,strategy_code,portfolio_nav,benchmark_nav,drawdown_pct';
    const rows = strategy.equityCurve
      .map(
        (pt) =>
          `${pt.date},${strategy.code},${pt.strategy.toFixed(2)},${pt.benchmark.toFixed(2)},${pt.drawdown.toFixed(2)}`
      )
      .join('\n');
    content = `${bom}${header}\n${rows}\n`;
    mime = 'text/csv;charset=utf-8';
    filename =
      format === 'Excel'
        ? `${strategy.code.toLowerCase()}_excel_ready.csv`
        : `${strategy.code.toLowerCase()}.csv`;
  } else if (format === 'JSON') {
    content = JSON.stringify(
      {
        dataset_id: strategy.code,
        name: strategy.name,
        market: strategy.market,
        period: strategy.periodLabel,
        metrics: {
          cagr: strategy.cagr,
          sharpe: strategy.sharpe,
          sortino: strategy.sortino,
          calmar: strategy.calmar,
          mdd: strategy.mdd,
          winRate: strategy.winRate,
        },
        equity_curve: strategy.equityCurve,
        trades: strategy.trades,
      },
      null,
      2
    );
    mime = 'application/json;charset=utf-8';
    filename = `${strategy.code.toLowerCase()}.json`;
  } else {
    filename = `${strategy.code.toLowerCase()}_parquet_loader.py`;
  }

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);

  return format === 'Parquet'
    ? `${strategy.code} Parquet 로더 스크립트 및 스키마를 내려받았습니다.`
    : `${strategy.code} 샘플 ${format} 파일을 내려받았습니다.`;
}
