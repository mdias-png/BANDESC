export const competencyBadgeCatalog = [
  {
    name: 'Liderança Acadêmica',
    description:
      'Reconhece estudantes que organizam oficinas, monitorias ou grupos de estudo com retorno positivo dos participantes.',
    criteria:
      'Iniciativa aprovada com pelo menos 3 participantes e média de feedback igual ou superior a 4,0, ou concessão por Impacto Coletivo.',
  },
  {
    name: 'Agente de Transformação',
    description:
      'Reconhece estudantes protagonistas de ações colaborativas que fortalecem o ambiente escolar e o senso de comunidade.',
    criteria:
      'Iniciativa concluída com engajamento contínuo e avaliações positivas, ou concessão por Impacto Coletivo.',
  },
];

export const impactRegulation = {
  monthlyStaffLimit: 600,
  projectCap: 300,
  approvalThreshold: 150,
};

export const sponsorshipFund = {
  name: 'Fundo de Patrocínio de Iniciativas Estudantis',
  totalBudget: 2500,
};

export const initiatives = [
  {
    id: 'ini-001',
    title: 'Oficina de Redação Colaborativa',
    category: 'Linguagens e Escrita',
    description:
      'Encontros semanais entre estudantes para praticar argumentação, repertório sociocultural e revisão solidária de textos.',
    leaderId: 'aluno-001',
    leaderName: 'Lia Monteiro',
    classroom: '3º Informática',
    status: 'em_andamento',
    sponsorshipGoal: 300,
    fundingReleased: 100,
    impactAwarded: 80,
    createdAt: '2026-11-10T10:00:00.000Z',
    participants: ['aluno-002', 'aluno-004', 'aluno-007', 'aluno-013'],
    milestones: [
      {
        id: 'ms-ini-001-1',
        label: 'Etapa 1 · Mobilização inicial',
        minParticipants: 3,
        minFeedbacks: 1,
        amount: 100,
        released: true,
        releasedAt: '2026-11-18T14:20:00.000Z',
        releasedBy: 'Renato Alves',
      },
      {
        id: 'ms-ini-001-2',
        label: 'Etapa 2 · Engajamento contínuo',
        minParticipants: 4,
        minFeedbacks: 3,
        amount: 100,
        released: false,
        releasedAt: null,
        releasedBy: null,
      },
      {
        id: 'ms-ini-001-3',
        label: 'Etapa 3 · Consolidação do ciclo',
        minParticipants: 6,
        minFeedbacks: 4,
        amount: 100,
        released: false,
        releasedAt: null,
        releasedBy: null,
      },
    ],
    feedbacks: [
      {
        id: 'fb-001',
        authorId: 'aluno-007',
        rating: 5,
        comment:
          'Consegui estruturar minha proposta de intervenção com muito mais segurança depois das rodas de revisão.',
        createdAt: '2026-11-16T16:15:00.000Z',
      },
      {
        id: 'fb-002',
        authorId: 'aluno-002',
        rating: 4,
        comment:
          'O ambiente é acolhedor e ninguém tem receio de tirar dúvidas sobre coesão e argumentos.',
        createdAt: '2026-11-24T15:40:00.000Z',
      },
      {
        id: 'fb-003',
        authorId: 'aluno-013',
        rating: 5,
        comment:
          'As trocas entre colegas tornaram a escrita bem mais leve e me ajudaram a planejar meus estudos.',
        createdAt: '2026-12-01T17:05:00.000Z',
      },
    ],
  },
  {
    id: 'ini-002',
    title: 'Clube de Lógica e Monitoria Aberta',
    category: 'Tecnologia e Exatas',
    description:
      'Resolução colaborativa de desafios de lógica, algoritmos e matemática aplicada para todas as turmas.',
    leaderId: 'aluno-004',
    leaderName: 'Theo Carvalho',
    classroom: '2º Informática',
    status: 'em_andamento',
    sponsorshipGoal: 240,
    fundingReleased: 80,
    impactAwarded: 0,
    createdAt: '2026-11-14T11:30:00.000Z',
    participants: ['aluno-006', 'aluno-010'],
    milestones: [
      {
        id: 'ms-ini-002-1',
        label: 'Etapa 1 · Abertura do clube',
        minParticipants: 2,
        minFeedbacks: 1,
        amount: 80,
        released: true,
        releasedAt: '2026-11-22T09:45:00.000Z',
        releasedBy: 'Renato Alves',
      },
      {
        id: 'ms-ini-002-2',
        label: 'Etapa 2 · Expansão das monitorias',
        minParticipants: 4,
        minFeedbacks: 2,
        amount: 80,
        released: false,
        releasedAt: null,
        releasedBy: null,
      },
      {
        id: 'ms-ini-002-3',
        label: 'Etapa 3 · Mostra de desafios',
        minParticipants: 6,
        minFeedbacks: 4,
        amount: 80,
        released: false,
        releasedAt: null,
        releasedBy: null,
      },
    ],
    feedbacks: [
      {
        id: 'fb-004',
        authorId: 'aluno-010',
        rating: 5,
        comment:
          'Resolver problemas em dupla facilitou entender laços de repetição que eu achava difíceis.',
        createdAt: '2026-11-21T14:50:00.000Z',
      },
    ],
  },
  {
    id: 'ini-003',
    title: 'Oficina de Reaproveitamento Têxtil Criativo',
    category: 'Sustentabilidade e Cultura',
    description:
      'Oficina prática para transformar retalhos em estojos e ecobags educativas, integrando alunos de diferentes cursos.',
    leaderId: 'aluno-003',
    leaderName: 'Maya Ribeiro',
    classroom: '3º Vestuário',
    status: 'pendente',
    sponsorshipGoal: 270,
    fundingReleased: 0,
    impactAwarded: 0,
    createdAt: '2026-12-02T13:15:00.000Z',
    participants: [],
    milestones: [
      {
        id: 'ms-ini-003-1',
        label: 'Etapa 1 · Planejamento e inscrições',
        minParticipants: 3,
        minFeedbacks: 1,
        amount: 90,
        released: false,
        releasedAt: null,
        releasedBy: null,
      },
      {
        id: 'ms-ini-003-2',
        label: 'Etapa 2 · Oficinas práticas',
        minParticipants: 5,
        minFeedbacks: 3,
        amount: 90,
        released: false,
        releasedAt: null,
        releasedBy: null,
      },
      {
        id: 'ms-ini-003-3',
        label: 'Etapa 3 · Exposição aberta no campus',
        minParticipants: 7,
        minFeedbacks: 5,
        amount: 90,
        released: false,
        releasedAt: null,
        releasedBy: null,
      },
    ],
    feedbacks: [],
  },
];

export const initialImpactIssuances = [
  {
    id: 'imp-demo-001',
    eventId: 'impacto-redacao-001',
    initiativeId: 'ini-001',
    initiativeTitle: 'Oficina de Redação Colaborativa',
    studentId: 'aluno-001',
    studentName: 'Lia Monteiro',
    impactDescription:
      'Condução de três encontros semanais de revisão solidária de redação com participação ativa de colegas.',
    participantsCount: 4,
    amount: 80,
    xpAmount: 25,
    grantedBadge: 'Liderança Acadêmica',
    staffId: 'srv-001',
    responsible: 'Professora Marina Lopes',
    status: 'approved',
    decidedBy: null,
    date: '2026-11-25T16:00:00.000Z',
  },
];
