import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { CredenciaisLogin, PerfilUsuario, RespostaLogin } from '../modelos/loja.modelos';

const API_URL = 'https://api.escuelajs.co/api/v1';
const CHAVE_TOKEN = 'platzi_store_token_acesso';
const CHAVE_REFRESH = 'platzi_store_token_refresh';

@Injectable({ providedIn: 'root' })
export class AutenticacaoService {
  readonly usuarioAtual = signal<PerfilUsuario | null>(null);

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
  ) {}

  entrar(credenciais: CredenciaisLogin): Observable<RespostaLogin> {
    return this.http.post<RespostaLogin>(`${API_URL}/auth/login`, credenciais).pipe(
      tap((resposta) => {
        localStorage.setItem(CHAVE_TOKEN, resposta.access_token);
        localStorage.setItem(CHAVE_REFRESH, resposta.refresh_token);
      }),
    );
  }

  carregarPerfil(): Observable<PerfilUsuario> {
    return this.http.get<PerfilUsuario>(`${API_URL}/auth/profile`).pipe(
      tap((perfil) => {
        this.usuarioAtual.set(perfil);
      }),
    );
  }

  sair(): void {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_REFRESH);
    this.usuarioAtual.set(null);
    this.router.navigateByUrl('/login');
  }

  obterToken(): string | null {
    return localStorage.getItem(CHAVE_TOKEN);
  }

  estaAutenticado(): boolean {
    return Boolean(this.obterToken());
  }
}
