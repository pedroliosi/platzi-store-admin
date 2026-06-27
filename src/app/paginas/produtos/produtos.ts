import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Categoria, Produto } from '../../nucleo/modelos/loja.modelos';
import { LojaService } from '../../nucleo/servicos/loja.service';

@Component({
  selector: 'app-produtos',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './produtos.html',
  styleUrl: './produtos.css',
})
export class Produtos implements OnInit {
  private readonly formBuilder = inject(FormBuilder);

  produtos: Produto[] = [];
  categorias: Categoria[] = [];
  carregando = true;
  atualizandoApi = false;
  mensagem = '';

  filtros = this.formBuilder.nonNullable.group({
    titulo: [''],
    categoriaId: [''],
    precoMinimo: [''],
    precoMaximo: [''],
  });

  constructor(
    private readonly lojaService: LojaService,
  ) {}

  ngOnInit(): void {
    this.carregarCategorias();
    this.pesquisar();
  }

  pesquisar(): void {
    const filtros = this.filtros.getRawValue();
    let recebeuDadosDaApi = false;

    this.carregando = true;
    this.atualizandoApi = true;
    this.mensagem = '';

    this.lojaService
      .listarProdutos({
        titulo: filtros.titulo.trim(),
        categoriaId: filtros.categoriaId ? Number(filtros.categoriaId) : null,
        precoMinimo: filtros.precoMinimo ? Number(filtros.precoMinimo) : null,
        precoMaximo: filtros.precoMaximo ? Number(filtros.precoMaximo) : null,
      })
      .subscribe({
        next: (produtos) => {
          recebeuDadosDaApi = produtos.length > 0 && produtos[0].id < 9000;
          this.produtos = produtos;
          this.mensagem = recebeuDadosDaApi ? '' : 'Exibindo dados iniciais enquanto a API atualiza.';
          this.carregando = false;
        },
        error: () => {
          this.mensagem = 'Nao foi possivel carregar os produtos.';
          this.carregando = false;
          this.atualizandoApi = false;
        },
        complete: () => {
          this.atualizandoApi = false;

          if (!recebeuDadosDaApi) {
            this.mensagem = 'A API nao respondeu no momento; mantendo produtos locais.';
          }
        },
      });
  }

  limparFiltros(): void {
    this.filtros.reset();
    this.pesquisar();
  }

  excluir(produto: Produto): void {
    const confirmou = window.confirm(`Deseja simular a exclusao de "${produto.title}"?`);

    if (!confirmou) {
      return;
    }

    this.lojaService.simularExclusao(produto.id).subscribe(() => {
      this.produtos = this.produtos.filter((item) => item.id !== produto.id);
      this.mensagem = 'Produto removido da listagem apenas para simulacao.';
    });
  }

  usarImagemProdutoPadrao(evento: Event, produto: Produto, indice: number): void {
    const imagem = evento.target as HTMLImageElement;
    const imagemPadrao = this.lojaService.obterImagemProdutoPadrao(
      produto.id || indice,
      `${produto.title} ${produto.category?.name ?? ''}`,
    );
    produto.images = [imagemPadrao];
    imagem.src = imagemPadrao;
  }

  private carregarCategorias(): void {
    this.lojaService.listarCategorias().subscribe({
      next: (categorias) => {
        this.categorias = categorias;
      },
    });
  }
}
