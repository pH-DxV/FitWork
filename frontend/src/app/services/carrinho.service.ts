import { Injectable, computed, signal } from '@angular/core';
import { Produto } from '../models/produto.model';

export interface ItemCarrinho {
  produto: Produto;
  sabor: string | null;
  quantidade: number;
}

export const VALOR_FRETE = 19.9;
export const FRETE_GRATIS_A_PARTIR = 199;

export function precoEfetivoProduto(produto: Produto): number {
  return produto.precoPromocional ?? produto.preco;
}

/**
 * Carrinho de compras da loja: mantido em memória com signals e salvo apenas em sessionStorage
 * (não persiste após fechar o navegador e é isolado por sessão/usuário).
 */
@Injectable({ providedIn: 'root' })
export class CarrinhoService {
  private readonly chave = 'fitwork.carrinho.sessao';

  itens = signal<ItemCarrinho[]>(this.lerDaSessao());

  quantidadeTotal = computed(() => this.itens().reduce((soma, item) => soma + item.quantidade, 0));
  subtotal = computed(() =>
    this.itens().reduce((soma, item) => soma + precoEfetivoProduto(item.produto) * item.quantidade, 0),
  );
  frete = computed(() => (this.subtotal() === 0 || this.subtotal() >= FRETE_GRATIS_A_PARTIR ? 0 : VALOR_FRETE));
  total = computed(() => this.subtotal() + this.frete());

  adicionar(produto: Produto, sabor: string | null, quantidade = 1): void {
    if (produto.estoque <= 0 || quantidade <= 0) {
      return;
    }
    const existente = this.itens().find((i) => i.produto.id === produto.id && i.sabor === sabor);
    if (existente) {
      this.alterarQuantidade(existente, existente.quantidade + quantidade);
      return;
    }
    this.atualizar([...this.itens(), { produto, sabor, quantidade: Math.min(quantidade, produto.estoque) }]);
  }

  alterarQuantidade(item: ItemCarrinho, quantidade: number): void {
    if (quantidade <= 0 || item.produto.estoque <= 0) {
      this.remover(item);
      return;
    }
    this.atualizar(
      this.itens().map((i) => (i === item ? { ...i, quantidade: Math.min(quantidade, item.produto.estoque) } : i)),
    );
  }

  remover(item: ItemCarrinho): void {
    this.atualizar(this.itens().filter((i) => i !== item));
  }

  limpar(): void {
    this.atualizar([]);
  }

  private atualizar(itens: ItemCarrinho[]): void {
    this.itens.set(itens);
    try {
      if (typeof sessionStorage === 'undefined') return;
      if (itens.length === 0) {
        sessionStorage.removeItem(this.chave);
      } else {
        sessionStorage.setItem(this.chave, JSON.stringify(itens));
      }
    } catch {
      // armazenamento indisponível: o carrinho continua funcionando em memória
    }
  }

  private lerDaSessao(): ItemCarrinho[] {
    try {
      if (typeof sessionStorage === 'undefined') return [];
      return JSON.parse(sessionStorage.getItem(this.chave) ?? '[]') as ItemCarrinho[];
    } catch {
      return [];
    }
  }
}
