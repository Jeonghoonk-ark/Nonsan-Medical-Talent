import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Globe2,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  LayoutDashboard,
  Users,
  Clock,
  FileCheck2,
  HeartHandshake,
} from 'lucide-react';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn } from '@/lib/utils';

const HERO_SLIDE_DURATION_MS = 6000;

const HERO_SLIDES = [
  {
    id: 'vision',
    code: '01',
    label: '비전',
    caption: '미래형 공공의료 · 지역 출신 의사의 새로운 기준',
    image: '/images/hero-nonsan-dawn.jpg?v=2',
    objectPosition: 'object-right sm:object-center',
  },
  {
    id: 'discovery',
    code: '02',
    label: '인재발굴',
    caption: '관내 중3 지역인재 발굴 · 보편 교육복지 진로 배움터',
    image: '/images/hero-student-dream.jpg?v=1',
    objectPosition: 'object-right sm:object-center',
  },
  {
    id: 'education',
    code: '03',
    label: '의학교육',
    caption: '글로벌 의학교육 6년 · 전주기 학업·멘토링 관리',
    image: '/images/journey-medical-campus.jpg?v=2',
    objectPosition: 'object-center',
  },
  {
    id: 'service',
    code: '04',
    label: '지역복무',
    caption: '국내 면허 검증 후 고향 복귀 · 6년 지역 의료복무',
    image: '/images/journey-hometown-care.jpg?v=2',
    objectPosition: 'object-center',
  },
];

const JOURNEY_STAGES = [
  {
    step: '01',
    title: '지역인재 발굴',
    period: '관내 중학교 3학년',
    description: '논산에서 9년 이상 성장한 학생이 의료 진로를 탐색하고 사전 자격 체크와 진로 배움터를 통해 첫 걸음을 준비합니다.',
    icon: Sparkles,
    badge: '제안서상 목표' as const,
    image: '/images/hero-student-dream.jpg?v=1',
    imageCaption: '논산의 미래 의료인재, 지역에서 시작되는 의학의 꿈',
  },
  {
    step: '02',
    title: '공정 선발·예비교육',
    period: '서류 · 기초평가 · 면접',
    description: '투명한 단계별 평가와 선발위원회 심의(시연)를 거쳐 연 5명(예시)을 선발하고 기초과학·언어 예비교육을 지원합니다.',
    icon: Users,
    badge: '제안서상 목표' as const,
    image: '/images/journey-medical-campus.jpg?v=2',
    imageCaption: '수학·생명과학·화학·영어 집중 예비교육(예시)',
  },
  {
    step: '03',
    title: '해외 의과대학 6년',
    period: '연 4,000만 원 상한(제안)',
    description: '학기별 성취도·출결·생활 멘토링을 통합 관리하고 조기 위험 경보를 통해 장기 유학 기간의 학업 안정을 돕습니다.',
    icon: Globe2,
    badge: '공식 검증 필요' as const,
    image: '/images/journey-medical-campus.jpg?v=2',
    imageCaption: '전주기 학업·출결·장학금 시뮬레이션 관리',
  },
  {
    step: '04',
    title: '국내 면허 검증·취득',
    period: '인정 · 예비시험 · 국시',
    description: '해외 의대 국내 인정 여부 확인, 예비시험, 국가시험을 엄격히 분리 관리하며 공식 확인 전에는 완료로 표시하지 않습니다.',
    icon: FileCheck2,
    badge: '공식 검증 필요' as const,
    image: '/images/journey-medical-campus.jpg?v=2',
    imageCaption: '3단계 공식 자격 검증 가드레일 적용',
  },
  {
    step: '05',
    title: '지정 면 배치 계획',
    period: '우선 5개 면 검토',
    description: '광석·부적·가야곡·은진·채운면 등 의료접근성 취약 권역을 중심으로 정착지원과 배치 계획을 사전 설계합니다.',
    icon: MapPin,
    badge: '제안서상 목표' as const,
    image: '/images/journey-hometown-care.jpg?v=2',
    imageCaption: '고향으로 돌아오는 맞춤형 복무 배치 시나리오',
  },
  {
    step: '06',
    title: '6년 지역 의료복무',
    period: '논산의 건강한 미래로',
    description: '논산에서 자란 의사가 다시 고향의 1차 진료와 예방 건강관리를 책임지는 선순환 지역 의료 생태계를 지향합니다.',
    icon: HeartHandshake,
    badge: '제안서상 목표' as const,
    image: '/images/journey-hometown-care.jpg?v=2',
    imageCaption: '다시 논산의 이웃을 지키는 지속 가능한 지역의료',
  },
];

