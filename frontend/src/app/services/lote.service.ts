import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';
import { LoteRequest, LoteResponse } from '../models/lote.model';
import { PageResponse } from '../models/page-response.model';

@Injectable({ providedIn: 'root' })
export class LoteService {
  private http = inject(HttpClient);
  private url = `${API_URL}/lotes`;

  buscar(
    termo = '',
    idStatusQualidade: number | null = null,
    idFornecedor: number | null = null,
    page = 0,
    pageSize = 50,
  ): Observable<PageResponse<LoteResponse>> {
    let params = new HttpParams()
      .set('page', String(page))
      .set('pageSize', String(pageSize));
    if (termo.trim()) {
      params = params.set('termo', termo.trim());
    }
    if (idStatusQualidade !== null) {
      params = params.set('idStatusQualidade', String(idStatusQualidade));
    }
    if (idFornecedor !== null) {
      params = params.set('idFornecedor', String(idFornecedor));
    }
    return this.http.get<PageResponse<LoteResponse>>(this.url, { params });
  }

  registrarEntrada(dados: LoteRequest): Observable<LoteResponse> {
    return this.http.post<LoteResponse>(this.url, dados);
  }

  atualizarStatus(id: number, idStatusQualidade: number): Observable<LoteResponse> {
    return this.http.patch<LoteResponse>(`${this.url}/${id}/status`, { idStatusQualidade });
  }
}
