import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AssinaturaClube,
  ClubeService,
  CodigoPlanoClube,
  PlanoClube,
} from '../../../services/clube.service';
import { HttpErrorResponse } from '@angular/common/http';
import { SessaoService } from '../../../services/sessao.service';
import { mensagemDaApi } from '../../../shared/erros-formulario';
import { NotificacaoService } from '../../../shared/notificacao.service';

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

  planos = signal<PlanoClube[]>([]);
  carregandoPlanos = signal(true);
  erroPlanos = signal(false);
  confirmandoCancelamento = signal(false);
  cancelandoAssinatura = signal(false);
  planoSelecionado = signal<CodigoPlanoClube>('PRO');
  assinaturaAtual = signal<AssinaturaClube | null>(null);

  ngOnInit(): void {
    const param = (this.route.snapshot.queryParamMap.get('plano') ?? '').toUpperCase();
    if (param === 'START' || param === 'PLUS' || param === 'PRO' || param === 'ELITE') {
      this.planoSelecionado.set(param);
    }

    this.carregarPlanos();

    if (this.sessao.estaAutenticado() && this.sessao.cadastroCliente()) {
      this.clubeService.minhaAssinatura().subscribe({
        next: (ativa) => {
          if (ativa) this.assinaturaAtual.set(ativa);
        },
        error: () => {},
      });
    }
  }

  carregarPlanos(): void {
    this.carregandoPlanos.set(true);
    this.erroPlanos.set(false);
    this.clubeService.listarPlanos().subscribe({
      next: (lista) => {
        this.planos.set(lista);
        this.carregandoPlanos.set(false);
      },
      error: () => {
        this.carregandoPlanos.set(false);
        this.erroPlanos.set(true);
      },
    });
  }

  ehPlanoAtual(codigo: CodigoPlanoClube): boolean {
    return this.assinaturaAtual()?.plano === codigo;
  }

  cancelarAssinatura(): void {
    this.cancelandoAssinatura.set(true);
    this.clubeService.cancelar().subscribe({
      next: () => {
        this.cancelandoAssinatura.set(false);
        this.confirmandoCancelamento.set(false);
        this.assinaturaAtual.set(null);
        this.notificacao.sucesso('Assinatura cancelada. Os benefícios deixam de valer nas próximas compras.');
      },
      error: (erro: HttpErrorResponse) => {
        this.cancelandoAssinatura.set(false);
        this.notificacao.erro(mensagemDaApi(erro, 'Não foi possível cancelar a assinatura.'));
      },
    });
  }

  selecionarPlano(codigo: CodigoPlanoClube): void {
    this.planoSelecionado.set(codigo);
  }

  confirmarEIrParaPagamento(codigo?: CodigoPlanoClube): void {
    const escolhido = codigo ?? this.planoSelecionado();
    if (this.ehPlanoAtual(escolhido)) {
      this.notificacao.sucesso('Este já é o seu plano atual.');
      return;
    }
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
