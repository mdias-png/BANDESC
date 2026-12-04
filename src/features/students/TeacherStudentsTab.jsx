import { useMemo, useState } from 'react';
import { Info, Search } from 'lucide-react';
import PhotoAvatar from '../../components/PhotoAvatar.jsx';

export default function TeacherStudentsTab({ students }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredStudents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return students;
    return students.filter((student) =>
      `${student.name} ${student.enrollment} ${student.course} ${student.classroom}`
        .toLowerCase()
        .includes(query)
    );
  }, [students, searchTerm]);

  return (
    <section className="admin-table" aria-labelledby="students-table-heading">
      <div className="admin-table-head">
        <b id="students-table-heading">Estudantes fictícios ({filteredStudents.length})</b>
        <label className="search-field">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            placeholder="Buscar por nome, matrícula ou turma"
            aria-label="Buscar estudante"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </label>
      </div>

      {filteredStudents.length > 0 ? (
        filteredStudents.map((student) => (
          <div className="admin-row" key={student.id}>
            <PhotoAvatar student={student} size="rank-avatar" />
            <span>
              <b>{student.name}</b>
              <small>
                {student.enrollment} · {student.course} · {student.classroom}
              </small>
            </span>
            <strong>{student.xp} XP</strong>
          </div>
        ))
      ) : (
        <div className="empty-state-box">
          <Info size={16} aria-hidden="true" />
          <span>Nenhum estudante encontrado para &ldquo;{searchTerm}&rdquo;.</span>
        </div>
      )}
    </section>
  );
}
