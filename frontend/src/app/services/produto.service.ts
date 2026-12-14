import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';
import { Pagina } from '../models/pagina.model';
import { FiltroProduto, Produto, ProdutoRequest } from '../models/produto.model';
import { TipoProteina } from '../models/tipo-proteina.model';
import { paginacao } from './http-params';

@Injectable({ providedIn: 'root' })
export class ProdutoService {
  private http = inject(HttpClient);
  private readonly url = `${API_URL}/produtos`;

  /** Listagem paginada com filtros opcionais (nome, tipo de proteína, categoria, marca e status ativo). */
  listar(filtro: FiltroProduto = {}, page = 0, pageSize = 10): Observable<Pagina<Produto>> {
    let params = paginacao(page, pageSize);
    if (filtro.nome?.trim()) params = params.set('nome', filtro.nome.trim());
    if (filtro.idTipoProteina) params = params.set('idTipoProteina', filtro.idTipoProteina);
    if (filtro.idCategoria) params = params.set('idCategoria', filtro.idCategoria);
    if (filtro.idMarca) params = params.set('idMarca', filtro.idMarca);
    if (filtro.ativo !== undefined && filtro.ativo !== null) params = params.set('ativo', filtro.ativo);
    if (filtro.vitrine) params = params.set('vitrine', 'true');
    return this.http.get<Pagina<Produto>>(this.url, { params });
  }

  buscarPorId(id: number): Observable<Produto> {
    return this.http.get<Produto>(`${this.url}/${id}`);
  }

  incluir(dados: ProdutoRequest): Observable<Produto> {
    return this.http.post<Produto>(this.url, dados);
  }

  alterar(id: number, dados: ProdutoRequest): Observable<Produto> {
    return this.http.put<Produto>(`${this.url}/${id}`, dados);
  }

  aplicarPromocaoEmLote(
    idsProdutos: number[],
    percentualDesconto: number | null,
    nomePromocao: string | null,
  ): Observable<void> {
    return this.http.patch<void>(`${this.url}/promocao`, {
      idsProdutos,
      percentualDesconto,
      nomePromocao,
    });
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  uploadImagem(id: number, arquivo: File): Observable<Produto> {
    const formData = new FormData();
    formData.append('arquivo', arquivo, arquivo.name);
    return this.http.patch<Produto>(`${this.url}/${id}/imagem`, formData);
  }

  removerImagem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}/imagem`);
  }

  urlImagem(produto: Produto | null | undefined, download = false): string | null {
    if (!produto) return null;
    if (!produto.imagemUrl) {
      return this.imagemPadraoPorCategoria(produto);
    }
    const caminho = produto.imagemUrl.startsWith('http')
      ? produto.imagemUrl
      : `${API_URL}${produto.imagemUrl}`;
    const separador = caminho.includes('?') ? '&' : '?';
    const sufixoNome = produto.nomeImagem ? `v=${encodeURIComponent(produto.nomeImagem)}` : '';
    if (download) {
      return `${caminho}${separador}download=true`;
    }
    return sufixoNome ? `${caminho}${separador}${sufixoNome}` : caminho;
  }

  private imagemPadraoPorCategoria(produto: Produto): string {
    const texto = `${produto.nome} ${produto.categoria?.nome ?? ''}`.toLowerCase();
    if (texto.includes('barra') || texto.includes('gumm') || texto.includes('doce') || texto.includes('snack')) {
      return '/assets/produtos/barra.jpg';
    }
    if (texto.includes('colágeno') || texto.includes('colageno') || texto.includes('vitamin') || texto.includes('ômega') || texto.includes('omega') || texto.includes('probiótico')) {
      return '/assets/produtos/colageno.jpg';
    }
    if (texto.includes('pré-treino') || texto.includes('pre-treino') || texto.includes('termogênico') || texto.includes('termogenico') || texto.includes('eletrólito') || texto.includes('cafeína')) {
      return '/assets/produtos/pretreino.jpg';
    }
    if (texto.includes('hipercalórico') || texto.includes('hipercalorico') || texto.includes('maltodextrina') || texto.includes('carbo') || texto.includes('massa')) {
      return '/assets/produtos/hipercalorico.jpg';
    }
    if (texto.includes('creatina') || texto.includes('bcaa') || texto.includes('amino') || texto.includes('glutamina')) {
      return '/assets/produtos/creatina.jpg';
    }
    return '/assets/produtos/whey.jpg';
  }

  listarTiposProteina(): Observable<TipoProteina[]> {
    return this.http.get<TipoProteina[]>(`${API_URL}/tipos-proteina`);
  }
}
