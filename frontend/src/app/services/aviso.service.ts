import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';
import { AvisoSeparador, AvisoSeparadorRequest } from '../models/aviso.model';

@Injectable({ providedIn: 'root' })
export class AvisoService {
  private http = inject(HttpClient);
  private readonly url = `${API_URL}/avisos`;

  listarAtivos(): Observable<AvisoSeparador[]> {
    return this.http.get<AvisoSeparador[]>(`${this.url}/ativos`);
  }

  listarTodos(): Observable<AvisoSeparador[]> {
    return this.http.get<AvisoSeparador[]>(this.url);
  }

  buscarPorId(id: number): Observable<AvisoSeparador> {
    return this.http.get<AvisoSeparador>(`${this.url}/${id}`);
  }

  incluir(dados: AvisoSeparadorRequest): Observable<AvisoSeparador> {
    return this.http.post<AvisoSeparador>(this.url, dados);
  }

  alterar(id: number, dados: AvisoSeparadorRequest): Observable<AvisoSeparador> {
    return this.http.put<AvisoSeparador>(`${this.url}/${id}`, dados);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
