import { HttpInterceptorFn } from '@angular/common/http';

const API_URL = 'https://api.escuelajs.co/api/v1';
const CHAVE_TOKEN = 'platzi_store_token_acesso';

export const autenticacaoInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  const token = localStorage.getItem(CHAVE_TOKEN);
  const requisicaoDaApi = requisicao.url.startsWith(API_URL);

  if (!token || !requisicaoDaApi) {
    return proximo(requisicao);
  }

  return proximo(
    requisicao.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    }),
  );
};
