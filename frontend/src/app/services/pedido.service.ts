import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';
import { Pagina } from '../models/pagina.model';
import { PedidoRequest, PedidoResponse } from '../models/pedido.model';
import { paginacao } from './http-params';

@Injectable({ providedIn: 'root' })
export class PedidoService {
  private http = inject(HttpClient);
  private url = `${API_URL}/pedidos`;

  criar(dados: PedidoRequest): Observable<PedidoResponse> {
    return this.http.post<PedidoResponse>(this.url, dados);
  }

  meusPedidos(page = 0, pageSize = 20): Observable<Pagina<PedidoResponse>> {
    return this.http.get<Pagina<PedidoResponse>>(`${this.url}/me`, {
      params: paginacao(page, pageSize),
    });
  }

  listarTodos(page = 0, pageSize = 20): Observable<Pagina<PedidoResponse>> {
    return this.http.get<Pagina<PedidoResponse>>(this.url, {
      params: paginacao(page, pageSize),
    });
  }

  cancelar(id: number, motivo: string): Observable<PedidoResponse> {
    return this.http.patch<PedidoResponse>(`${this.url}/${id}/cancelar`, { motivo });
  }

  atualizarStatus(id: number, idStatus: number): Observable<PedidoResponse> {
    return this.http.patch<PedidoResponse>(`${this.url}/${id}/status`, { idStatus });
  }
}
