import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Categoria } from '../../nucleo/modelos/loja.modelos';
import { LojaService } from '../../nucleo/servicos/loja.service';

@Component({
  selector: 'app-categorias',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css',
})
export class Categorias implements OnInit {
  private readonly formBuilder = inject(FormBuilder);

  categorias: Categoria[] = [];
  categoriasFiltradas: Categoria[] = [];
  carregando = true;
  mensagem = '';

  filtros = this.formBuilder.nonNullable.group({
    nome: [''],
    id: [''],
  });

  constructor(
    private readonly lojaService: LojaService,
  ) {}

  ngOnInit(): void {
    this.lojaService.listarCategorias().subscribe({
      next: (categorias) => {
        this.categorias = categorias;
        this.categoriasFiltradas = categorias;
        this.mensagem =
          categorias.length > 0 && categorias[0].id >= 9000
            ? 'A API nao respondeu no momento; exibindo categorias de exemplo.'
            : '';
        this.carregando = false;
      },
      error: () => {
        this.mensagem = 'Nao foi possivel carregar as categorias.';
        this.carregando = false;
      },
    });
  }

  pesquisar(): void {
    const filtros = this.filtros.getRawValue();
    const nome = filtros.nome.trim().toLowerCase();
    const id = filtros.id ? Number(filtros.id) : null;

    this.categoriasFiltradas = this.categorias.filter((categoria) => {
      const combinaNome = !nome || categoria.name.toLowerCase().includes(nome);
      const combinaId = !id || categoria.id === id;
      return combinaNome && combinaId;
    });
  }

  limparFiltros(): void {
    this.filtros.reset();
    this.categoriasFiltradas = this.categorias;
  }

  excluir(categoria: Categoria): void {
    const confirmou = window.confirm(`Deseja simular a exclusao de "${categoria.name}"?`);

    if (!confirmou) {
      return;
    }

    this.lojaService.simularExclusao(categoria.id).subscribe(() => {
      this.categorias = this.categorias.filter((item) => item.id !== categoria.id);
      this.categoriasFiltradas = this.categoriasFiltradas.filter((item) => item.id !== categoria.id);
      this.mensagem = 'Categoria removida da listagem apenas para simulacao.';
    });
  }

  usarImagemCategoriaPadrao(evento: Event, categoria: Categoria, indice: number): void {
    const imagem = evento.target as HTMLImageElement;
    const imagemPadrao = this.lojaService.obterImagemCategoriaPadrao(categoria.id || indice, categoria.name);
    categoria.image = imagemPadrao;
    imagem.src = imagemPadrao;
  }
}
