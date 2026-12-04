import { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  ChevronRight,
  GraduationCap,
  Keyboard,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useDemoStore } from '../store/useDemoStore.js';

export default function LoginPage({ onLogin, onResetDemo }) {
  const [profile, setProfile] = useState('student');
  const [accountNumber, setAccountNumber] = useState('');
  const [loginError, setLoginError] = useState('');

  const students = useDemoStore((state) => state.students);
  const staff = useDemoStore((state) => state.staff);

  const selectedStudentEnrollment = students.some((student) => student.enrollment === accountNumber)
    ? accountNumber
    : '';
  const selectedStaffSiape = staff.some((member) => member.siape === accountNumber)
    ? accountNumber
    : '';

  const handleProfileChange = (nextProfile) => {
    setProfile(nextProfile);
    setAccountNumber('');
    setLoginError('');
  };

  const handleStudentSelect = (event) => {
    const nextEnrollment = event.target.value;
    setAccountNumber(nextEnrollment);
    setLoginError('');
  };

  const handleStaffSelect = (event) => {
    const nextSiape = event.target.value;
    setAccountNumber(nextSiape);
    setLoginError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleaned = accountNumber.trim();

    if (profile === 'student') {
      const matchedStudent = students.find((student) => student.enrollment === cleaned);
      if (matchedStudent) {
        setLoginError('');
        onLogin({ role: 'student', staffId: null, studentId: matchedStudent.id });
        return;
      }
      setLoginError(
        `Conta não encontrada. Escolha um estudante ou use uma matrícula de ${students[0]?.enrollment || '20260001'} a ${students[students.length - 1]?.enrollment || '20260015'}.`
      );
      return;
    }

    const matchedStaff = staff.find((member) => member.siape === cleaned);
    if (matchedStaff) {
      setLoginError('');
      onLogin({ role: 'teacher', staffId: matchedStaff.id, studentId: null });
      return;
    }

    setLoginError(
      'Acesso não encontrado. Use um SIAPE de demonstração (900001 a 900005).'
    );
  };

  return (
    <div className="login-page">
      <div className="login-bg-decor" aria-hidden="true">
        <span className="login-bg-wave-right" />
        <span className="login-bg-wave-left" />
        <BookOpen className="login-bg-book" size={180} strokeWidth={1.15} />
      </div>

      <section className="login-card fade-slide-up" aria-labelledby="login-heading">
        <span className="login-card-accent" aria-hidden="true" />

        <div className="brand login-brand">
          <span className="brand-mark" aria-hidden="true">
            B
          </span>
          <span className="brand-copy">
            BANESC
            <small>Banco Escolar</small>
          </span>
        </div>

        <span className="login-kicker">ACESSO AO BANESC</span>
        <h1 id="login-heading">Como deseja entrar?</h1>
        <p>Escolha um perfil para explorar a demonstração educativa.</p>

        <div className="profile-choice" role="group" aria-label="Escolha o perfil">
          <button
            type="button"
            className={profile === 'student' ? 'chosen' : ''}
            aria-pressed={profile === 'student'}
            onClick={() => handleProfileChange('student')}
          >
            <GraduationCap size={18} aria-hidden="true" />
            <span>Sou estudante</span>
          </button>

          <button
            type="button"
            className={profile === 'teacher' ? 'chosen' : ''}
            aria-pressed={profile === 'teacher'}
            onClick={() => handleProfileChange('teacher')}
          >
            <Briefcase size={18} aria-hidden="true" />
            <span>Sou professor/servidor</span>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {profile === 'student' && (
            <div className="login-field">
              <label htmlFor="student-select">Entrar como… (estudante simulado)</label>
              <select
                id="student-select"
                value={selectedStudentEnrollment}
                onChange={handleStudentSelect}
              >
                <option value="">Selecione um dos {students.length} estudantes...</option>
                {students.map((student) => (
                  <option key={student.id} value={student.enrollment}>
                    {student.name} · {student.enrollment} ({student.classroom})
                  </option>
                ))}
              </select>
            </div>
          )}

          {profile === 'teacher' && (
            <div className="login-field">
              <label htmlFor="staff-select">Entrar como… (servidor/gestão simulado)</label>
              <select
                id="staff-select"
                value={selectedStaffSiape}
                onChange={handleStaffSelect}
              >
                <option value="">Selecione um perfil institucional...</option>
                {staff.map((member) => (
                  <option key={member.id} value={member.siape}>
                    {member.name} · {member.role} (SIAPE {member.siape})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="login-field">
            <label htmlFor="account">
              {profile === 'student'
                ? 'Ou digite a matrícula de demonstração'
                : 'SIAPE de demonstração'}
            </label>
            <div className="login-input-wrap">
              <input
                id="account"
                inputMode="numeric"
                autoComplete="off"
                placeholder={
                  profile === 'student'
                    ? `Ex.: ${students[0]?.enrollment || '20260001'}`
                    : 'Ex.: 900001'
                }
                value={accountNumber}
                onChange={(event) => {
                  setAccountNumber(event.target.value.replace(/\D/g, ''));
                  setLoginError('');
                }}
              />
              <Keyboard className="login-input-icon" size={17} aria-hidden="true" />
            </div>
          </div>

          {loginError && (
            <div className="login-error" role="alert">
              {loginError}
            </div>
          )}

          <button type="submit" className="login-submit">
            <span>Acessar demonstração</span>
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        </form>

        <div className="quick-fill-row">
          <button
            type="button"
            className="qr-demo"
            onClick={() => {
              setProfile('student');
              setAccountNumber(students[0]?.enrollment || '20260001');
              setLoginError('');
            }}
          >
            <GraduationCap size={15} aria-hidden="true" />
            <span>Preencher estudante ({students[0]?.enrollment || '20260001'})</span>
          </button>

          <button
            type="button"
            className="qr-demo"
            onClick={() => {
              setProfile('teacher');
              setAccountNumber(staff[0]?.siape || '900001');
              setLoginError('');
            }}
          >
            <Briefcase size={15} aria-hidden="true" />
            <span>Preencher servidor ({staff[0]?.siape || '900001'})</span>
          </button>
        </div>

        <div className="login-footer">
          <div className="login-note">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>Ambiente fictício, sem cadastro e sem dados pessoais reais.</span>
          </div>

          <small className="demo-account">
            <span>
              Estudantes: <b>{students[0]?.enrollment || '20260001'}</b> a{' '}
              <b>{students[students.length - 1]?.enrollment || '20260015'}</b>
            </span>
            <span>
              Servidores: <b>900001</b> a <b>900005</b>
            </span>
          </small>
        </div>

        {onResetDemo && (
          <div className="login-reset-row">
            <button type="button" className="login-reset-btn" onClick={onResetDemo}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>Resetar demonstração</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
