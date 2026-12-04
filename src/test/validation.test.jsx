import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import PhotoAvatar from '../components/PhotoAvatar.jsx';
import { isSafePhotoUrl, validatePhotoUrl } from '../utils/validation.js';

describe('Validação de fotoUrl e fallback do PhotoAvatar', () => {
  it('aceita URL https válida e vazio para remoção', () => {
    expect(validatePhotoUrl('https://exemplo.com/avatar.png')).toEqual({
      ok: true,
      value: 'https://exemplo.com/avatar.png',
    });
    expect(validatePhotoUrl('')).toEqual({ ok: true, value: null });
    expect(isSafePhotoUrl('https://cdn.escola.edu.br/img.webp')).toBe(true);
  });

  it('rejeita javascript:, data:, http: e strings inválidas', () => {
    expect(validatePhotoUrl('javascript:alert(1)').ok).toBe(false);
    expect(validatePhotoUrl('data:image/svg+xml,<svg/>').ok).toBe(false);
    expect(validatePhotoUrl('http://exemplo.com/foto.png').ok).toBe(false);
    expect(validatePhotoUrl('nao-e-uma-url').ok).toBe(false);
    expect(isSafePhotoUrl('javascript:alert(1)')).toBe(false);
  });

  it('PhotoAvatar renderiza iniciais como fallback quando fotoUrl não for https', () => {
    render(
      <PhotoAvatar
        student={{
          name: 'Lia Monteiro',
          autorizouFoto: true,
          fotoUrl: 'javascript:alert(1)',
        }}
      />
    );

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('LM')).toBeInTheDocument();
  });
});
