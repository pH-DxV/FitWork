import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Produto } from '../../../models/produto.model';
import { CarrinhoService } from '../../../services/carrinho.service';
import { ProdutoService } from '../../../services/produto.service';
import { mensagemDaApi } from '../../../shared/erros-formulario';
import { NotificacaoService } from '../../../shared/notificacao.service';

@Component({
  selector: 'app-produto-detalhe',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './produto-detalhe.html',
})
export class ProdutoDetalhe {
  private route = inject(ActivatedRoute);
  private produtoService = inject(ProdutoService);
  private carrinho = inject(CarrinhoService);
  private notificacao = inject(NotificacaoService);

  produto = signal<Produto | null>(null);
  semelhantes = signal<Produto[]>([]);
  carregando = signal(true);
  erro = signal('');
  saborSelecionado = signal<string | null>(null);
  quantidade = signal(1);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const id = Number(params.get('id'));
      if (!id) {
        this.erro.set('Produto não encontrado.');
        this.carregando.set(false);
        return;
      }
      this.carregarProduto(id);
    });
  }

  private carregarProduto(id: number): void {
    this.carregando.set(true);
    this.erro.set('');
    this.quantidade.set(1);

    this.produtoService.buscarPorId(id).subscribe({
      next: (prod) => {
        this.produto.set(prod);
        this.saborSelecionado.set(prod.sabores[0]?.nome ?? null);
        this.carregando.set(false);
        this.carregarSemelhantes(prod);
      },
      error: (err: HttpErrorResponse) => {
        this.erro.set(mensagemDaApi(err, 'Não foi possível carregar os detalhes do produto.'));
        this.carregando.set(false);
      },
    });
  }

  private carregarSemelhantes(prod: Produto): void {
    this.produtoService.listar({ idCategoria: prod.categoria.id, ativo: true }, 0, 5).subscribe({
      next: (pag) => {
        const filtrados = pag.items.filter((p) => p.id !== prod.id).slice(0, 4);
        if (filtrados.length > 0) {
          this.semelhantes.set(filtrados);
        } else {
          this.produtoService.listar({ idTipoProteina: prod.tipoProteina.id, ativo: true }, 0, 5).subscribe({
            next: (pagTipo) => this.semelhantes.set(pagTipo.items.filter((p) => p.id !== prod.id).slice(0, 4)),
            error: () => this.semelhantes.set([]),
          });
        }
      },
      error: () => this.semelhantes.set([]),
    });
  }

  alterarQuantidade(delta: number): void {
    const prod = this.produto();
    if (!prod) return;
    const nova = this.quantidade() + delta;
    if (nova >= 1 && nova <= prod.estoque) {
      this.quantidade.set(nova);
    }
  }

  adicionarAoCarrinho(): void {
    const prod = this.produto();
    if (!prod || !prod.ativo || prod.estoque <= 0) return;
    this.carrinho.adicionar(prod, this.saborSelecionado(), this.quantidade());
    this.notificacao.sucesso(`${prod.nome} adicionado ao carrinho.`);
  }

  urlImagem(produto: Produto): string | null {
    return this.produtoService.urlImagem(produto, false);
  }

  formatarPeso(gramas: number): string {
    if (gramas >= 1000) {
      const kg = gramas / 1000;
      return `${Number.isInteger(kg) ? kg : kg.toFixed(2).replace('.', ',')}kg`;
    }
    return `${gramas}g`;
  }
}
