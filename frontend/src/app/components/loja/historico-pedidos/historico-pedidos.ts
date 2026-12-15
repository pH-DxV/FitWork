import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PedidoResponse } from '../../../models/pedido.model';
import { PedidoService } from '../../../services/pedido.service';
import { SessaoService } from '../../../services/sessao.service';
import { HttpErrorResponse } from '@angular/common/http';
import { mensagemDaApi } from '../../../shared/erros-formulario';
import { formatarCep } from '../../../shared/formatos';
import { NotificacaoService } from '../../../shared/notificacao.service';

export interface EtapaStatusVisual {
  ordem: number;
  titulo: string;
  icone: string;
}

@Component({
  selector: 'app-historico-pedidos',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './historico-pedidos.html',
})
export class HistoricoPedidos implements OnInit {
  private pedidoService = inject(PedidoService);
  private route = inject(ActivatedRoute);
  private notificacao = inject(NotificacaoService);
  sessao = inject(SessaoService);

  readonly motivosCancelamento = [
    'Desisti da compra',
    'Comprei o produto errado',
    'Errei o endereço de entrega',
    'Encontrei um preço melhor',
    'O prazo de entrega ficou longo',
    'Outro motivo',
  ];

  pedidoCancelando = signal<PedidoResponse | null>(null);
  motivoSelecionado = signal('');
  motivoOutro = signal('');
  cancelandoPedido = signal(false);
  erroCancelamento = signal('');

  readonly etapasTimeline: EtapaStatusVisual[] = [
    { ordem: 1, titulo: 'Aguardando Pagamento', icone: 'schedule' },
    { ordem: 2, titulo: 'Separando os Produtos', icone: 'inventory_2' },
    { ordem: 3, titulo: 'Produto a Caminho', icone: 'local_shipping' },
    { ordem: 4, titulo: 'Entregue', icone: 'check_circle' },
  ];

  pedidos = signal<PedidoResponse[]>([]);
  carregando = signal(true);
  buscaPedido = signal('');
  filtroStatus = signal('todos');
  pedidoExpandidoId = signal<number | null>(null);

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
    const idRota = Number(this.route.snapshot.paramMap.get('id'));
    this.carregando.set(true);
    this.pedidoService.meusPedidos(0, 50).subscribe({
      next: (pagina) => {
        this.pedidos.set(pagina.items);
        if (!Number.isNaN(idRota) && idRota > 0) {
          this.pedidoExpandidoId.set(idRota);
        } else if (pagina.items.length > 0) {
          this.pedidoExpandidoId.set(pagina.items[0].id);
        }
        this.carregando.set(false);
      },
      error: () => {
        this.carregando.set(false);
      },
    });
  }

  alternarRecibo(id: number): void {
    this.pedidoExpandidoId.update((atual) => (atual === id ? null : id));
  }

  estaExpandido(id: number): boolean {
    return this.pedidoExpandidoId() === id;
  }

  nivelEtapaStatus(pedido: PedidoResponse): number {
    const nome = (pedido.status?.nome ?? '').toLowerCase();
    if (nome.includes('cancel')) return 0;
    if (nome.includes('entreg')) return 4;
    if (nome.includes('enviad') || nome.includes('caminho') || nome.includes('transporte')) return 3;
    if (nome.includes('separa') || nome.includes('pago')) return 2;
    return 1;
  }

  podeCancelar(pedido: PedidoResponse): boolean {
    if (pedido.podeCancelar !== undefined) return pedido.podeCancelar;
    const nome = (pedido.status?.nome ?? '').toLowerCase();
    return nome === 'aguardando pagamento' || nome === 'pago';
  }

  abrirCancelamento(pedido: PedidoResponse, event?: Event): void {
    event?.stopPropagation();
    this.pedidoCancelando.set(pedido);
    this.motivoSelecionado.set('');
    this.motivoOutro.set('');
    this.erroCancelamento.set('');
  }

  fecharCancelamento(): void {
    if (this.cancelandoPedido()) return;
    this.pedidoCancelando.set(null);
  }

  confirmarCancelamento(): void {
    const pedido = this.pedidoCancelando();
    if (!pedido) return;
    const escolhido = this.motivoSelecionado();
    const motivo = escolhido === 'Outro motivo' ? this.motivoOutro().trim() : escolhido;
    if (!motivo) {
      this.erroCancelamento.set(
        escolhido === 'Outro motivo' ? 'Escreva o motivo do cancelamento.' : 'Escolha o motivo do cancelamento.',
      );
      return;
    }
    this.cancelandoPedido.set(true);
    this.erroCancelamento.set('');
    this.pedidoService.cancelar(pedido.id, motivo.slice(0, 200)).subscribe({
      next: (atualizado) => {
        this.pedidos.update((lista) => lista.map((p) => (p.id === atualizado.id ? atualizado : p)));
        this.cancelandoPedido.set(false);
        this.pedidoCancelando.set(null);
        this.notificacao.sucesso(`Pedido #${atualizado.numero} cancelado.`);
      },
      error: (erro: HttpErrorResponse) => {
        this.cancelandoPedido.set(false);
        this.erroCancelamento.set(mensagemDaApi(erro, 'Não foi possível cancelar o pedido.'));
      },
    });
  }

  cepFormatado(cep: string): string {
    return formatarCep(cep);
  }
}
