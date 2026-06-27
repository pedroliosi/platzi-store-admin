import { CanDeactivateFn } from '@angular/router';

export interface TemAlteracoesPendentes {
  temAlteracoesPendentes: () => boolean;
}

export const alteracoesPendentesGuard: CanDeactivateFn<TemAlteracoesPendentes> = (componente) => {
  if (!componente.temAlteracoesPendentes()) {
    return true;
  }

  return window.confirm('Existem alteracoes nao salvas. Deseja sair mesmo assim?');
};
