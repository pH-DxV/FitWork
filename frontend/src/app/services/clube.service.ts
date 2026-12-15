import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';
import { EnderecoRequest } from '../models/cliente.model';

export type CodigoPlanoClube = 'START' | 'PLUS' | 'PRO' | 'ELITE';

export interface PlanoClube {
  id: CodigoPlanoClube;
  nome: string;
  subtitulo: string;
  valorMensal: number;
  percentualDescontoLoja: number;
  destaque: boolean;
  beneficios: string[];
}

export interface AssinaturaClube {
  id: number;
  plano: CodigoPlanoClube;
  nomePlano: string;
  valorMensal: number;
  percentualDescontoLoja: number;
  /** Frete padrão grátis a partir deste valor (null = regra normal da loja, 0 = sempre grátis). */
  freteGratisAPartir: number | null;
  freteExpressoGratis: boolean;
  status: 'ATIVA' | 'PENDENTE' | 'CANCELADA';
  formaPagamento: { id: number; nome: string };
  dataInicio: string;
  proximaCobranca: string | null;
  entregaCep: string;
  entregaLogradouro: string;
  entregaNumero: string;
  entregaComplemento: string | null;
  entregaPontoReferencia: string | null;
  entregaBairro: string;
  entregaCidade: string;
  entregaUf: string;
}

export interface AssinarClubeRequest {
  plano: CodigoPlanoClube;
  idFormaPagamento: number;
  enderecoEntrega: EnderecoRequest;
}

@Injectable({ providedIn: 'root' })
export class ClubeService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/clube`;

  listarPlanos(): Observable<PlanoClube[]> {
    return this.http.get<PlanoClube[]>(`${this.url}/planos`);
  }

  minhaAssinatura(): Observable<AssinaturaClube | null> {
    return this.http.get<AssinaturaClube | null>(`${this.url}/minha-assinatura`);
  }

  assinar(dados: AssinarClubeRequest): Observable<AssinaturaClube> {
    return this.http.post<AssinaturaClube>(`${this.url}/assinar`, dados);
  }

  cancelar(): Observable<void> {
    return this.http.delete<void>(`${this.url}/minha-assinatura`);
  }
}
