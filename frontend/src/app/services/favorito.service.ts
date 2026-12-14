import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Observable, catchError, of, tap } from 'rxjs';
import { API_URL } from '../api.config';
import { Produto } from '../models/produto.model';
import { NotificacaoService } from '../shared/notificacao.service';
import { SessaoService } from './sessao.service';

@Injectable({ providedIn: 'root' })
export class FavoritoService {
  private readonly http = inject(HttpClient);
  private readonly sessao = inject(SessaoService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly url = `${API_URL}/clientes/me/favoritos`;

  readonly favoritos = signal<Produto[]>([]);
  readonly carregando = signal(false);

  readonly idsFavoritos = computed(() => new Set(this.favoritos().map((p) => p.id)));
  readonly total = computed(() => this.favoritos().length);

  constructor() {
    effect(() => {
      const autenticado = this.sessao.estaAutenticado();
      const cliente = this.sessao.cadastroCliente();
      if (autenticado && cliente) {
        this.recarregar();
      } else {
        this.favoritos.set([]);
      }
    });
  }

  ehFavorito(idProduto: number): boolean {
    return this.idsFavoritos().has(idProduto);
  }

  recarregar(): void {
    if (!this.sessao.estaAutenticado() || !this.sessao.cadastroCliente()) {
      this.favoritos.set([]);
      return;
    }
    this.carregando.set(true);
    this.http
      .get<Produto[]>(this.url)
      .pipe(catchError(() => of([] as Produto[])))
      .subscribe((lista) => {
        this.favoritos.set(lista);
        this.carregando.set(false);
      });
  }

  alternar(produto: Produto): Observable<void> {
    if (this.ehFavorito(produto.id)) {
      const anterior = this.favoritos();
      this.favoritos.set(anterior.filter((p) => p.id !== produto.id));
      return this.http.delete<void>(`${this.url}/${produto.id}`).pipe(
        tap(() => this.notificacao.sucesso(`"${produto.nome}" removido dos seus favoritos.`)),
        catchError((err) => {
          this.favoritos.set(anterior);
          throw err;
        }),
      );
    }

    const anterior = this.favoritos();
    this.favoritos.set([produto, ...anterior]);
    return this.http.post<void>(`${this.url}/${produto.id}`, {}).pipe(
      tap(() => this.notificacao.sucesso(`"${produto.nome}" salvo em Meus Favoritos!`)),
      catchError((err) => {
        this.favoritos.set(anterior);
        throw err;
      }),
    );
  }
}
