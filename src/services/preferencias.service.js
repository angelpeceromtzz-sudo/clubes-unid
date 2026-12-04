import { request } from './api-core';

export const preferenciasService = {
  getCatalogoIntereses: () => request('/catalogos/intereses'),

  getPreferencias: () => request('/me/preferencias'),

  guardarPreferencias: (datos) =>
    request('/me/preferencias', {
      method: 'PUT',
      body: JSON.stringify(datos),
    }),

  omitirOnboarding: () => request('/me/preferencias/omitir', { method: 'POST' }),

  getClubesConvocatorias: () => request('/me/preferencias/clubes-convocatorias'),

  suscribirClubConvocatorias: (idClub) =>
    request(`/me/preferencias/clubes-convocatorias/${idClub}`, { method: 'POST' }),

  quitarClubConvocatorias: (idClub) =>
    request(`/me/preferencias/clubes-convocatorias/${idClub}`, { method: 'DELETE' }),
};
