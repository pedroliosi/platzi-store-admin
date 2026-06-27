import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { TemAlteracoesPendentes } from '../../nucleo/guardas/alteracoes-pendentes.guard';
import { LojaService } from '../../nucleo/servicos/loja.service';

@Component({
  selector: 'app-formulario-categoria',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './formulario-categoria.html',
  styleUrl: './formulario-categoria.css',
})
export class FormularioCategoria implements OnInit, TemAlteracoesPendentes {
  private readonly formBuilder = inject(FormBuilder);

  salvando = false;
  salvo = false;
  idCategoria: number | null = null;

  formulario = this.formBuilder.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(3)]],
    imagem: ['', Validators.required],
    destaque: [false],
  });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly lojaService: LojaService,
  ) {}

  ngOnInit(): void {
    this.idCategoria = Number(this.route.snapshot.paramMap.get('id')) || null;

    if (this.idCategoria) {
      this.lojaService.buscarCategoria(this.idCategoria).subscribe({
        next: (categoria) => {
          this.formulario.reset({
            nome: categoria.name,
            imagem: categoria.image,
            destaque: false,
          });
          this.formulario.markAsPristine();
        },
      });
    }
  }

  salvar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.salvando = true;
    this.lojaService.simularSalvamento(this.formulario.getRawValue()).subscribe(() => {
      this.salvo = true;
      this.formulario.markAsPristine();
      this.salvando = false;
      this.router.navigateByUrl('/categorias');
    });
  }

  temAlteracoesPendentes(): boolean {
    return this.formulario.dirty && !this.salvo;
  }
}
