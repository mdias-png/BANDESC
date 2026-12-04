import { useMemo } from 'react';
import {
  BadgeCheck,
  BarChart3,
  ClipboardList,
  HeartHandshake,
  Home,
  Lightbulb,
  ShieldCheck,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react';
import { computeClassroomStats } from '../components/ClassChallengesSection.jsx';
import { useDemoStore } from '../store/useDemoStore.js';

export const ALL_TEACHER_PAGES = [
  {
    name: 'Painel',
    slug: 'painel',
    icon: Home,
    roles: [
      'Professora',
      'Direção de Ensino',
      'Cantina',
      'Orientação Educacional / Psicologia',
      'Reitoria',
    ],
  },
  { name: 'Governança', slug: 'governanca', icon: BarChart3, roles: ['Direção de Ensino', 'Reitoria'] },
  {
    name: 'Acolhimento',
    slug: 'acolhimento',
    icon: HeartHandshake,
    roles: ['Orientação Educacional / Psicologia'],
  },
  { name: 'Turmas', slug: 'turmas', icon: Trophy, roles: ['Professora', 'Direção de Ensino'] },
  { name: 'Estudantes', slug: 'estudantes', icon: Users, roles: ['Professora', 'Direção de Ensino'] },
  { name: 'Emissões', slug: 'emissoes', icon: Wallet, roles: ['Professora', 'Direção de Ensino'] },
  { name: 'Iniciativas', slug: 'iniciativas', icon: Lightbulb, roles: ['Professora', 'Direção de Ensino'] },
  { name: 'Missões', slug: 'missoes', icon: BadgeCheck, roles: ['Professora', 'Direção de Ensino'] },
  { name: 'Pedidos', slug: 'pedidos', icon: ClipboardList, roles: ['Professora', 'Direção de Ensino', 'Cantina'] },
  {
    name: 'Auditoria',
    slug: 'auditoria',
    icon: ShieldCheck,
    roles: ['Professora', 'Direção de Ensino', 'Orientação Educacional / Psicologia', 'Reitoria'],
  },
];

export const TEACHER_SLUG_TO_TAB = Object.fromEntries(ALL_TEACHER_PAGES.map((p) => [p.slug, p.name]));
export const TEACHER_TAB_TO_SLUG = Object.fromEntries(ALL_TEACHER_PAGES.map((p) => [p.name, p.slug]));

export function useTeacherSelectors() {
  const students = useDemoStore((state) => state.students);
  const staff = useDemoStore((state) => state.staff);
  const activeStaffId = useDemoStore((state) => state.activeStaffId);
  const orders = useDemoStore((state) => state.orders);
  const missions = useDemoStore((state) => state.missions);
  const missionCompletions = useDemoStore((state) => state.missionCompletions);
  const issuances = useDemoStore((state) => state.issuances);
  const initiatives = useDemoStore((state) => state.initiatives);
  const sponsorshipFund = useDemoStore((state) => state.sponsorshipFund);
  const impactIssuances = useDemoStore((state) => state.impactIssuances);
  const impactRegulation = useDemoStore((state) => state.impactRegulation);
  const competencyBadgeCatalog = useDemoStore((state) => state.competencyBadgeCatalog);
  const campuses = useDemoStore((state) => state.campuses);
  const classChallenges = useDemoStore((state) => state.classChallenges);
  const ladderLevels = useDemoStore((state) => state.ladderLevels);
  const tutoringSessions = useDemoStore((state) => state.tutoringSessions);
  const riskAlerts = useDemoStore((state) => state.riskAlerts);
  const diagnosticConfig = useDemoStore((state) => state.diagnosticConfig);
  const audit = useDemoStore((state) => state.audit);

  const activeStaff = useMemo(
    () => staff.find((member) => member.id === activeStaffId) || staff[0],
    [staff, activeStaffId]
  );

  const isDirector = activeStaff.role === 'Direção de Ensino';
  const isCounselor = activeStaff.role === 'Orientação Educacional / Psicologia';
  const isRector = activeStaff.role === 'Reitoria';
  const canAccessGovernance = isDirector || isRector;
  const canIssueImpact =
    activeStaff.role === 'Professora' || activeStaff.role === 'Direção de Ensino';

  const visiblePages = useMemo(
    () => ALL_TEACHER_PAGES.filter((page) => page.roles.includes(activeStaff.role)),
    [activeStaff.role]
  );

  const activeInitiatives = useMemo(
    () => (initiatives || []).filter((item) => item.status !== 'pendente'),
    [initiatives]
  );
  const pendingOrdersCount = useMemo(
    () => orders.filter((order) => order.status === 'pending').length,
    [orders]
  );
  const totalIssued = useMemo(
    () => issuances.reduce((sum, entry) => sum + entry.amount, 0),
    [issuances]
  );
  const pendingInitiativesCount = useMemo(
    () => (initiatives || []).filter((item) => item.status === 'pendente').length,
    [initiatives]
  );
  const pendingImpactIssuances = useMemo(
    () => (impactIssuances || []).filter((item) => item.status === 'pending'),
    [impactIssuances]
  );
  const fundReleasedTotal = useMemo(
    () => (initiatives || []).reduce((sum, item) => sum + (Number(item.fundingReleased) || 0), 0),
    [initiatives]
  );
  const fundRemaining = Math.max(0, (sponsorshipFund?.totalBudget || 2500) - fundReleasedTotal);

  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const staffMonthlyImpactUsed = useMemo(
    () =>
      (impactIssuances || [])
        .filter(
          (entry) =>
            entry.staffId === activeStaff.id &&
            entry.status !== 'rejected' &&
            String(entry.date || '').slice(0, 7) === currentMonthKey
        )
        .reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0),
    [impactIssuances, activeStaff.id, currentMonthKey]
  );

  const campusNameMap = useMemo(
    () => new Map((campuses || []).map((campus) => [campus.id, campus.name])),
    [campuses]
  );
  const newAlertsCount = useMemo(
    () => (riskAlerts || []).filter((alert) => alert.status === 'novo').length,
    [riskAlerts]
  );
  const inCareAlertsCount = useMemo(
    () => (riskAlerts || []).filter((alert) => alert.status === 'em_acolhimento').length,
    [riskAlerts]
  );
  const resolvedAlertsCount = useMemo(
    () => (riskAlerts || []).filter((alert) => alert.status === 'acompanhado').length,
    [riskAlerts]
  );
  const avgNetworkEngagement = useMemo(() => {
    if (!(campuses || []).length) return 0;
    return Math.round(
      campuses.reduce((sum, c) => sum + (Number(c.engagementIndex) || 0), 0) / campuses.length
    );
  }, [campuses]);

  const pendingTutoringSessions = useMemo(
    () => (tutoringSessions || []).filter((entry) => entry.status === 'pending'),
    [tutoringSessions]
  );

  const allClassroomSummaries = useMemo(() => {
    const names = [
      ...new Set([
        ...(classChallenges || []).map((entry) => entry.classroom),
        ...students.map((student) => student.classroom),
      ]),
    ].filter(Boolean);

    return names
      .map((classroom) => {
        const challenge = (classChallenges || []).find((entry) => entry.classroom === classroom);
        return computeClassroomStats({
          classroom,
          challenge,
          students,
          missionCompletions,
          tutoringSessions: tutoringSessions || [],
          ladderLevels: ladderLevels || [],
        });
      })
      .sort((a, b) => b.progressPct - a.progressPct || a.classroom.localeCompare(b.classroom));
  }, [classChallenges, students, missionCompletions, tutoringSessions, ladderLevels]);

  const visibleAudit = useMemo(() => {
    const isSensitive = (entry) => {
      const text = `${entry.action || ''} ${entry.detail || ''} ${entry.targetId || ''}`.toLowerCase();
      return (
        text.includes('sigiloso') ||
        text.includes('acolhimento') ||
        text.includes('diagnóstico precoce')
      );
    };
    if (activeStaff.role === 'Cantina') return [];
    if (activeStaff.role === 'Professora') return audit.filter((entry) => !isSensitive(entry));
    if (isCounselor) {
      return audit.filter((entry) => isSensitive(entry) || entry.actorId === activeStaff.id);
    }
    return audit;
  }, [audit, activeStaff.role, activeStaff.id, isCounselor]);

  return {
    students,
    orders,
    missions,
    missionCompletions,
    issuances,
    initiatives,
    impactIssuances,
    impactRegulation,
    competencyBadgeCatalog,
    campuses,
    tutoringSessions,
    riskAlerts,
    diagnosticConfig,
    audit,
    activeStaff,
    isDirector,
    isCounselor,
    isRector,
    canAccessGovernance,
    canIssueImpact,
    visiblePages,
    activeInitiatives,
    pendingOrdersCount,
    totalIssued,
    pendingInitiativesCount,
    pendingImpactIssuances,
    fundReleasedTotal,
    fundRemaining,
    staffMonthlyImpactUsed,
    campusNameMap,
    newAlertsCount,
    inCareAlertsCount,
    resolvedAlertsCount,
    avgNetworkEngagement,
    pendingTutoringSessions,
    allClassroomSummaries,
    visibleAudit,
  };
}
