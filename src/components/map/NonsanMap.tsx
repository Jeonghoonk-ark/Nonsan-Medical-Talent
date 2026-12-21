import type { Region } from '@/domain/types';
import { cn } from '@/lib/utils';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { MapPin, Users, GraduationCap, Stethoscope, Info } from 'lucide-react';

export interface RegionStat {
  applicants: number;
  selected: number;
  scholars: number;
  serving: number;
}

interface NonsanMapProps {
  regions: Region[];
  selectedRegionId: string;
  onSelectRegion: (regionId: string) => void;
  statsByRegion: Record<string, RegionStat>;
  compact?: boolean;
}

export function NonsanMap({
  regions,
  selectedRegionId,
  onSelectRegion,
  statsByRegion,
  compact = false,
}: NonsanMapProps) {
  const selectedRegion = regions.find((r) => r.id === selectedRegionId) ?? regions[0];
  const selectedStats = statsByRegion[selectedRegion?.id ?? ''] ?? {
    applicants: 0,
    selected: 0,
    scholars: 0,
    serving: 0,
  };

  return (
    <div className={cn('grid gap-6', compact ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1 lg:grid-cols-12')}>
      {/* SVG Map Canvas */}
      <div className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-[#0C2535] via-[#143B52] to-[#114A4D] p-4 sm:p-6 text-white relative overflow-hidden border border-[#143B52]/15 shadow-lg">
        <div className="hero-grain absolute inset-0 opacity-40 pointer-events-none" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E4BC7C]">
              Nonsan Priority Area Map (Stylized)
            </p>
            <h3 className="text-base sm:text-lg font-bold">논산시 우선 배정 5개 면 도식도</h3>
          </div>
          <SourceBadge type="PROPOSAL" className="bg-[#D9A75C]/20 text-[#F2D59B] border-[#D9A75C]/40" />
        </div>

        <svg
          viewBox="0 0 560 410"
          role="img"
          aria-label="논산시 우선 배정 5개 면 선택 지도 (광석면, 부적면, 가야곡면, 은진면, 채운면)"
          className="relative z-10 w-full h-auto max-h-[380px] select-none"
        >
          <defs>
            <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="boundaryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(247,245,239,0.09)" />
              <stop offset="100%" stopColor="rgba(14,130,121,0.16)" />
            </linearGradient>
          </defs>

          {/* Stylized Nonsan outer boundary */}
          <path
            d="M80 140 L150 68 L280 54 L418 70 L492 162 L485 288 L412 372 L265 376 L118 358 L62 276 L58 195 Z"
            fill="url(#boundaryGrad)"
            stroke="rgba(247,245,239,0.28)"
            strokeWidth="2"
            strokeDasharray="6 5"
          />

          {/* Subtle connection arcs from central hub to 5 priority myeons */}
          {regions.map((region) => (
            <path
              key={`arc-${region.id}`}
              d={`M 272 204 Q ${(272 + region.mapCoords.cx) / 2} ${(204 + region.mapCoords.cy) / 2 - 18} ${region.mapCoords.cx} ${region.mapCoords.cy}`}
              fill="none"
              stroke={region.id === selectedRegionId ? '#E4BC7C' : 'rgba(247,245,239,0.18)'}
              strokeWidth={region.id === selectedRegionId ? 2 : 1.2}
              strokeDasharray="4 4"
            />
          ))}

          {/* Priority Myeon polygons */}
          {regions.map((region) => {
            const isSelected = region.id === selectedRegionId;
            const stat = statsByRegion[region.id] ?? { applicants: 0, selected: 0, scholars: 0, serving: 0 };
            return (
              <g
                key={region.id}
                role="button"
                tabIndex={0}
                aria-label={`${region.name} 선택 — 모의 지원자 ${stat.applicants}명, 장학생 ${stat.scholars}명`}
                aria-pressed={isSelected}
                onClick={() => onSelectRegion(region.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectRegion(region.id);
                  }
                }}
                className="cursor-pointer focus:outline-none group"
              >
                <path
                  d={region.mapCoords.path}
                  fill={
                    isSelected
                      ? 'rgba(217, 167, 92, 0.36)'
                      : 'rgba(14, 130, 121, 0.34)'
                  }
                  stroke={isSelected ? '#F2D59B' : 'rgba(213, 244, 240, 0.7)'}
                  strokeWidth={isSelected ? 2.8 : 1.5}
                  className="transition-all duration-200 group-hover:fill-[#0E8279]/55"
                  filter={isSelected ? 'url(#glow)' : undefined}
                />
                {/* Pulse ring */}
                {isSelected && (
                  <circle
                    cx={region.mapCoords.cx}
                    cy={region.mapCoords.cy}
                    r="16"
                    fill="none"
                    stroke="#F2D59B"
                    strokeWidth="2"
                    opacity="0.7"
                  >
                    <animate attributeName="r" values="8;22;8" dur="2.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.9;0;0.9" dur="2.6s" repeatCount="indefinite" />
                  </circle>
                )}
                <circle
                  cx={region.mapCoords.cx}
                  cy={region.mapCoords.cy}
                  r={isSelected ? 7.5 : 5.5}
                  fill={isSelected ? '#E4BC7C' : '#F7F5EF'}
                />
                <text
                  x={region.mapCoords.cx}
                  y={region.mapCoords.cy - 14 + (region.mapCoords.labelOffsetY ?? 0)}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={isSelected ? 15 : 13}
                  fontWeight={isSelected ? 800 : 700}
                >
                  {region.name}
                </text>
                <text
                  x={region.mapCoords.cx}
                  y={region.mapCoords.cy + 23}
                  textAnchor="middle"
                  fill={isSelected ? '#FDE6B5' : '#D5F4F0'}
                  fontSize="11"
                  fontWeight="600"
                >
                  지원 {stat.applicants} · 장학생 {stat.scholars}
                </text>
              </g>
            );
          })}

          {/* Reference hub node: Nonsan City Center */}
          <g aria-hidden="true">
            <circle cx="272" cy="204" r="5" fill="#F7F5EF" opacity="0.9" />
            <circle cx="272" cy="204" r="10" fill="none" stroke="rgba(247,245,239,0.45)" strokeWidth="1.5" />
            <text x="272" y="191" textAnchor="middle" fill="rgba(247,245,239,0.85)" fontSize="10" fontWeight="600">
              논산 중심권(참조)
            </text>
          </g>
        </svg>

        {/* Accessible Quick Buttons */}
        <div className="relative z-10 mt-3 flex flex-wrap gap-2">
          {regions.map((region) => (
            <button
              key={`btn-${region.id}`}
              type="button"
              onClick={() => onSelectRegion(region.id)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer',
                region.id === selectedRegionId
                  ? 'bg-[#D9A75C] text-[#0C2535] border-[#E4BC7C]'
                  : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
              )}
            >
              {region.name}
            </button>
          ))}
        </div>

        <p className="relative z-10 mt-3 flex items-start gap-1.5 text-[11px] text-[#F7F5EF]/70">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            본 지도는 정책제안서의 우선 5개 면 개념을 시각화한 도식이며, 미검증 개별 의료기관 위치·개수는 표기하지 않습니다. (기준일: 2026-12 POC)
          </span>
        </p>
      </div>

      {/* Selected Region Detail Panel */}
      {selectedRegion && (
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-2xl bg-white border border-[#143B52]/10 p-5 sm:p-6 shadow-sm flex-1 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECFDF9] text-[#0E8279]">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h4 className="text-xl font-extrabold text-[#0C2535]">
                      {selectedRegion.name}
                    </h4>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#0E8279]">
                    정책제안서상 우선 배정 대상 권역
                  </p>
                </div>
                <SourceBadge type="DEMO_SIMULATED" label="지표 시뮬레이션" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#F7F5EF] p-3 border border-[#143B52]/8">
                  <div className="flex items-center gap-1.5 text-xs text-[#4C6575]">
                    <Users className="h-3.5 w-3.5 text-[#143B52]" aria-hidden="true" />
                    모의 지원자
                  </div>
                  <p className="mt-1 text-2xl font-extrabold text-[#0C2535] tabular-nums">
                    {selectedStats.applicants}
                    <span className="ml-0.5 text-xs font-semibold text-[#4C6575]">명</span>
                  </p>
                </div>
                <div className="rounded-xl bg-[#ECFDF9] p-3 border border-[#0E8279]/15">
                  <div className="flex items-center gap-1.5 text-xs text-[#0A635C]">
                    <GraduationCap className="h-3.5 w-3.5 text-[#0E8279]" aria-hidden="true" />
                    시뮬레이션 장학생
                  </div>
                  <p className="mt-1 text-2xl font-extrabold text-[#0E8279] tabular-nums">
                    {selectedStats.scholars}
                    <span className="ml-0.5 text-xs font-semibold text-[#0A635C]">명</span>
                  </p>
                </div>
                <div className="rounded-xl bg-[#FBF4E7] p-3 border border-[#D9A75C]/25">
                  <div className="text-xs text-[#8F6320]">모의 선정 인원</div>
                  <p className="mt-1 text-xl font-extrabold text-[#8F6320] tabular-nums">
                    {selectedStats.selected}
                    <span className="ml-0.5 text-xs font-semibold">명</span>
                  </p>
                </div>
                <div className="rounded-xl bg-[#143B52] p-3 text-white">
                  <div className="flex items-center gap-1 text-xs text-[#D5F4F0]">
                    <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                    복무 단계(가상)
                  </div>
                  <p className="mt-1 text-xl font-extrabold tabular-nums">
                    {selectedStats.serving}
                    <span className="ml-0.5 text-xs font-semibold text-[#F7F5EF]/80">명</span>
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm leading-relaxed text-[#334E5E]">
                <div>
                  <h5 className="text-xs font-bold text-[#143B52] mb-1">지역 개요</h5>
                  <p className="text-[13px]">{selectedRegion.overview}</p>
                </div>
                <div>
                  <h5 className="text-xs font-bold text-[#143B52] mb-1">제안서 선정 배경</h5>
                  <p className="text-[13px]">{selectedRegion.selectionBackground}</p>
                </div>
                <div>
                  <h5 className="text-xs font-bold text-[#143B52] mb-1">향후 배치 시나리오(가상)</h5>
                  <p className="text-[13px]">{selectedRegion.placementOutlook}</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-rose-50/80 border border-rose-200/80 p-3 text-[11px] text-rose-800 leading-relaxed">
              <strong>데이터 유의사항:</strong> 공식 의료기관별·연도별 현황 및 인구 통계는 실사업 추진 전 재검증이 필요하며, 본 화면의 인원 수치는 POC 시연용 가상 데이터입니다.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
