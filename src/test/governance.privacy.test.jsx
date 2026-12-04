import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { domAnimation, LazyMotion } from 'framer-motion';
import GovernanceDashboard from '../components/GovernanceDashboard.jsx';
import { campuses, students, tutoringSessions } from '../data/demo.js';

describe('Privacidade do GovernanceDashboard', () => {
  it('nunca expõe nomes nem matrículas individuais e aplica mínimo N = 5 em agrupamentos', () => {
    const { container } = render(
      <LazyMotion features={domAnimation}>
        <GovernanceDashboard
          campuses={campuses}
          students={students}
          missionCompletions={[]}
          tutoringSessions={tutoringSessions}
          canManageNetwork={false}
        />
      </LazyMotion>
    );

    const renderedText = container.textContent || '';

    // Nenhum nome nem matrícula de estudante deve aparecer na tela de governança
    for (const student of students) {
      expect(renderedText).not.toContain(student.name);
      expect(renderedText).not.toContain(student.enrollment);
    }

    // Por Curso (N = 5 em cada curso) deve exibir métricas agregadas
    expect(screen.getByText('Informática')).toBeInTheDocument();
    expect(screen.getByText('Administração')).toBeInTheDocument();
    expect(screen.getByText('Vestuário')).toBeInTheDocument();

    // Alternando para Por Turma (N = 2 ou 3 < 5), todas as turmas devem ser protegidas
    fireEvent.click(screen.getByRole('tab', { name: /Por Turma/i }));
    const protectedBadges = screen.getAllByText(/Protegido \(N < 5\)/i);
    expect(protectedBadges.length).toBeGreaterThanOrEqual(6);
  });
});
