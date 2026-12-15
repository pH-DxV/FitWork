import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';

export type CategoriaParceiro = 'ATLETA' | 'INFLUENCIADOR';
export type StatusParceiro = 'PENDENTE' | 'APROVADO' | 'REJEITADO';

export interface ParceiroPublico {
  id: number;
  nome: string;
  instagram: string;
  urlInstagram: string;
  categoria: CategoriaParceiro;
  faixaSeguidores: string | null;
  fotoUrl: string | null;
  codigoCupom: string | null;
  percentualCupom: number | null;
}

export interface SolicitacaoParceriaRequest {
  nome: string;
  instagram: string;
  categoria: CategoriaParceiro;
  faixaSeguidores: string;
  email: string;
  whatsapp: string;
  motivacao: string;
  sugestaoCupom?: string | null;
  fotoUrl?: string | null;
}

export interface ParceiroAdmin {
  id: number;
  nome: string;
  instagram: string;
  urlInstagram: string;
  categoria: CategoriaParceiro;
  faixaSeguidores: string | null;
  email: string;
  whatsapp: string | null;
  motivacao: string | null;
  sugestaoCupom: string | null;
  fotoUrl: string | null;
  status: StatusParceiro;
  saldoCashback: number;
  brindesEntregues: number;
  observacaoAdmin: string | null;
  dataCadastro: string;
  idCupom: number | null;
  codigoCupom: string | null;
  percentualCupom: number | null;
  usosCupom: number;
  cupomAtivo: boolean;
  metasDesbloqueadas: number;
  proximaMetaVendas: number;
  marcosBrindes: number[];
}

export interface GerarCupomParceiroRequest {
  codigoPersonalizado?: string | null;
  percentualDesconto: number;
  dataInicio?: string | null;
  dataFim?: string | null;
  limiteUsosTotal?: number | null;
  valorMinimoPedido?: number | null;
}

@Injectable({ providedIn: 'root' })
export class ParceiroService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/parceiros`;
  readonly pendentesCount = signal(0);

  atualizarContagemPendentes(): void {
    this.listarAdmin('PENDENTE').subscribe({
      next: (lista) => this.pendentesCount.set(lista.length),
      error: () => {},
    });
  }

  listarPublicos(categoria?: CategoriaParceiro): Observable<ParceiroPublico[]> {
    let params = new HttpParams();
    if (categoria) params = params.set('categoria', categoria);
    return this.http.get<ParceiroPublico[]>(`${this.url}/publicos`, { params });
  }

  solicitarParceria(dados: SolicitacaoParceriaRequest): Observable<ParceiroPublico> {
    return this.http.post<ParceiroPublico>(`${this.url}/solicitacoes`, dados);
  }

  minhaParceria(): Observable<ParceiroAdmin | null> {
    return this.http.get<ParceiroAdmin | null>(`${this.url}/me`);
  }

  listarAdmin(status?: StatusParceiro | ''): Observable<ParceiroAdmin[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<ParceiroAdmin[]>(this.url, { params });
  }

  atualizarStatus(
    id: number,
    status: StatusParceiro,
    observacaoAdmin?: string | null,
    fotoUrl?: string | null,
  ): Observable<ParceiroAdmin> {
    return this.http.patch<ParceiroAdmin>(`${this.url}/${id}/status`, {
      status,
      observacaoAdmin: observacaoAdmin || null,
      fotoUrl: fotoUrl || null,
    });
  }

  gerarCupom(id: number, dados: GerarCupomParceiroRequest): Observable<ParceiroAdmin> {
    return this.http.post<ParceiroAdmin>(`${this.url}/${id}/gerar-cupom`, dados);
  }

  atualizarBrindes(id: number, brindesEntregues: number): Observable<ParceiroAdmin> {
    return this.http.patch<ParceiroAdmin>(`${this.url}/${id}/brindes`, { brindesEntregues });
  }

  registrarPagamentoComissao(id: number): Observable<ParceiroAdmin> {
    return this.http.patch<ParceiroAdmin>(`${this.url}/${id}/comissao/pagar`, {});
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
