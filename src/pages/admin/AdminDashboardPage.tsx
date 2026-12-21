import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  Cell,
} from 'recharts';
import {
  Users,
  Clock,
  CheckCircle2,
  GraduationCap,
  AlertTriangle,
  ShieldAlert,
  ArrowRight,
  FileWarning,
  Activity,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { Button } from '@/components/ui/Button';
import { DEFAULT_BUDGET_INPUT, calculateBudgetSimulation } from '@/domain/budget';
import { SCHOLAR_PHASE_META } from '@/domain/transitions';
import { useNmtStore } from '@/repositories/useNmtStore';
import { formatDateTime, formatEok } from '@/lib/utils';

export function AdminDashboardPage() {
  const {
    applications,
    scholars,
    regions,
    policyVerifications,
    auditLogs,
  } = useNmtStore();

  const totalApps = applications.length;
  const inReviewApps = applications.filter((a) =>
    ['SUBMITTED', 'DOC_REVIEW', 'ASSESSMENT', 'INTERVIEW', 'DECISION_PENDING'].includes(a.status)
  ).length;
  const selectedApps = applications.filter((a) => a.status === 'SELECTED').length;
  const activeScholars = scholars.length;

  const openAlerts = scholars.flatMap((s) =>
    s.alerts
      .filter((a) => a.status === 'OPEN')
      .map((a) => ({ ...a, scholarAlias: s.alias, scholarId: s.id }))
  );

  const pendingCredentialScholars = scholars.filter((s) =>
    s.credentials.some((c) => c.status !== 'VERIFIED_DEMO')
  );

  const funnelData = useMemo(
    () => [
      { stage: '접수완료', count: applications.filter((a) => a.status === 'SUBMITTED').length, color: '#38BDF8' },
      { stage: '서류검토', count: applications.filter((a) => a.status === 'DOC_REVIEW').length, color: '#6366F1' },
      { stage: '기초평가', count: applications.filter((a) => a.status === 'ASSESSMENT').length, color: '#8B5CF6' },
      { stage: '면접·의결', count: applications.filter((a) => ['INTERVIEW', 'DECISION_PENDING'].includes(a.status)).length, color: '#D9A75C' },
      { stage: '선정(시연)', count: applications.filter((a) => a.status === 'SELECTED').length, color: '#0E8279' },
      { stage: '미선발', count: applications.filter((a) => a.status === 'NOT_SELECTED').length, color: '#E11D48' },
    ],
    [applications]
  );

  const regionData = useMemo(
    () =>
      regions.map((r) => ({
        name: r.name,
        지원자: applications.filter((a) => a.regionId === r.id).length,
        장학생: scholars.filter((s) => s.regionId === r.id).length,
      })),
    [regions, applications, scholars]
  );

  const budgetPreview = useMemo(
    () => calculateBudgetSimulation(DEFAULT_BUDGET_INPUT),
    []
  );

  const budgetChartData = budgetPreview.firstSixYearRows.map((row) => ({
    label: row.label,
    집행액억: Number((row.cashOutflow / 100_000_000).toFixed(1)),
  }));

  const phaseBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    scholars.forEach((s) => {
      const label = SCHOLAR_PHASE_META[s.phase].macroLabel;
      counts.set(label, (counts.get(label) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [scholars]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap gap-2">
            <SourceBadge type="DEMO_SIMULATED" label="실시간 시연 집계" />
            <SourceBadge type="PROPOSAL" label="N=5 기준 예산 연동" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C2535] tracking-tight">
            운영 대시보드
          </h1>
          <p className="text-xs sm:text-sm text-[#4C6575]">
            논산시 지역 사랑 의사 인재 양성 전주기 현황을 한눈에 파악합니다.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/applications">
            <Button variant="teal" size="sm">지원자 심사 이동</Button>
          </Link>
          <Link to="/admin/budget">
            <Button variant="outline" size="sm">예산 시뮬레이터</Button>
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {[
          { label: '총 모의 신청 건수', value: totalApps, unit: '건', icon: Users, tone: 'text-[#143B52] bg-[#E6EEF3]', sub: '신규 모의 접수 즉시 반영' },
          { label: '심사 진행 중', value: inReviewApps, unit: '건', icon: Clock, tone: 'text-[#8F6320] bg-[#FBF4E7]', sub: '서류~의결 대기' },
          { label: '모의 선발 인원', value: selectedApps, unit: '명', icon: CheckCircle2, tone: 'text-[#0E8279] bg-[#ECFDF9]', sub: '장학생 자동 생성 연계' },
          { label: '양성 진행 장학생', value: activeScholars, unit: '명', icon: GraduationCap, tone: 'text-white bg-[#143B52]', sub: `학업 경보 ${openAlerts.length}건 대기` },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold text-[#4C6575]">{kpi.label}</p>
                <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl shrink-0 ${kpi.tone}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-[#0C2535] tabular-nums">
                  {kpi.value}
                  <span className="ml-1 text-sm font-semibold text-[#5A7383]">{kpi.unit}</span>
                </p>
                <p className="text-[11px] text-[#0E8279] font-medium mt-1">{kpi.sub}</p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#0C2535]">지원자 심사 퍼널 (시연)</h2>
              <p className="text-[11px] text-[#5A7383]">단계별 현재 건수 분포</p>
            </div>
            <SourceBadge type="DEMO_SIMULATED" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#334E5E' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5A7383' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#cbd5e1', fontSize: 12 }}
                  formatter={(v: number) => [`${v}건`, '인원']}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {funnelData.map((entry) => (
                    <Cell key={entry.stage} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#0C2535]">우선 5개 면별 지원·장학생 현황</h2>
              <p className="text-[11px] text-[#5A7383]">시뮬레이션 코호트 기준</p>
            </div>
            <SourceBadge type="DEMO_SIMULATED" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#334E5E' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5A7383' }} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="지원자" fill="#143B52" radius={[6, 6, 0, 0]} />
                <Bar dataKey="장학생" fill="#0E8279" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-[#0C2535]">
                첫 6개년 연차별 현금 집행 시뮬레이션 (N=5 기준)
              </h2>
              <p className="text-[11px] text-[#5A7383]">
                누적 현금지출 <strong>{formatEok(budgetPreview.sixYearCashTotal, 0)}</strong> (전체 30명 약정 {formatEok(budgetPreview.totalCohortCommitment, 0)}과 별도)
              </p>
            </div>
            <Link to="/admin/budget" className="text-xs font-bold text-[#0E8279] hover:underline">
              시나리오 조정 →
            </Link>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={budgetChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="cashGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0E8279" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0E8279" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#334E5E' }} />
                <YAxis tick={{ fontSize: 11, fill: '#5A7383' }} unit="억" />
                <Tooltip
                  contentStyle={{ borderRadius: 12, fontSize: 12 }}
                  formatter={(v: number) => [`${v}억 원`, '연간 현금 집행']}
                />
                <Area
                  type="monotone"
                  dataKey="집행액억"
                  stroke="#0E8279"
                  strokeWidth={2.5}
                  fill="url(#cashGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-[#0C2535]">장학생 전주기 단계 분포</h2>
          <div className="space-y-2.5">
            {phaseBreakdown.map((item) => {
              const pct = activeScholars > 0 ? Math.round((item.count / activeScholars) * 100) : 0;
              return (
                <div key={item.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#143B52]">{item.name}</span>
                    <span className="text-[#0E8279] tabular-nums">{item.count}명 ({pct}%)</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#143B52]/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#143B52] to-[#0E8279]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Actionable Alerts & Recent Logs */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#0C2535] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
              조치 필요 알림 (경보 {openAlerts.length} · 검증 미완료 {pendingCredentialScholars.length})
            </h2>
            <Link to="/admin/scholars" className="text-xs font-bold text-[#0E8279] hover:underline">
              관리하기 →
            </Link>
          </div>
          <div className="space-y-2.5">
            {openAlerts.length === 0 ? (
              <p className="rounded-xl bg-[#ECFDF9] p-3 text-xs text-[#0A635C]">
                현재 미조치 학업·출결 위험 경보가 없습니다.
              </p>
            ) : (
              openAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-900">
                      [{alert.scholarAlias}] {alert.title}
                    </span>
                    <span className="rounded-full bg-amber-200/70 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                      {alert.severity === 'HIGH' ? '주의 높음' : '보통'}
                    </span>
                  </div>
                  <p className="text-amber-800">{alert.description}</p>
                </div>
              ))
            )}

            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-800 flex items-start gap-2">
              <FileWarning className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <strong>정책 전제 검증 필요 {policyVerifications.length}건</strong>
                <p className="mt-0.5 text-[11px]">
                  해외 의대 국내 인정, 조기유학 보호체계, 의무복무 법적 검토 등 공식 확인 전 항목이 유지되고 있습니다.
                </p>
                <Link to="/admin/analytics" className="inline-flex items-center gap-1 mt-1 font-bold underline">
                  검증 목록 확인 <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#0C2535] flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#0E8279]" aria-hidden="true" />
              최근 감사로그 (시연)
            </h2>
            <Link to="/admin/governance" className="text-xs font-bold text-[#0E8279] hover:underline">
              전체 보기 →
            </Link>
          </div>
          <div className="space-y-2">
            {auditLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="rounded-xl bg-[#F7F5EF]/80 border border-[#143B52]/8 px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#0C2535]">{log.action}</span>
                  <span className="text-[10px] text-[#5A7383] tabular-nums">
                    {formatDateTime(log.timestamp)}
                  </span>
                </div>
                <p className="text-[11px] text-[#4C6575] mt-0.5">{log.summary}</p>
                <p className="text-[10px] text-[#0E8279] font-semibold mt-0.5">
                  <ShieldAlert className="inline h-3 w-3 mr-0.5" aria-hidden="true" />
                  {log.actorAlias} · {log.resourceId}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
