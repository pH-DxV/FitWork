import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';
import { PageResponse } from '../models/page-response.model';
import { PedidoRequest, PedidoResponse } from '../models/pedido.model';
import { criarParamsPaginacao } from './http-params';

@Injectable({ providedIn: 'root' })
export class PedidoService {
  private http = inject(HttpClient);
  private url = `${API_URL}/pedidos`;

  criar(dados: PedidoRequest): Observable<PedidoResponse> {
    return this.http.post<PedidoResponse>(this.url, dados);
  }

  meusPedidos(page = 0, pageSize = 20): Observable<PageResponse<PedidoResponse>> {
    return this.http.get<PageResponse<PedidoResponse>>(`${this.url}/me`, {
      params: criarParamsPaginacao(page, pageSize),
    });
  }

  listarTodos(page = 0, pageSize = 20): Observable<PageResponse<PedidoResponse>> {
    return this.http.get<PageResponse<PedidoResponse>>(this.url, {
      params: criarParamsPaginacao(page, pageSize),
    });
  }

  atualizarStatus(id: number, idStatus: number): Observable<PedidoResponse> {
    return this.http.patch<PedidoResponse>(`${this.url}/${id}/status`, { idStatus });
  }
}
