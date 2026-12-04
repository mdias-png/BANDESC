import { useState } from 'react';
import { getInitials } from '../utils/format.js';
import { isSafePhotoUrl } from '../utils/validation.js';

export default function PhotoAvatar({ student, size = '', publicMode = false }) {
  const [failedUrl, setFailedUrl] = useState(null);

  const safeUrl = isSafePhotoUrl(student?.fotoUrl) ? student.fotoUrl : null;
  const imageFailed = Boolean(safeUrl && failedUrl === safeUrl);
  const showImage = Boolean(student?.autorizouFoto && safeUrl && !imageFailed);
  const labelSource =
    publicMode && student?.usarApelidoNoRanking
      ? student?.nickname || student?.name
      : student?.name;

  return (
    <span className={`person-avatar ${size}`.trim()} aria-hidden="true">
      {showImage ? (
        <img
          src={safeUrl}
          alt={`Avatar de ${labelSource || 'Estudante'}`}
          loading="lazy"
          onError={() => setFailedUrl(safeUrl)}
        />
      ) : (
        <span>{getInitials(labelSource)}</span>
      )}
    </span>
  );
}
