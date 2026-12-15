import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CupomService } from '../../../../services/cupom.service';
import {
  ParceiroAdmin,
  ParceiroService,
  StatusParceiro,
} from '../../../../services/parceiro.service';
import { mensagemDaApi } from '../../../../shared/erros-formulario';
import { NotificacaoService } from '../../../../shared/notificacao.service';

@Component({
  selector: 'app-parceiro-list',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './parceiro-list.html',
})
export class ParceiroList implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly parceiroService = inject(ParceiroService);
  private readonly cupomService = inject(CupomService);
  private readonly notificacao = inject(NotificacaoService);

  parceiros = signal<ParceiroAdmin[]>([]);
  carregando = signal(true);
  filtroStatus = signal<'' | StatusParceiro>('');
  processandoId = signal<number | null>(null);
  pagandoComissaoId = signal<number | null>(null);

  parceiroModalCupom = signal<ParceiroAdmin | null>(null);
  gerandoCupom = signal(false);

  formCupom = this.fb.nonNullable.group({
    codigoPersonalizado: ['', [Validators.maxLength(20)]],
    percentualDesconto: [15, [Validators.required, Validators.min(1), Validators.max(50)]],
    limiteUsosTotal: [300, [Validators.min(1)]],
    valorMinimoPedido: [0, [Validators.min(0)]],
  });

  contagemPendentes = computed(
    () => this.parceiros().filter((p) => p.status === 'PENDENTE').length,
  );
  contagemAprovados = computed(
    () => this.parceiros().filter((p) => p.status === 'APROVADO').length,
  );

  parceirosFiltrados = computed(() => {
    const st = this.filtroStatus();
    if (!st) return this.parceiros();
    return this.parceiros().filter((p) => p.status === st);
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.parceiroService.listarAdmin().subscribe({
      next: (lista) => {
        this.parceiros.set(lista);
        this.parceiroService.pendentesCount.set(this.contagemPendentes());
        this.carregando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.carregando.set(false);
        this.notificacao.erro(mensagemDaApi(err, 'Não foi possível carregar os parceiros.'));
      },
    });
  }

  alterarStatus(parceiro: ParceiroAdmin, status: StatusParceiro): void {
    this.processandoId.set(parceiro.id);
    this.parceiroService.atualizarStatus(parceiro.id, status).subscribe({
      next: (atualizado) => {
        this.processandoId.set(null);
        this.parceiros.update((lista) =>
          lista.map((p) => (p.id === atualizado.id ? atualizado : p)),
        );
        this.parceiroService.pendentesCount.set(this.contagemPendentes());
        this.notificacao.sucesso(
          status === 'APROVADO'
            ? `${atualizado.nome} aprovado(a) como parceiro oficial!`
            : `Solicitação de ${atualizado.nome} marcada como ${status}.`,
        );
      },
      error: (err: HttpErrorResponse) => {
        this.processandoId.set(null);
        this.notificacao.erro(mensagemDaApi(err, 'Erro ao atualizar status do parceiro.'));
      },
    });
  }

  abrirModalCupom(parceiro: ParceiroAdmin): void {
    this.parceiroModalCupom.set(parceiro);
    const pct = parceiro.percentualCupom ?? 15;
    this.formCupom.reset({
      codigoPersonalizado: parceiro.codigoCupom ?? parceiro.sugestaoCupom ?? '',
      percentualDesconto: pct,
      limiteUsosTotal: 300,
      valorMinimoPedido: 0,
    });
  }

  sugerirCodigoAutomatico(): void {
    const p = this.parceiroModalCupom();
    if (!p) return;
    const pct = Number(this.formCupom.controls.percentualDesconto.value || 15);
    const base = p.sugestaoCupom || p.instagram.replace('@', '');
    this.cupomService.sugerirCodigo(base, pct, p.idCupom).subscribe({
      next: (res) => this.formCupom.controls.codigoPersonalizado.setValue(res.codigo),
      error: () => {},
    });
  }

  salvarCupomParceiro(): void {
    const p = this.parceiroModalCupom();
    if (!p || this.formCupom.invalid || this.gerandoCupom()) return;

    this.gerandoCupom.set(true);
    const v = this.formCupom.getRawValue();
    this.parceiroService
      .gerarCupom(p.id, {
        codigoPersonalizado: v.codigoPersonalizado.trim().replace(/\s+/g, '').toUpperCase() || null,
        percentualDesconto: Number(v.percentualDesconto),
        limiteUsosTotal: v.limiteUsosTotal ? Number(v.limiteUsosTotal) : null,
        valorMinimoPedido: v.valorMinimoPedido && v.valorMinimoPedido > 0 ? Number(v.valorMinimoPedido) : null,
      })
      .subscribe({
        next: (atualizado) => {
          this.gerandoCupom.set(false);
          this.parceiroModalCupom.set(null);
          this.parceiros.update((lista) =>
            lista.map((item) => (item.id === atualizado.id ? atualizado : item)),
          );
          this.notificacao.sucesso(
            `Cupom ${atualizado.codigoCupom} (${atualizado.percentualCupom}%) vinculado a ${atualizado.nome}!`,
          );
        },
        error: (err: HttpErrorResponse) => {
          this.gerandoCupom.set(false);
          this.notificacao.erro(mensagemDaApi(err, 'Não foi possível gerar o cupom do parceiro.'));
        },
      });
  }

  ajustarBrindes(parceiro: ParceiroAdmin, delta: number): void {
    const novo = Math.max(0, (parceiro.brindesEntregues ?? 0) + delta);
    this.parceiroService.atualizarBrindes(parceiro.id, novo).subscribe({
      next: (atualizado) => {
        this.parceiros.update((lista) =>
          lista.map((p) => (p.id === atualizado.id ? atualizado : p)),
        );
        this.parceiroService.pendentesCount.set(this.contagemPendentes());
      },
      error: (err: HttpErrorResponse) =>
        this.notificacao.erro(mensagemDaApi(err, 'Erro ao atualizar brindes.')),
    });
  }

  registrarPagamentoComissao(parceiro: ParceiroAdmin): void {
    if (parceiro.saldoCashback <= 0 || this.pagandoComissaoId() === parceiro.id) return;

    const valorPago = parceiro.saldoCashback;
    this.pagandoComissaoId.set(parceiro.id);
    this.parceiroService.registrarPagamentoComissao(parceiro.id).subscribe({
      next: (atualizado) => {
        this.pagandoComissaoId.set(null);
        this.parceiros.update((lista) =>
          lista.map((p) => (p.id === atualizado.id ? atualizado : p)),
        );
        this.parceiroService.pendentesCount.set(this.contagemPendentes());
        this.notificacao.sucesso(
          `Comissão de R$ ${valorPago.toFixed(2).replace('.', ',')} de ${atualizado.nome} marcada como paga e saldo zerado!`,
        );
      },
      error: (err: HttpErrorResponse) => {
        this.pagandoComissaoId.set(null);
        this.notificacao.erro(
          mensagemDaApi(err, 'Não foi possível registrar o pagamento da comissão.'),
        );
      },
    });
  }
}
