import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { Cupom, CupomService } from '../../../../services/cupom.service';
import { ParceiroAdmin, ParceiroService } from '../../../../services/parceiro.service';
import { confirmar } from '../../../../shared/confirmacao-dialog';
import { mensagemDaApi } from '../../../../shared/erros-formulario';
import { NotificacaoService } from '../../../../shared/notificacao.service';

@Component({
  selector: 'app-cupom-list',
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink],
  templateUrl: './cupom-list.html',
})
export class CupomList implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly cupomService = inject(CupomService);
  private readonly parceiroService = inject(ParceiroService);
  private readonly dialog = inject(MatDialog);
  private readonly notificacao = inject(NotificacaoService);

  cupons = signal<Cupom[]>([]);
  parceiros = signal<ParceiroAdmin[]>([]);
  carregando = signal(true);
  modalAberto = signal(false);
  editandoId = signal<number | null>(null);
  salvando = signal(false);

  form = this.fb.nonNullable.group({
    codigo: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
    descricao: ['', [Validators.maxLength(160)]],
    percentualDesconto: [10, [Validators.required, Validators.min(1), Validators.max(50)]],
    dataInicio: ['', [Validators.required]],
    dataFim: ['', [Validators.required]],
    limiteUsosTotal: [null as number | null],
    valorMinimoPedido: [null as number | null],
    idParceiro: [null as number | null],
    ativo: [true],
  });

  ngOnInit(): void {
    this.carregar();
    this.parceiroService.listarAdmin('APROVADO').subscribe({
      next: (lista) => this.parceiros.set(lista),
      error: () => {},
    });
  }

  carregar(): void {
    this.carregando.set(true);
    this.cupomService.listarTodos().subscribe({
      next: (lista) => {
        this.cupons.set(lista);
        this.carregando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.carregando.set(false);
        this.notificacao.erro(mensagemDaApi(err, 'Erro ao carregar cupons.'));
      },
    });
  }

  abrirNovo(): void {
    this.editandoId.set(null);
    const agora = new Date();
    const fim = new Date(agora.getTime() + 90 * 24 * 60 * 60 * 1000);
    this.form.reset({
      codigo: '',
      descricao: '',
      percentualDesconto: 10,
      dataInicio: this.paraInputLocal(agora),
      dataFim: this.paraInputLocal(fim),
      limiteUsosTotal: 200,
      valorMinimoPedido: null,
      idParceiro: null,
      ativo: true,
    });
    this.modalAberto.set(true);
  }

  abrirEdicao(c: Cupom): void {
    this.editandoId.set(c.id);
    this.form.reset({
      codigo: c.codigo,
      descricao: c.descricao ?? '',
      percentualDesconto: c.percentualDesconto,
      dataInicio: c.dataInicio.slice(0, 16),
      dataFim: c.dataFim.slice(0, 16),
      limiteUsosTotal: c.limiteUsosTotal,
      valorMinimoPedido: c.valorMinimoPedido,
      idParceiro: c.idParceiro,
      ativo: c.ativo,
    });
    this.modalAberto.set(true);
  }

  normalizarCodigoInput(): void {
    const val = this.form.controls.codigo.value;
    if (val) {
      this.form.controls.codigo.setValue(val.replace(/\s+/g, '').toUpperCase().slice(0, 20));
    }
  }

  salvar(): void {
    this.normalizarCodigoInput();
    if (this.form.invalid || this.salvando()) {
      this.form.markAllAsTouched();
      return;
    }

    this.salvando.set(true);
    const v = this.form.getRawValue();
    const payload = {
      codigo: v.codigo,
      descricao: v.descricao.trim() || null,
      percentualDesconto: Number(v.percentualDesconto),
      dataInicio: v.dataInicio.length === 16 ? `${v.dataInicio}:00` : v.dataInicio,
      dataFim: v.dataFim.length === 16 ? `${v.dataFim}:00` : v.dataFim,
      limiteUsosTotal: v.limiteUsosTotal ? Number(v.limiteUsosTotal) : null,
      valorMinimoPedido: v.valorMinimoPedido ? Number(v.valorMinimoPedido) : null,
      ativo: v.ativo,
      idParceiro: v.idParceiro ? Number(v.idParceiro) : null,
    };

    const id = this.editandoId();
    const req = id ? this.cupomService.atualizar(id, payload) : this.cupomService.criar(payload);
    req.subscribe({
      next: () => {
        this.salvando.set(false);
        this.modalAberto.set(false);
        this.notificacao.sucesso(id ? 'Cupom atualizado.' : 'Cupom criado com sucesso.');
        this.carregar();
      },
      error: (err: HttpErrorResponse) => {
        this.salvando.set(false);
        this.notificacao.erro(mensagemDaApi(err, 'Não foi possível salvar o cupom.'));
      },
    });
  }

  excluir(c: Cupom): void {
    confirmar(this.dialog, {
      titulo: 'Excluir cupom',
      mensagem: `Deseja excluir o cupom "${c.codigo}"?`,
    }).subscribe((ok) => {
      if (!ok) return;
      this.cupomService.excluir(c.id).subscribe({
        next: () => {
          this.notificacao.sucesso('Cupom excluído.');
          this.carregar();
        },
        error: (err: HttpErrorResponse) =>
          this.notificacao.erro(mensagemDaApi(err, 'Erro ao excluir cupom.')),
      });
    });
  }

  private paraInputLocal(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
}
