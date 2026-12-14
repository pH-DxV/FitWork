import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AssinaturaClube,
  ClubeService,
  CodigoPlanoClube,
  PlanoClube,
} from '../../../services/clube.service';
import { SessaoService } from '../../../services/sessao.service';
import { NotificacaoService } from '../../../shared/notificacao.service';

const PLANOS_PADRAO: PlanoClube[] = [
  {
    id: 'START',
    nome: 'Start',
    subtitulo: 'Para experimentar novos snacks todo mês',
    valorMensal: 59.9,
    destaque: false,
    beneficios: [
      '2 Barras de Proteína sortidas todo mês',
      '1 Doce Proteico funcional',
      '10% OFF fixo em compras avulsas na loja',
      'Acesso antecipado às promoções sazonais',
    ],
  },
  {
    id: 'PLUS',
    nome: 'Plus',
    subtitulo: 'Melhor custo-benefício para sua rotina',
    valorMensal: 99.9,
    destaque: false,
    beneficios: [
      '4 Barras de Proteína (2 sortidas + 2 premium)',
      '1 Doce Proteico funcional + 1 Pote de Gummies',
      '10% OFF fixo em compras avulsas na loja',
      'Frete grátis nas entregas mensais do Clube',
      'Acesso antecipado a lançamentos e sabores limitados',
    ],
  },
  {
    id: 'PRO',
    nome: 'Pro',
    subtitulo: 'Variedade completa para o mês inteiro',
    valorMensal: 119.9,
    destaque: true,
    beneficios: [
      '4 Barras de Proteína + 1 Pote de Gummies Funcionais',
      '1 Mix de Panqueca Proteica + 1 Pasta Proteica Gourmet',
      '15% OFF fixo em compras avulsas na loja',
      'Frete grátis garantido na caixa mensal do Clube',
      'Acesso prioritário a novos sabores e pré-vendas',
    ],
  },
  {
    id: 'ELITE',
    nome: 'Elite',
    subtitulo: 'Experiência máxima em brindes e novidades',
    valorMensal: 169.9,
    destaque: false,
    beneficios: [
      '4 Barras + 3 Doces Proteicos + Gummies + Pasta Gourmet',
      '1 Mix de Panqueca + 2 Bebidas Proteicas (RTD)',
      '20% OFF fixo em compras avulsas na loja',
      'Frete expresso grátis em todo o Brasil',
      'Brinde Exclusivo: Coqueteleira Inox Edição Limitada FitWork',
    ],
  },
];

@Component({
  selector: 'app-clube',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './clube.html',
})
export class Clube implements OnInit {
  private readonly clubeService = inject(ClubeService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notificacao = inject(NotificacaoService);
  readonly sessao = inject(SessaoService);

  planos = signal<PlanoClube[]>(PLANOS_PADRAO);
  planoSelecionado = signal<CodigoPlanoClube>('PRO');
  assinaturaAtual = signal<AssinaturaClube | null>(null);

  ngOnInit(): void {
    const param = (this.route.snapshot.queryParamMap.get('plano') ?? '').toUpperCase();
    if (param === 'START' || param === 'PLUS' || param === 'PRO' || param === 'ELITE') {
      this.planoSelecionado.set(param);
    }

    this.clubeService.listarPlanos().subscribe({
      next: (lista) => {
        if (lista.length > 0) this.planos.set(lista);
      },
      error: () => {},
    });

    if (this.sessao.estaAutenticado() && this.sessao.cadastroCliente()) {
      this.clubeService.minhaAssinatura().subscribe({
        next: (ativa) => {
          if (ativa) this.assinaturaAtual.set(ativa);
        },
        error: () => {},
      });
    }
  }

  selecionarPlano(codigo: CodigoPlanoClube): void {
    this.planoSelecionado.set(codigo);
  }

  confirmarEIrParaPagamento(codigo?: CodigoPlanoClube): void {
    const escolhido = codigo ?? this.planoSelecionado();
    this.planoSelecionado.set(escolhido);
    const destino = `/loja/pagamento?tipo=assinatura&plano=${escolhido}`;
    if (!this.sessao.estaAutenticado()) {
      this.notificacao.sucesso('Entre ou crie sua conta rápida para concluir sua assinatura do Clube FitWork.');
      this.router.navigate(['/usuario/login'], { queryParams: { retorno: destino } });
      return;
    }
    this.router.navigate(['/loja/pagamento'], {
      queryParams: { tipo: 'assinatura', plano: escolhido },
    });
  }
}
