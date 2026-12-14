import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';

export interface Cupom {
  id: number;
  codigo: string;
  descricao: string | null;
  percentualDesconto: number;
  dataInicio: string;
  dataFim: string;
  limiteUsosTotal: number | null;
  usosAtuais: number;
  valorMinimoPedido: number | null;
  ativo: boolean;
  vigente: boolean;
  idParceiro: number | null;
  nomeParceiro: string | null;
  instagramParceiro: string | null;
}

export interface CupomRequest {
  codigo: string;
  descricao: string | null;
  percentualDesconto: number;
  dataInicio: string;
  dataFim: string;
  limiteUsosTotal: number | null;
  valorMinimoPedido: number | null;
  ativo: boolean;
  idParceiro: number | null;
}

export interface CupomValidacaoResponse {
  codigo: string;
  percentualDesconto: number;
  subtotalPromocional: number;
  descontoAdicionalCupom: number;
  subtotalFinal: number;
  prevaleceuPromocaoExistente: boolean;
  mensagem: string;
  nomeParceiro: string | null;
}

@Injectable({ providedIn: 'root' })
export class CupomService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/cupons`;

  validar(
    codigo: string,
    itens: { idProduto: number; quantidade: number }[],
  ): Observable<CupomValidacaoResponse> {
    return this.http.post<CupomValidacaoResponse>(`${this.url}/validar`, {
      codigo: codigo.trim().replace(/\s+/g, '').toUpperCase(),
      itens,
    });
  }

  sugerirCodigo(nome: string, percentual: number, excetoId?: number | null): Observable<{ codigo: string }> {
    let params = new HttpParams().set('nome', nome).set('percentual', percentual);
    if (excetoId) params = params.set('excetoId', excetoId);
    return this.http.get<{ codigo: string }>(`${this.url}/sugerir-codigo`, { params });
  }

  listarTodos(): Observable<Cupom[]> {
    return this.http.get<Cupom[]>(this.url);
  }

  criar(dados: CupomRequest): Observable<Cupom> {
    return this.http.post<Cupom>(this.url, dados);
  }

  atualizar(id: number, dados: CupomRequest): Observable<Cupom> {
    return this.http.put<Cupom>(`${this.url}/${id}`, dados);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
