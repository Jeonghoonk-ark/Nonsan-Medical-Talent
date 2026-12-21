import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { NonsanMap, type RegionStat } from '@/components/map/NonsanMap';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { Card } from '@/components/ui/Card';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn } from '@/lib/utils';

export function RegionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { regions, applications, scholars } = useNmtStore();
  const initialSelected = searchParams.get('selected') ?? regions[0]?.id ?? 'gwangseok';
  const [selectedId, setSelectedId] = useState(initialSelected);

  const statsByRegion = useMemo(() => {
    const map: Record<string, RegionStat> = {};
    for (const r of regions) {
      const regionApps = applications.filter((a) => a.regionId === r.id);
      const regionScholars = scholars.filter((s) => s.regionId === r.id);
      map[r.id] = {
        applicants: regionApps.length,
        selected: regionApps.filter((a) => a.status === 'SELECTED').length,
        scholars: regionScholars.length,
        serving: regionScholars.filter(
          (s) => s.phase === 'SERVING' || s.phase === 'COMPLETED'
        ).length,
      };
    }
    return map;
  }, [regions, applications, scholars]);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setSearchParams({ selected: id });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="space-y-2.5 max-w-3xl">
        <div className="flex flex-wrap gap-2">
          <SourceBadge type="PROPOSAL" label="우선 배정 5개 면 제안" />
          <SourceBadge type="DEMO_SIMULATED" label="실시간 시연 집계 연동" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C2535] tracking-tight">
          지역 의료지도 (우선 배정 5개 면)
        </h1>
        <p className="text-sm sm:text-base text-[#3D5A6B]">
          광석·부적·가야곡·은진·채운면을 선택해 정책제안서상 배경과 모의 지원·장학생·복무 시뮬레이션 현황을 확인하세요.
        </p>
      </div>

      <NonsanMap
        regions={regions}
        selectedRegionId={selectedId}
        onSelectRegion={handleSelect}
        statsByRegion={statsByRegion}
      />

      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-[#0C2535]">5개 면 한눈에 비교 (가상 집계)</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {regions.map((region) => {
            const stat = statsByRegion[region.id];
            const active = region.id === selectedId;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => handleSelect(region.id)}
                className="text-left cursor-pointer"
              >
                <Card
                  hoverable
                  className={cn(
                    'p-4 h-full transition',
                    active && 'ring-2 ring-[#0E8279] border-[#0E8279]'
                  )}
                >
                  <p className="text-base font-extrabold text-[#0C2535]">{region.name}</p>
                  <div className="mt-3 space-y-1.5 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-[#5A7383]">모의 지원</span>
                      <span className="font-bold text-[#143B52]">{stat.applicants}명</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5A7383]">선정(시연)</span>
                      <span className="font-bold text-[#8F6320]">{stat.selected}명</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5A7383]">장학생</span>
                      <span className="font-bold text-[#0E8279]">{stat.scholars}명</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5A7383]">복무(가상)</span>
                      <span className="font-bold text-[#0C2535]">{stat.serving}명</span>
                    </div>
                  </div>
                </Card>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
