import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { TemAlteracoesPendentes } from '../../nucleo/guardas/alteracoes-pendentes.guard';
import { Categoria } from '../../nucleo/modelos/loja.modelos';
import { LojaService } from '../../nucleo/servicos/loja.service';

@Component({
  selector: 'app-formulario-produto',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './formulario-produto.html',
  styleUrl: './formulario-produto.css',
})
export class FormularioProduto implements OnInit, TemAlteracoesPendentes {
  private readonly formBuilder = inject(FormBuilder);

  categorias: Categoria[] = [];
  salvando = false;
  salvo = false;
  idProduto: number | null = null;

  formulario = this.formBuilder.nonNullable.group({
    titulo: ['', [Validators.required, Validators.minLength(3)]],
    preco: [0, [Validators.required, Validators.min(1)]],
    categoriaId: ['', Validators.required],
    imagem: ['', Validators.required],
    descricao: ['', [Validators.required, Validators.minLength(10)]],
  });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly lojaService: LojaService,
  ) {}

  ngOnInit(): void {
    this.idProduto = Number(this.route.snapshot.paramMap.get('id')) || null;
    this.carregarCategorias();

    if (this.idProduto) {
      this.lojaService.buscarProduto(this.idProduto).subscribe({
        next: (produto) => {
          this.formulario.reset({
            titulo: produto.title,
            preco: produto.price,
            categoriaId: String(produto.category.id),
            imagem: produto.images[0] ?? '',
            descricao: produto.description,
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
      this.router.navigateByUrl('/produtos');
    });
  }

  temAlteracoesPendentes(): boolean {
    return this.formulario.dirty && !this.salvo;
  }

  private carregarCategorias(): void {
    this.lojaService.listarCategorias().subscribe({
      next: (categorias) => {
        this.categorias = categorias;
      },
    });
  }
}
