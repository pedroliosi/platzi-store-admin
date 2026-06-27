import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, delay, EMPTY, filter, map, merge, Observable, of, timeout } from 'rxjs';

import { Categoria, Produto } from '../modelos/loja.modelos';

const API_URL = 'https://api.escuelajs.co/api/v1';
const IMAGENS_PRODUTO = [
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80',
];
const IMAGENS_CATEGORIA = [
  'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1484101403633-562f891dc89a?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
];

const CATEGORIAS_EXEMPLO: Categoria[] = [
  { id: 9001, name: 'Roupas', image: IMAGENS_CATEGORIA[0] },
  { id: 9002, name: 'Eletronicos', image: IMAGENS_CATEGORIA[1] },
  { id: 9003, name: 'Moveis', image: IMAGENS_CATEGORIA[2] },
  { id: 9004, name: 'Calcados', image: IMAGENS_CATEGORIA[4] },
  { id: 9005, name: 'Beleza', image: IMAGENS_CATEGORIA[5] },
];

const PRODUTOS_EXEMPLO: Produto[] = [
  {
    id: 9001,
    title: 'Tenis urbano',
    price: 299,
    description: 'Tenis confortavel para uso diario, com acabamento moderno.',
    images: [IMAGENS_PRODUTO[0]],
    category: CATEGORIAS_EXEMPLO[3],
  },
  {
    id: 9002,
    title: 'Fone bluetooth',
    price: 189,
    description: 'Fone sem fio com estojo de carregamento e boa autonomia.',
    images: [IMAGENS_PRODUTO[1]],
    category: CATEGORIAS_EXEMPLO[1],
  },
  {
    id: 9003,
    title: 'Cadeira de escritorio',
    price: 649,
    description: 'Cadeira ergonomica para estudo, trabalho e home office.',
    images: [IMAGENS_PRODUTO[2]],
    category: CATEGORIAS_EXEMPLO[2],
  },
  {
    id: 9004,
    title: 'Calca jeans reta',
    price: 159,
    description: 'Calca jeans azul com modelagem reta e tecido resistente.',
    images: [IMAGENS_PRODUTO[3]],
    category: CATEGORIAS_EXEMPLO[0],
  },
  {
    id: 9005,
    title: 'Relogio minimalista',
    price: 229,
    description: 'Relogio casual com pulseira ajustavel e mostrador limpo.',
    images: [IMAGENS_PRODUTO[4]],
    category: CATEGORIAS_EXEMPLO[1],
  },
  {
    id: 9006,
    title: 'Camisa social',
    price: 119,
    description: 'Camisa leve para trabalho, eventos e uso diario.',
    images: [IMAGENS_PRODUTO[5]],
    category: CATEGORIAS_EXEMPLO[0],
  },
];

export interface FiltrosProduto {
  titulo?: string;
  categoriaId?: number | null;
  precoMinimo?: number | null;
  precoMaximo?: number | null;
}

@Injectable({ providedIn: 'root' })
export class LojaService {
  constructor(private readonly http: HttpClient) {}

  listarProdutos(filtros: FiltrosProduto = {}): Observable<Produto[]> {
    const usandoCategoriaExemplo = Boolean(filtros.categoriaId && filtros.categoriaId >= 9000);

    if (usandoCategoriaExemplo) {
      return of(this.filtrarProdutosExemplo(filtros));
    }

    let params = new HttpParams();

    if (filtros.titulo) {
      params = params.set('title', filtros.titulo);
    }

    if (filtros.categoriaId) {
      params = params.set('categoryId', filtros.categoriaId);
    }

    if (filtros.precoMinimo !== null && filtros.precoMinimo !== undefined) {
      params = params.set('price_min', filtros.precoMinimo);
    }

    if (filtros.precoMaximo !== null && filtros.precoMaximo !== undefined) {
      params = params.set('price_max', filtros.precoMaximo);
    }

    return merge(
      of(this.filtrarProdutosExemplo(filtros)),
      this.http.get<Produto[]>(`${API_URL}/products`, { params }).pipe(
        timeout(6000),
        filter((produtos) => produtos.length > 0 || Boolean(filtros.titulo)),
        catchError(() => EMPTY),
      ),
    ).pipe(
      map((produtos) =>
        produtos.map((produto, indice) => this.normalizarProduto(produto, indice)),
      ),
    );
  }

  buscarProduto(id: number): Observable<Produto> {
    return this.http.get<Produto>(`${API_URL}/products/${id}`).pipe(
      timeout(8000),
      map((produto) => this.normalizarProduto(produto, id)),
      catchError(() => of(PRODUTOS_EXEMPLO.find((produto) => produto.id === id) ?? PRODUTOS_EXEMPLO[0])),
    );
  }

  listarCategorias(): Observable<Categoria[]> {
    return merge(
      of(CATEGORIAS_EXEMPLO),
      this.http.get<Categoria[]>(`${API_URL}/categories`).pipe(
        timeout(6000),
        filter((categorias) => categorias.length > 0),
        catchError(() => EMPTY),
      ),
    ).pipe(
      map((categorias) =>
        categorias.map((categoria, indice) => this.normalizarCategoria(categoria, indice)),
      ),
    );
  }