const KEY_METRICS = [
  { label: '연간 시범 선발 목표', value: '연 5명', sub: '우선 5개 면 중심', icon: Users },
  { label: '1인 지원 상한(6년)', value: '최대 2.4억', sub: '연 4,000만 원 상한 제안', icon: GraduationCap },
  { label: '복무 목표 기간', value: '6년 복무', sub: '국내 면허 취득 후', icon: Clock },
  { label: '보편 교육복지 대상', value: '전 학생', sub: '진로·진학 배움터 개방', icon: BookOpen },
];

export function HomePage() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 600], [0, prefersReducedMotion ? 0 : 80]);
  const heroOpacity = useTransform(scrollY, [0, 480], [1, prefersReducedMotion ? 1 : 0.72]);

  const { regions, faqs, setRole } = useNmtStore();
  const [heroIndex, setHeroIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isHeroHovered, setIsHeroHovered] = useState(false);
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);

  const shouldRotate = isAutoPlaying && !isHeroHovered && !prefersReducedMotion;

  useEffect(() => {
    if (!shouldRotate) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, HERO_SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [shouldRotate]);

  const activeHeroSlide = HERO_SLIDES[heroIndex];
  const activeStage = JOURNEY_STAGES[activeStageIndex];

  const handlePrevHero = () => {
    setHeroIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNextHero = () => {
    setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const fadeUp = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <div className="space-y-0">
      {/* 1. CINEMATIC DYNAMIC INTRO HERO (4-SLIDE ROTATION) */}
      <section
        aria-label="논산시 지역 사랑 의사 주요 비전 슬라이드"
        onMouseEnter={() => setIsHeroHovered(true)}
        onMouseLeave={() => setIsHeroHovered(false)}
        className="relative min-h-[82vh] sm:min-h-[86vh] flex items-center overflow-hidden bg-[#0C2535] text-white"
      >
        {/* Parallax Rotating Generated Backgrounds */}
        <motion.div
          style={{ y: heroBgY, opacity: heroOpacity }}
          className="absolute inset-0 will-change-transform"
          aria-hidden="true"
        >
          <AnimatePresence mode="sync">
            <motion.img
              key={activeHeroSlide.id}
              src={activeHeroSlide.image}
              alt=""
              loading="eager"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.04 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1.0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
              transition={{
                opacity: { duration: 0.9, ease: 'easeInOut' },
                scale: { duration: 6.2, ease: 'easeOut' },
              }}
              className={cn(
                'absolute inset-0 h-full w-full object-cover',
                activeHeroSlide.objectPosition
              )}
            />
          </AnimatePresence>
          {/* Deep Navy/Teal editorial gradient scrim for legibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#081A25]/92 via-[#0C2535]/72 to-[#0E8279]/18" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081A25]/88 via-transparent to-[#081A25]/45" />
          <div className="hero-grain absolute inset-0 opacity-30" />
        </motion.div>

        {/* Animated Journey Arc SVG Overlay (Respects Reduced Motion) */}
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none opacity-45 hidden md:block"
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="journeyTrail" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0E8279" stopOpacity="0" />
              <stop offset="45%" stopColor="#2EB5AA" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#E4BC7C" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <motion.path
            d="M 160 660 C 480 420, 860 540, 1280 260"
            fill="none"
            stroke="url(#journeyTrail)"
            strokeWidth="2.5"
            strokeDasharray="1400"
            initial={prefersReducedMotion ? undefined : { strokeDashoffset: 1400, opacity: 0 }}
            animate={prefersReducedMotion ? undefined : { strokeDashoffset: 0, opacity: 1 }}
            transition={{ duration: 1.8, ease: 'easeOut', delay: 0.3 }}
          />
          <motion.circle
            cx="1280"
            cy="260"
            r="7"
            fill="#E4BC7C"
            initial={prefersReducedMotion ? undefined : { scale: 0, opacity: 0 }}
            animate={prefersReducedMotion ? undefined : { scale: [1, 1.5, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 2.8, repeat: Infinity, delay: 1.8 }}
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-7xl w-full px-4 sm:px-6 py-16 sm:py-24">
          <div className="max-w-2xl space-y-6">
            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-wrap items-center gap-2"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/20 px-3 py-1 text-xs font-semibold text-[#F2D59B]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                논산시 「지역 사랑 의사」 인재 양성 통합 포털
              </span>
              <span className="inline-flex items-center rounded-full bg-[#0E8279]/35 border border-[#2EB5AA]/50 px-2.5 py-1 text-[11px] font-semibold text-[#ECFDF9]">
                정책제안 POC · 시연용
              </span>
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.18] text-white"
            >
              논산에서 시작된 꿈,
              <br />
              <span className="bg-gradient-to-r from-[#E4BC7C] via-[#F2D59B] to-[#6EE7DF] bg-clip-text text-transparent">
                다시 논산의 건강한 미래로.
              </span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.22 }}
              className="text-base sm:text-lg text-[#F7F5EF]/88 leading-relaxed max-w-xl"
            >
              논산에서 자란 인재, 다시 논산의 건강을 지키다.
              <br className="hidden sm:block" />
              지역인재 발굴부터 선발·교육·해외 의대 유학·국내 면허 검증·지역 복무까지
              전주기를 투명하게 잇는 에듀테크 기반 공공의료 플랫폼 POC입니다.
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.34 }}
              className="flex flex-wrap gap-3 pt-2"
            >
              <Link to="/eligibility">
                <Button variant="teal" size="lg" className="shadow-lg shadow-[#0E8279]/30">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  자격 사전체크
                </Button>
              </Link>
              <Link to="/apply">
                <Button
                  size="lg"
                  className="bg-white text-[#0C2535] hover:bg-[#F7F5EF] shadow-lg"
                >
                  모의 지원하기
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link
                to="/admin"
                onClick={() => setRole('ADMIN_NONSAN')}
              >
                <Button
                  variant="ghost"
                  size="lg"
                  className="text-white border border-white/30 bg-white/10 hover:bg-white/20 backdrop-blur-sm"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  관리자 시연 보기
                </Button>
              </Link>
            </motion.div>

            {/* Micro Narrative Flow */}
            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.48 }}
              className="pt-5 flex flex-wrap items-center gap-2 text-xs text-[#D5F4F0]/90 font-medium"
            >
              {['지역 성장', '인재 선발', '해외 의학교육', '국내 면허 검증', '고향 지역복무'].map(
                (label, idx, arr) => (
                  <span key={label} className="inline-flex items-center gap-2">
                    <span className="rounded-md bg-white/10 px-2.5 py-1 border border-white/15">
                      {label}
                    </span>
                    {idx < arr.length - 1 && (
                      <ArrowRight className="h-3 w-3 text-[#E4BC7C]" aria-hidden="true" />
                    )}
                  </span>
                )
              )}
            </motion.div>
            {/* Live Scene Caption + Interactive 4-Slide Controls */}
            <div className="pt-4 space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#F2D59B] font-semibold">
                <span className="inline-flex h-2 w-2 rounded-full bg-[#2EB5AA]" aria-hidden="true" />
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activeHeroSlide.id}
                    initial={prefersReducedMotion ? undefined : { opacity: 0, y: 4 }}
                    animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.3 }}
                  >
                    {activeHeroSlide.code} {activeHeroSlide.label} — {activeHeroSlide.caption}
                  </motion.span>
                </AnimatePresence>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="히어로 장면 선택">
                  {HERO_SLIDES.map((slide, idx) => {
                    const isActive = idx === heroIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`${slide.code} ${slide.label} 장면 보기`}
                        onClick={() => setHeroIndex(idx)}
                        className={cn(
                          'relative overflow-hidden rounded-full border px-3 py-1.5 text-[11px] font-bold transition cursor-pointer backdrop-blur-sm',
                          isActive
                            ? 'bg-white/20 text-white border-[#E4BC7C]/70'
                            : 'bg-white/6 text-white/70 border-white/15 hover:bg-white/12 hover:text-white'
                        )}
                      >
                        <span className="relative z-10 flex items-center gap-1.5">
                          <span className={cn('text-[10px]', isActive ? 'text-[#E4BC7C]' : 'text-white/50')}>
                            {slide.code}
                          </span>
                          {slide.label}
                        </span>
                        {isActive && shouldRotate && (
                          <motion.span
                            key={`progress-${slide.id}-${heroIndex}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: HERO_SLIDE_DURATION_MS / 1000, ease: 'linear' }}
                            className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-[#2EB5AA] to-[#E4BC7C]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 ml-1">
                  <button
                    type="button"
                    onClick={handlePrevHero}
                    aria-label="이전 장면"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/8 text-white/85 hover:bg-white/20 hover:text-white transition cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAutoPlaying((prev) => !prev)}
                    aria-label={isAutoPlaying ? '자동 전환 일시정지' : '자동 전환 재생'}
                    aria-pressed={!isAutoPlaying}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/8 text-white/85 hover:bg-white/20 hover:text-white transition cursor-pointer"
                  >
                    {isAutoPlaying ? (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleNextHero}
                    aria-label="다음 장면"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/8 text-white/85 hover:bg-white/20 hover:text-white transition cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <a
          href="#overview"
          aria-label="아래 사업 소개로 스크롤"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 hidden sm:flex flex-col items-center gap-1 text-[11px] text-white/75 hover:text-white transition"
        >
          <span>여정 살펴보기</span>
          <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
        </a>
      </section>

      {/* 2. KEY PROPOSAL FIGURES */}
      <section id="overview" className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 -mt-10 sm:-mt-14">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {KEY_METRICS.map((metric) => {
            const Icon = metric.icon;
            return (
              <Card
                key={metric.label}
                hoverable
                className="p-4 sm:p-6 bg-white/95 backdrop-blur-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF9] text-[#0E8279]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <SourceBadge type="PROPOSAL" className="text-[10px] px-2" />
                </div>
                <p className="mt-3 text-xs font-semibold text-[#5A7383]">{metric.label}</p>
                <p className="mt-0.5 text-2xl sm:text-[28px] font-extrabold text-[#0C2535] tracking-tight tabular-nums">
                  {metric.value}
                </p>
                <p className="mt-1 text-[11px] text-[#0E8279] font-medium">{metric.sub}</p>
              </Card>
            );
          })}
        </div>
        <p className="mt-2.5 text-right text-[11px] text-[#5A7383]">
          * 위 수치는 정책제안서상 시범 목표값이며 확정된 사업 규모나 예산이 아닙니다.
        </p>
      </section>

      {/* 3. CORE VALUE & WHY THIS MATTERS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-20">
        <motion.div {...fadeUp} className="grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <SourceBadge type="PROPOSAL" label="사업 추진 핵심 가치" />
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0C2535] tracking-tight leading-snug">
              한 사람의 의사를 넘어,
              <br />
              지역의 신뢰받는 내일을 설계합니다.
            </h2>
            <p className="text-sm sm:text-base text-[#3D5A6B] leading-relaxed">
              정책 설명, 선발, 해외 교육, 장학금 집행, 면허 준비, 지역복무가 분절되면
              장기 양성 사업을 일관되게 관리하기 어렵습니다. 본 통합 포털은 시민의
              이해와 담당자의 전주기 관리를 하나의 흐름으로 연결합니다.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/about">
                <Button variant="outline">
                  사업소개 자세히 보기
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/journey">
                <Button variant="secondary">인재 성장 타임라인</Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-3 gap-4">
            {[
              {
                title: '시민 친화 투명성',
                desc: '제안서상 목표, 가상 시연 데이터, 공식 검증 필요 항목을 명확히 구분해 신뢰감을 높입니다.',
                icon: ShieldCheck,
                tone: 'bg-[#143B52] text-white',
              },
              {
                title: '전주기 통합 관리',
                desc: '모의 지원부터 최종 선정, 장학생 학업 경보, 면허 검증, 복무 배치까지 끊김 없이 이어집니다.',
                icon: Stethoscope,
                tone: 'bg-[#0E8279] text-white',
              },
              {
                title: '보편 교육복지 확장',
                desc: '선발 인원뿐 아니라 논산시 전체 학생·학부모가 진로·진학 배움터를 자유롭게 이용합니다.',
                icon: BookOpen,
                tone: 'bg-[#D9A75C] text-[#0C2535]',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} hoverable className="p-5 flex flex-col gap-3">
                  <span className={cn('inline-flex h-11 w-11 items-center justify-center rounded-xl', item.tone)}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-base font-bold text-[#0C2535]">{item.title}</h3>
                  <p className="text-[13px] leading-relaxed text-[#4C6575]">{item.desc}</p>
                </Card>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* 4. INTERACTIVE 6-STAGE JOURNEY SHOWCASE */}
      <section className="bg-white border-y border-[#143B52]/10 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
          <motion.div {...fadeUp} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <SourceBadge type="DEMO_SIMULATED" label="6단계 전주기 로드맵" />
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0C2535] tracking-tight">
                지역에서 시작해 다시 고향으로 돌아오는 여정
              </h2>
              <p className="text-sm sm:text-base text-[#4C6575]">
                단계를 선택하여 인재 양성 전 과정과 검증 가드레일을 확인해 보세요.
              </p>
            </div>
            <Link to="/journey">
              <Button variant="outline" size="sm">
                장학생 여정 체험하기
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </motion.div>

          <div className="grid gap-6 lg:grid-cols-12 items-stretch">
            {/* Stage Selector Steps */}
            <div className="lg:col-span-5 space-y-2.5">
              {JOURNEY_STAGES.map((stage, idx) => {
                const Icon = stage.icon;
                const isActive = idx === activeStageIndex;
                return (
                  <button
                    key={stage.step}
                    type="button"
                    onClick={() => setActiveStageIndex(idx)}
                    aria-pressed={isActive}
                    className={cn(
                      'w-full text-left rounded-2xl p-4 border transition-all duration-200 flex items-start gap-3.5 cursor-pointer',
                      isActive
                        ? 'bg-[#143B52] text-white border-[#143B52] shadow-lg'
                        : 'bg-[#F7F5EF]/70 text-[#143B52] border-[#143B52]/10 hover:bg-[#ECFDF9] hover:border-[#0E8279]/30'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold',
                        isActive ? 'bg-[#0E8279] text-white' : 'bg-white text-[#143B52] border border-[#143B52]/10'
                      )}
                    >
                      {stage.step}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm sm:text-[15px]">{stage.title}</span>
                        <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-[#E4BC7C]' : 'text-[#0E8279]')} aria-hidden="true" />
                      </div>
                      <p className={cn('text-xs mt-0.5', isActive ? 'text-[#D5F4F0]' : 'text-[#5A7383]')}>
                        {stage.period}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Stage Visual Card */}
            <div className="lg:col-span-7 rounded-3xl overflow-hidden bg-[#0C2535] text-white flex flex-col shadow-xl border border-[#143B52]/15">
              <div className="relative h-64 sm:h-80 overflow-hidden">
                <img
                  key={activeStage.image + activeStage.step}
                  src={activeStage.image}
                  alt={activeStage.imageCaption}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0C2535] via-[#0C2535]/20 to-transparent" />
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="rounded-full bg-[#0C2535]/75 backdrop-blur-md border border-white/20 px-3 py-1 text-xs font-bold text-[#E4BC7C]">
                    STEP {activeStage.step} / 06
                  </span>
                  <SourceBadge
                    type={activeStage.badge === '공식 검증 필요' ? 'VERIFICATION_REQUIRED' : 'PROPOSAL'}
                  />
                </div>
                <p className="absolute bottom-3 left-5 right-5 text-xs text-[#F7F5EF]/85">
                  {activeStage.imageCaption}
                </p>
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {activeStage.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#F7F5EF]/85 leading-relaxed">
                    {activeStage.description}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/15">
                  <span className="text-xs text-[#D5F4F0] font-semibold">
                    단계 기준: {activeStage.period}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveStageIndex((i) => Math.max(0, i - 1))}
                      disabled={activeStageIndex === 0}
                      className="rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                    >
                      이전 단계
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveStageIndex((i) => Math.min(JOURNEY_STAGES.length - 1, i + 1))}
                      disabled={activeStageIndex === JOURNEY_STAGES.length - 1}
                      className="rounded-lg bg-[#0E8279] px-3 py-1.5 text-xs font-semibold hover:bg-[#149B90] disabled:opacity-40 cursor-pointer"
                    >
                      다음 단계
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRIORITY 5 MYEONS PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-20 space-y-8">
        <motion.div {...fadeUp} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <SourceBadge type="PROPOSAL" label="우선 배정 제안 권역" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C2535] tracking-tight">
              논산시 우선 배정 대상 5개 면
            </h2>
            <p className="text-sm text-[#4C6575]">
              정책제안서상 의료접근성 취약 권역으로 제시된 5개 면을 중심으로 시뮬레이션합니다.
            </p>
          </div>
          <Link to="/regions">
            <Button variant="primary" size="sm">
              인터랙티브 지도 열기
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {regions.map((region) => (
            <Link key={region.id} to={`/regions?selected=${region.id}`} className="group">
              <Card hoverable className="p-5 h-full flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECFDF9] text-[#0E8279] group-hover:bg-[#0E8279] group-hover:text-white transition-colors">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-[10px] font-bold text-[#0E8279] bg-[#ECFDF9] px-2 py-0.5 rounded-full">
                      우선 배정(안)
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-extrabold text-[#0C2535]">
                    {region.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#4C6575] leading-relaxed line-clamp-3">
                    {region.overview}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#143B52] group-hover:text-[#0E8279] transition">
                  상세 시나리오 보기
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. VISUAL TRUST BANNER: DEMO WORKFLOW */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-16">
        <div className="relative rounded-3xl overflow-hidden bg-[#143B52] text-white shadow-xl">
          <img
            src="/images/journey-hometown-care.jpg?v=2"
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-35"
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0C2535]/95 via-[#143B52]/85 to-[#0E8279]/50" />
          <div className="relative z-10 p-7 sm:p-12 grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-8 space-y-3">
              <SourceBadge type="DEMO_SIMULATED" label="설명회·제안 시연 시나리오" className="bg-white/15 text-[#F2D59B] border-white/25" />
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                시민 모의신청부터 관리자 선발·예산 시뮬레이션까지
                <br className="hidden sm:block" />
                지금 바로 직접 체험해 보세요
              </h2>
              <p className="text-sm text-[#F7F5EF]/85 max-w-2xl leading-relaxed">
                신청서 1건을 모의 제출하면 관리자 대시보드에 즉시 반영됩니다.
                심사·최종선정·장학생 자동 생성·학업 위험 경보 조치·예산 비교(42억 vs 72억)까지
                하나의 일관된 데이터 흐름으로 시연할 수 있습니다.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:flex-col gap-3">
              <Link to="/apply" className="w-full sm:w-auto lg:w-full">
                <Button variant="teal" size="lg" className="w-full justify-center">
                  모의 지원 체험 시작
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link
                to="/admin"
                onClick={() => setRole('ADMIN_NONSAN')}
                className="w-full sm:w-auto lg:w-full"
              >
                <Button
                  size="lg"
                  className="w-full justify-center bg-white text-[#0C2535] hover:bg-[#F7F5EF]"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  관리자 대시보드 열기
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ PREVIEW */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 pb-8 space-y-6">
        <div className="text-center space-y-2">
          <SourceBadge type="VERIFICATION_REQUIRED" label="투명한 정보 안내" />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C2535]">
            자주 묻는 질문
          </h2>
        </div>
        <div className="space-y-2.5">
          {faqs.slice(0, 4).map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <Card key={faq.id} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#F7F5EF]/60 transition cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#0E8279] bg-[#ECFDF9] px-2 py-0.5 rounded-md">
                      {faq.category}
                    </span>
                    <span className="text-sm sm:text-[15px] font-bold text-[#0C2535]">
                      {faq.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-[#5A7383] transition-transform',
                      isOpen && 'rotate-180 text-[#0E8279]'
                    )}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-1 text-[13px] leading-relaxed text-[#3D5A6B] border-t border-[#143B52]/8 bg-[#F7F5EF]/40">
                    {faq.answer}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
        <div className="text-center">
          <Link to="/notices">
            <Button variant="ghost" size="sm">
              공지·FAQ 전체 보기
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
