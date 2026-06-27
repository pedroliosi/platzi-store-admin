import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AutenticacaoService } from '../../nucleo/servicos/autenticacao.service';

@Component({
  selector: 'app-entrar',
  imports: [ReactiveFormsModule],
  templateUrl: './entrar.html',
  styleUrl: './entrar.css',
})
export class Entrar {
  private readonly formBuilder = inject(FormBuilder);

  carregando = false;
  mensagemErro = '';

  formulario = this.formBuilder.nonNullable.group({
    email: ['admin@mail.com', [Validators.required, Validators.email]],
    password: ['admin123', [Validators.required, Validators.minLength(4)]],
  });

  constructor(
    private readonly autenticacaoService: AutenticacaoService,
    private readonly router: Router,
  ) {}

  entrar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.carregando = true;
    this.mensagemErro = '';

    this.autenticacaoService.entrar(this.formulario.getRawValue()).subscribe({
      next: () => {
        this.autenticacaoService.carregarPerfil().subscribe();
        this.router.navigateByUrl('/produtos');
      },
      error: () => {
        this.mensagemErro = 'Nao foi possivel autenticar. Verifique email e senha.';
        this.carregando = false;
      },
      complete: () => {
        this.carregando = false;
      },
    });
  }
}
