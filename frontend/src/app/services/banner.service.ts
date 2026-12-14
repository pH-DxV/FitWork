import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';
import { BannerDestaque, BannerDestaqueRequest } from '../models/banner.model';

@Injectable({ providedIn: 'root' })
export class BannerService {
  private http = inject(HttpClient);
  private readonly url = `${API_URL}/banners`;

  listarAtivos(): Observable<BannerDestaque[]> {
    return this.http.get<BannerDestaque[]>(`${this.url}/ativos`);
  }

  listarTodos(): Observable<BannerDestaque[]> {
    return this.http.get<BannerDestaque[]>(this.url);
  }

  buscarPorId(id: number): Observable<BannerDestaque> {
    return this.http.get<BannerDestaque>(`${this.url}/${id}`);
  }

  incluir(dados: BannerDestaqueRequest): Observable<BannerDestaque> {
    return this.http.post<BannerDestaque>(this.url, dados);
  }

  alterar(id: number, dados: BannerDestaqueRequest): Observable<BannerDestaque> {
    return this.http.put<BannerDestaque>(`${this.url}/${id}`, dados);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  uploadImagem(id: number, arquivo: File): Observable<BannerDestaque> {
    const formData = new FormData();
    formData.append('arquivo', arquivo, arquivo.name);
    return this.http.patch<BannerDestaque>(`${this.url}/${id}/imagem`, formData);
  }

  removerImagem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}/imagem`);
  }

  resolverUrlImagem(banner: BannerDestaque | null | undefined, fallback: string): string {
    if (!banner?.imagemUrl) return fallback;
    if (banner.imagemUrl.startsWith('/banners/')) {
      const sufixo = banner.nomeImagem ? `?v=${encodeURIComponent(banner.nomeImagem)}` : '';
      return `${API_URL}${banner.imagemUrl}${sufixo}`;
    }
    return banner.imagemUrl;
  }
}
