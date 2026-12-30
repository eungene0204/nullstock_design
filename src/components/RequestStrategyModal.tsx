import { useEffect, useState } from 'react';
import { Check, Loader2, X } from 'lucide-react';
import { STRATEGIES, type QuantStrategy } from '../data/strategies';

interface RequestStrategyModalProps {
  open: boolean;
  initialQuery?: string;
  onClose: () => void;
  onSelectExisting: (strategy: QuantStrategy) => void;
  onNotify: (message: string) => void;
}

type StepPhase = 'form' | 'processing' | 'duplicate' | 'queued';

const EXAMPLE_PROMPTS = [
  '코스피200 저EV/EBITDA + 3개월 외국인 순매수 상위 15종목 월간 리밸런싱',
  '코스닥 시총 하위 30% + 영업이익률 10% 이상 턴어라운드 분기 전략',
  '코스피 대형주 저PBR 고ROE 가치 조합',
];

export function RequestStrategyModal({
  open,
  initialQuery,
  onClose,
  onSelectExisting,
  onNotify,
}: RequestStrategyModalProps) {
  const [title, setTitle] = useState('');
  const [market, setMarket] = useState<'KOSPI' | 'KOSDAQ' | 'KOSPI+KOSDAQ'>('KOSPI');
  const [rebalance, setRebalance] = useState('분기 리밸런싱');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [phase, setPhase] = useState<StepPhase>('form');
  const [progressStage, setProgressStage] = useState(0);
  const [matchedStrategy, setMatchedStrategy] = useState<QuantStrategy | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      if (initialQuery) setTitle(initialQuery);
    } else {
      setPhase('form');
      setProgressStage(0);
      setError('');
      setMatchedStrategy(null);
    }
  }, [open, initialQuery]);

  if (!open) return null;

  const findDuplicate = (query: string): QuantStrategy | null => {
    const normalized = query.replace(/\s+/g, '').toLowerCase();
    return (
      STRATEGIES.find((s) => {
        const nameMatch = s.name.replace(/\s+/g, '').toLowerCase();
        if (normalized.includes('저pbr') && normalized.includes('고roe') && nameMatch.includes('저pbr')) {
          return true;
        }
        if (normalized.includes('어닝서프라이즈') && nameMatch.includes('어닝서프라이즈')) {
          return true;
        }
        return nameMatch === normalized;
      }) ?? null
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 6) {
      setError('전략 조건을 6자 이상 구체적으로 입력해 주세요.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('완료 알림을 받을 유효한 이메일 주소를 입력해 주세요.');
      return;
    }

    setPhase('processing');
    setProgressStage(1);

    const dup = findDuplicate(title);

    window.setTimeout(() => {
      setProgressStage(2);
      window.setTimeout(() => {
        if (dup) {
          setMatchedStrategy(dup);
          setPhase('duplicate');
        } else {
          setProgressStage(3);
          window.setTimeout(() => {
            setPhase('queued');
            onNotify(`'${title.trim().slice(0, 22)}' 백테스트 요청이 자동 큐에 등록되었습니다.`);
          }, 700);
        }
      }, 750);
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040507]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-enter w-full max-w-[560px] rounded-[5px] border border-white/[0.12] bg-[#0E1013] text-[#F2F3F5] shadow-2xl">
        <div className="flex items-start justify-between border-b border-white/[0.08] bg-[#0B0C0F] px-6 py-4">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-[0.04em] text-[#7B8FF5]">
              AUTO REQUEST PIPELINE
            </p>
            <h2 id="request-modal-title" className="mt-1 text-[18px] font-bold tracking-tight">
              신규 백테스트 전략 요청
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="창 닫기"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#8C99AE] transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {phase === 'form' && (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label htmlFor="req-strategy-desc" className="block text-[13px] font-medium text-[#CBD5E1]">
                  원하는 전략 규칙
                </label>
                <textarea
                  id="req-strategy-desc"
                  rows={3}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="예: 코스피200 중 저EV/EBITDA와 3개월 외국인 순매수 상위 15종목 조합"
                  className="mt-2 w-full rounded-[4px] border border-white/[0.1] bg-[#08090B] px-3.5 py-2.5 text-[13.5px] text-[#F2F3F5] placeholder:text-[#686E78] focus:border-[#3A4FD1]/60 focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-[#7E848E]">
                  <span>빠른 입력:</span>
                  {EXAMPLE_PROMPTS.map((sample, idx) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setTitle(sample)}
                      className="text-[#A1A6AF] underline underline-offset-4 transition-colors hover:text-[#7B8FF5] cursor-pointer"
                    >
                      예시 {idx + 1}{idx === 2 ? ' (중복 감지)' : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="req-market" className="block text-[13px] font-medium text-[#CBD5E1]">
                    시장 유니버스
                  </label>
                  <select
                    id="req-market"
                    value={market}
                    onChange={(e) => setMarket(e.target.value as 'KOSPI' | 'KOSDAQ' | 'KOSPI+KOSDAQ')}
                    className="mt-2 h-10 w-full rounded-[4px] border border-white/[0.1] bg-[#08090B] pl-3 pr-9 text-[13px] text-[#F2F3F5] focus:border-[#3A4FD1]/60 focus:outline-none cursor-pointer"
                  >
                    <option value="KOSPI">KOSPI</option>
                    <option value="KOSDAQ">KOSDAQ</option>
                    <option value="KOSPI+KOSDAQ">KOSPI + KOSDAQ 통합</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="req-rebalance" className="block text-[13px] font-medium text-[#D1D5DB]">
                    리밸런싱 주기
                  </label>
                  <select
                    id="req-rebalance"
                    value={rebalance}
                    onChange={(e) => setRebalance(e.target.value)}
                    className="mt-2 h-10 w-full rounded-[4px] border border-white/[0.1] bg-[#08090B] pl-3 pr-9 text-[13px] text-[#F2F3F5] focus:border-[#3A4FD1]/60 focus:outline-none cursor-pointer"
                  >
                    <option value="월간 리밸런싱">월간 리밸런싱</option>
                    <option value="분기 리밸런싱">분기 리밸런싱</option>
                    <option value="반기 리밸런싱">반기 리밸런싱</option>
                    <option value="연간 리밸런싱">연간 리밸런싱</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="req-email" className="block text-[13px] font-medium text-[#D1D5DB]">
                  완료 알림 이메일
                </label>
                <input
                  id="req-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="mt-2 h-10 w-full rounded-[4px] border border-white/[0.1] bg-[#08090B] px-3.5 text-[13.5px] text-[#F2F3F5] placeholder:text-[#686E78] focus:border-[#3A4FD1]/60 focus:outline-none"
                />
                <p className="mt-1.5 text-[12px] text-[#7E848E]">
                  연산 완료 및 공개 데이터셋 등록 시 1회 완료 알림만 발송합니다.
                </p>
              </div>

              {error && (
                <p role="alert" className="text-[13px] font-medium text-[#E05252]">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-[4px] border border-white/[0.12] bg-[#121418] px-4 py-2 text-[13px] font-medium text-[#D1D5DB] transition-colors hover:text-white cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="rounded-[4px] bg-[#3A4FD1] px-5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#4D62DF] cursor-pointer"
                >
                  검증 및 요청 접수
                </button>
              </div>
            </form>
          )}

          {phase === 'processing' && (
            <div className="py-6 space-y-5">
              <p className="text-[14.5px] font-medium text-[#E2E8F0]">
                자동 검증 파이프라인을 실행하고 있습니다.
              </p>
              <div className="space-y-3.5 text-[13.5px]">
                {[
                  '전략 파라미터 및 거래 비용 규칙 검증',
                  '기존 3,420+ 백테스트 결과 데이터 중복 여부 대조',
                  '백그라운드 연산 큐 등록 및 이메일 예약',
                ].map((label, idx) => {
                  const stepNum = idx + 1;
                  const done = progressStage > stepNum;
                  const active = progressStage === stepNum;
                  return (
                    <div key={label} className="flex items-center gap-3">
                      {done ? (
                        <Check className="h-4 w-4 text-[#34D399]" />
                      ) : active ? (
                        <Loader2 className="h-4 w-4 animate-spin text-[#7B8FF5]" />
                      ) : (
                        <span className="h-4 w-4 rounded-full border border-white/[0.15]" />
                      )}
                      <span className={done || active ? 'text-[#F4F5F8]' : 'text-[#64748B]'}>
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {phase === 'duplicate' && matchedStrategy && (
            <div className="space-y-5">
              <div>
                <p className="text-[13px] font-medium text-[#34D399]">중복 전략 발견 · 대기 시간 없음</p>
                <h3 className="mt-1.5 text-[18px] font-bold text-[#F4F5F8]">
                  이미 동일한 백테스트 결과가 등록되어 있습니다
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#94A0B4]">
                  불필요하게 다시 연산할 필요 없이 바로 데이터를 확인하고 CSV·JSON·Excel·Parquet 포맷으로 내려받을 수 있습니다.
                </p>
              </div>

              <div className="rounded-[4px] border border-white/[0.08] bg-[#08090B] p-4">
                <div className="font-mono text-[12px] text-[#7E8CA1]">
                  {matchedStrategy.code} · {matchedStrategy.market} · {matchedStrategy.rebalance}
                </div>
                <div className="mt-1 text-[15px] font-semibold text-[#F4F5F8]">
                  {matchedStrategy.name}
                </div>
                <div className="mt-2 flex items-center gap-4 font-mono text-[12.5px] tabular-nums">
                  <span className="text-[#34D399]">CAGR +{matchedStrategy.cagr}%</span>
                  <span className="text-[#CBD5E1]">Sharpe {matchedStrategy.sharpe}</span>
                  <span className="text-[#FB7185]">MDD {matchedStrategy.mdd}%</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setPhase('form')}
                  className="rounded-md border border-white/[0.12] px-4 py-2 text-[13.5px] font-medium text-[#CBD5E1] cursor-pointer"
                >
                  다른 조건 입력
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectExisting(matchedStrategy);
                    onClose();
                  }}
                  className="rounded-[4px] bg-[#3A4FD1] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#4D62DF] cursor-pointer"
                >
                  기존 결과 즉시 열기
                </button>
              </div>
            </div>
          )}

          {phase === 'queued' && (
            <div className="space-y-5">
              <div>
                <p className="text-[13px] font-medium text-[#34D399]">접수 완료 · 백그라운드 연산 대기</p>
                <h3 className="mt-1.5 text-[18px] font-bold text-[#F4F5F8]">
                  신규 전략 요청이 자동 파이프라인에 등록되었습니다
                </h3>
                <p className="mt-2 text-[14px] leading-[1.65] text-[#94A0B4]">
                  예상 소요 시간은 약 4분 20초입니다. 연산이 완료되면 공개 데이터셋에 자동 등록되며 <span className="text-[#F4F5F8] font-medium">{email}</span> 주소로 결과 링크와 데이터 다운로드 안내를 발송합니다.
                </p>
              </div>

              <div className="border-t border-white/[0.08] pt-4 text-[13px] text-[#8C99AE] space-y-1">
                <div>요청 내용: <span className="text-[#CBD5E1]">{title}</span></div>
                <div>조건: <span className="text-[#CBD5E1]">{market} · {rebalance} · 편향 통제 기본 적용</span></div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-[4px] bg-[#3A4FD1] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#4D62DF] cursor-pointer"
                >
                  확인
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