  buscarCategoria(id: number): Observable<Categoria> {
    return this.http.get<Categoria>(`${API_URL}/categories/${id}`).pipe(
      timeout(8000),
      map((categoria) => this.normalizarCategoria(categoria, id)),
      catchError(() => of(CATEGORIAS_EXEMPLO.find((categoria) => categoria.id === id) ?? CATEGORIAS_EXEMPLO[0])),
    );
  }

  simularSalvamento<T>(dados: T): Observable<T> {
    return of(dados).pipe(delay(550));
  }

  simularExclusao(id: number): Observable<number> {
    return of(id).pipe(delay(400));
  }

  obterImagemProdutoPadrao(indice: number, texto = ''): string {
    const textoNormalizado = texto.toLowerCase();

    if (textoNormalizado.includes('calca') || textoNormalizado.includes('jeans')) {
      return IMAGENS_PRODUTO[3];
    }

    if (textoNormalizado.includes('tenis') || textoNormalizado.includes('sapato') || textoNormalizado.includes('shoe')) {
      return IMAGENS_PRODUTO[0];
    }

    if (textoNormalizado.includes('fone') || textoNormalizado.includes('headphone')) {
      return IMAGENS_PRODUTO[1];
    }

    if (textoNormalizado.includes('cadeira') || textoNormalizado.includes('chair')) {
      return IMAGENS_PRODUTO[2];
    }

    if (textoNormalizado.includes('relogio') || textoNormalizado.includes('watch')) {
      return IMAGENS_PRODUTO[4];
    }

    if (textoNormalizado.includes('camisa') || textoNormalizado.includes('shirt')) {
      return IMAGENS_PRODUTO[5];
    }

    return IMAGENS_PRODUTO[Math.abs(indice) % IMAGENS_PRODUTO.length];
  }

  obterImagemCategoriaPadrao(indice: number, texto = ''): string {
    const textoNormalizado = texto.toLowerCase();

    if (textoNormalizado.includes('roup') || textoNormalizado.includes('cloth')) {
      return IMAGENS_CATEGORIA[0];
    }

    if (textoNormalizado.includes('eletron') || textoNormalizado.includes('elect')) {
      return IMAGENS_CATEGORIA[1];
    }

    if (textoNormalizado.includes('mov') || textoNormalizado.includes('furn')) {
      return IMAGENS_CATEGORIA[2];
    }

    if (textoNormalizado.includes('calc') || textoNormalizado.includes('shoe')) {
      return IMAGENS_CATEGORIA[4];
    }

    return IMAGENS_CATEGORIA[Math.abs(indice) % IMAGENS_CATEGORIA.length];
  }

  private normalizarProduto(produto: Produto, indice: number): Produto {
    return {
      ...produto,
      images: [
        this.extrairUrlValida(produto.images) ||
          this.obterImagemProdutoPadrao(indice, `${produto.title} ${produto.category?.name ?? ''}`),
      ],
      category: this.normalizarCategoria(produto.category, indice),
    };
  }

  private normalizarCategoria(categoria: Categoria, indice: number): Categoria {
    const nomeTraduzido = this.traduzirCategoria(categoria.name);

    return {
      ...categoria,
      name: nomeTraduzido,
      image: this.extrairUrlValida([categoria.image]) || this.obterImagemCategoriaPadrao(indice, nomeTraduzido),
    };
  }

  private extrairUrlValida(imagens: string[] | undefined): string | null {
    const texto = imagens?.find(Boolean) ?? '';
    const url = texto.match(/https?:\/\/[^"',\]\s]+/)?.[0];
    return url ?? null;
  }

  private filtrarProdutosExemplo(filtros: FiltrosProduto): Produto[] {
    const titulo = filtros.titulo?.trim().toLowerCase();

    return PRODUTOS_EXEMPLO.filter((produto) => {
      const combinaTitulo = !titulo || produto.title.toLowerCase().includes(titulo);
      const combinaCategoria = !filtros.categoriaId || produto.category.id === filtros.categoriaId;
      const combinaPrecoMinimo = !filtros.precoMinimo || produto.price >= filtros.precoMinimo;
      const combinaPrecoMaximo = !filtros.precoMaximo || produto.price <= filtros.precoMaximo;
      return combinaTitulo && combinaCategoria && combinaPrecoMinimo && combinaPrecoMaximo;
    });
  }

  private traduzirCategoria(nome: string): string {
    const nomeNormalizado = nome.trim().toLowerCase();
    const traducoes: Record<string, string> = {
      clothes: 'Roupas',
      clothing: 'Roupas',
      electronics: 'Eletronicos',
      furniture: 'Moveis',
      shoes: 'Calcados',
      miscellaneous: 'Diversos',
      others: 'Diversos',
      beauty: 'Beleza',
      groceries: 'Mercado',
      toys: 'Brinquedos',
    };

    return traducoes[nomeNormalizado] ?? nome;
  }
}
