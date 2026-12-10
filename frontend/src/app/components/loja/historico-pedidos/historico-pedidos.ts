import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PedidoResponse } from '../../../models/pedido.model';
import { PedidoService } from '../../../services/pedido.service';
import { SessaoService } from '../../../services/sessao.service';

@Component({
  selector: 'app-historico-pedidos',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './historico-pedidos.html',
})
export class HistoricoPedidos implements OnInit {
  private pedidoService = inject(PedidoService);
  sessao = inject(SessaoService);

  pedidos = signal<PedidoResponse[]>([]);
  carregando = signal(true);
  buscaPedido = signal('');
  filtroStatus = signal('todos');

  pedidosFiltrados = computed(() => {
    const termo = this.buscaPedido().trim().toLowerCase();
    const status = this.filtroStatus();
    return this.pedidos().filter((p) => {
      const bateTermo =
        !termo ||
        p.numero.toLowerCase().includes(termo) ||
        p.formaPagamento.nome.toLowerCase().includes(termo) ||
        p.itens.some((i) => i.nomeProduto.toLowerCase().includes(termo));
      const bateStatus = status === 'todos' || p.status.nome === status;
      return bateTermo && bateStatus;
    });
  });

  ngOnInit(): void {
    this.carregando.set(true);
    this.pedidoService.meusPedidos(0, 50).subscribe({
      next: (pagina) => {
        this.pedidos.set(pagina.items);
        this.carregando.set(false);
      },
      error: () => {
        this.carregando.set(false);
      },
    });
  }
}
