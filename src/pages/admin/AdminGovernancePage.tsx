import { useState } from 'react';
import { Eye, EyeOff, ShieldCheck, CheckCircle2, ScrollText } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { ROLE_META } from '@/domain/transitions';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn, formatDateTime } from '@/lib/utils';

const RBAC_MATRIX = [
  { menu: '공개 포털·자격체크·배움터', citizen: '열람/체험', applicant: '열람/신청', admin: '전체', operator: '열람', reviewer: '열람' },
  { menu: '지원자 심사 평가 기록', citizen: '-', applicant: '-', admin: '작성 가능', operator: '제한', reviewer: '작성 가능' },
  { menu: '최종 선정·미선발 의결', citizen: '-', applicant: '-', admin: '실행 가능', operator: '불가', reviewer: '불가' },
  { menu: '장학생 학업·경보 조치', citizen: '-', applicant: '-', admin: '전체', operator: '실행 가능', reviewer: '불가' },
  { menu: '공지 게시·숨김 / 정책 메모', citizen: '-', applicant: '-', admin: '실행 가능', operator: '불가', reviewer: '불가' },
];

export function AdminGovernancePage() {
  const { notices, auditLogs, currentRole, toggleNoticeVisibility } = useNmtStore();
  const [logFilter, setLogFilter] = useState<string>('ALL');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const filteredLogs =
    logFilter === 'ALL'
      ? auditLogs
      : auditLogs.filter((l) => l.resourceType === logFilter);

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="flex flex-wrap gap-2">
          <SourceBadge type="DEMO_SIMULATED" label="거버넌스·감사로그 시연" />
          <span className="inline-flex items-center rounded-full bg-[#143B52] text-white px-2.5 py-0.5 text-[11px] font-bold">
            현재 권한: {ROLE_META[currentRole].shortLabel}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C2535] tracking-tight">
          공지·권한·감사로그
        </h1>
        <p className="text-xs sm:text-sm text-[#4C6575]">
          공지 게시 상태 제어(시민 포털 실시간 반영), 역할별 접근 권한 구조, 주요 변경 감사로그를 확인합니다.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className={cn(
            'rounded-xl border px-4 py-3 text-xs font-bold flex items-center gap-2',
            feedback.ok
              ? 'bg-[#ECFDF9] border-[#0E8279]/30 text-[#0A635C]'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          )}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Notices Management */}
      <Card className="p-5 space-y-4">
        <h2 className="text-sm font-extrabold text-[#0C2535]">공지사항 게시/숨김 제어</h2>
        <div className="divide-y divide-[#143B52]/10">
          {notices.map((n) => (
            <div
              key={n.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold bg-[#143B52]/8 px-2 py-0.5 rounded">
                    {n.category}
                  </span>
                  <span
                    className={cn(
                      'text-[10px] font-bold px-2 py-0.5 rounded-full',
                      n.visible ? 'bg-[#ECFDF9] text-[#0E8279]' : 'bg-slate-200 text-slate-600'
                    )}
                  >
                    {n.visible ? '게시 중' : '숨김'}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#0C2535] mt-1">{n.title}</p>
              </div>
              <Button
                variant={n.visible ? 'outline' : 'teal'}
                size="sm"
                disabled={currentRole !== 'ADMIN_NONSAN'}
                onClick={() => {
                  const res = toggleNoticeVisibility(n.id);
                  setFeedback({ ok: res.ok, msg: res.message });
                }}
              >
                {n.visible ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    숨김
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    게시
                  </>
                )}
              </Button>
            </div>
          ))}
        </div>
      </Card>

      {/* RBAC Matrix */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-[#0C2535] flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#0E8279]" aria-hidden="true" />
            역할별 접근 제어(RBAC) 설계안
          </h2>
          <span className="text-[11px] text-[#5A7383]">
            * 정식 구축 시 서버단 API 권한 검증으로 강제됩니다.
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F5EF] border-b border-[#143B52]/10 font-bold text-[#143B52]">
              <tr>
                <th className="px-3 py-2.5">기능 영역</th>
                <th className="px-3 py-2.5">시민</th>
                <th className="px-3 py-2.5">지원 학생</th>
                <th className="px-3 py-2.5">논산시 담당자</th>
                <th className="px-3 py-2.5">운영기관</th>
                <th className="px-3 py-2.5">심사위원</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#143B52]/8">
              {RBAC_MATRIX.map((row) => (
                <tr key={row.menu}>
                  <td className="px-3 py-2.5 font-bold text-[#0C2535]">{row.menu}</td>
                  <td className="px-3 py-2.5">{row.citizen}</td>
                  <td className="px-3 py-2.5">{row.applicant}</td>
                  <td className="px-3 py-2.5 font-bold text-[#0E8279]">{row.admin}</td>
                  <td className="px-3 py-2.5">{row.operator}</td>
                  <td className="px-3 py-2.5">{row.reviewer}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Audit Logs */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-extrabold text-[#0C2535] flex items-center gap-2">
            <ScrollText className="h-4 w-4 text-[#143B52]" aria-hidden="true" />
            감사로그 ({filteredLogs.length}건)
          </h2>
          <select
            value={logFilter}
            onChange={(e) => setLogFilter(e.target.value)}
            aria-label="로그 유형 필터"
            className="rounded-lg border border-[#143B52]/20 bg-white px-2.5 py-1.5 text-xs font-semibold"
          >
            <option value="ALL">전체 유형</option>
            <option value="APPLICATION">지원·심사</option>
            <option value="SCHOLAR">장학생</option>
            <option value="CREDENTIAL">면허 검증</option>
            <option value="ALERT">학업 경보</option>
            <option value="PLACEMENT">복무 배치</option>
            <option value="NOTICE">공지</option>
            <option value="POLICY">정책 검증</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F5EF] border-b border-[#143B52]/10 font-bold text-[#143B52]">
              <tr>
                <th className="px-3 py-2.5">일시</th>
                <th className="px-3 py-2.5">수행 역할</th>
                <th className="px-3 py-2.5">작업</th>
                <th className="px-3 py-2.5">대상 ID</th>
                <th className="px-3 py-2.5">상세 요약</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#143B52]/8">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F7F5EF]/50">
                  <td className="px-3 py-2.5 tabular-nums whitespace-nowrap text-[#5A7383]">
                    {formatDateTime(log.timestamp)}
                  </td>
                  <td className="px-3 py-2.5 font-semibold whitespace-nowrap">{log.actorAlias}</td>
                  <td className="px-3 py-2.5 font-bold text-[#0E8279] whitespace-nowrap">{log.action}</td>
                  <td className="px-3 py-2.5 tabular-nums whitespace-nowrap">{log.resourceId}</td>
                  <td className="px-3 py-2.5 text-[#334E5E]">{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
