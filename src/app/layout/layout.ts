import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AutenticacaoService } from '../nucleo/servicos/autenticacao.service';

@Component({
  selector: 'app-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout implements OnInit {
  readonly avatarPadrao =
    'https://ui-avatars.com/api/?name=Admin&background=0f8f78&color=ffffff&size=128&bold=true';

  constructor(readonly autenticacaoService: AutenticacaoService) {}

  ngOnInit(): void {
    if (!this.autenticacaoService.usuarioAtual()) {
      this.autenticacaoService.carregarPerfil().subscribe();
    }
  }

  sair(): void {
    this.autenticacaoService.sair();
  }

  usarAvatarPadrao(evento: Event): void {
    const imagem = evento.target as HTMLImageElement;
    imagem.src = this.avatarPadrao;
  }
}
