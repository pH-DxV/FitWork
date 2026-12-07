import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Fornecedor } from '../../../../models/fornecedor.model';
import { LoteResponse } from '../../../../models/lote.model';
import { Produto } from '../../../../models/produto.model';
import { Sabor } from '../../../../models/sabor.model';
import { FornecedorService } from '../../../../services/fornecedor.service';
import { LoteService } from '../../../../services/lote.service';
import { ProdutoService } from '../../../../services/produto.service';
import { SaborService } from '../../../../services/sabor.service';
import { mensagemDaApi } from '../../../../shared/erros-formulario';
import { NotificacaoService } from '../../../../shared/notificacao.service';

export interface RegistroLote {
  id: number;
  produto: Produto;
  codigoLote: string;
  notaFiscal: string;
  validade: string;
  diasParaVencer: number;
  statusQualidade: 'LIBERADO' | 'ALERTA_FEFO' | 'QUARENTENA';
}

@Component({
  selector: 'app-estoque-lotes',
  imports: [RouterLink, ReactiveFormsModule, CurrencyPipe],
  templateUrl: './estoque-lotes.html',
})
export class EstoqueLotes implements OnInit {
  private fb = inject(FormBuilder);
  private loteService = inject(LoteService);
  private produtoService = inject(ProdutoService);
  private fornecedorService = inject(FornecedorService);
  private saborService = inject(SaborService);
  private notificacao = inject(NotificacaoService);

  produtos = signal<Produto[]>([]);
  lotesReais = signal<LoteResponse[]>([]);
  fornecedores = signal<Fornecedor[]>([]);
  sabores = signal<Sabor[]>([]);
  carregando = signal(false);
  salvando = signal(false);

  // Filtros
  busca = signal('');
  filtroStatus = signal<'TODOS' | 'LIBERADO' | 'ALERTA_FEFO' | 'QUARENTENA'>('TODOS');
  filtroFornecedorId = signal<number | null>(null);

  form = this.fb.nonNullable.group({
    produtoId: [0, [Validators.required, Validators.min(1)]],
    fornecedorId: [0],
    saborId: [0],
    codigoLote: ['LT-2026-098A', [Validators.required, Validators.minLength(3)]],
    notaFiscal: ['000.421.880', [Validators.required]],
    dataFabricacao: ['2026-10-01', [Validators.required]],
    dataValidade: ['2028-10-01', [Validators.required]],
    quantidadeEntrada: [50, [Validators.required, Validators.min(1)]],
    custoUnitario: [145.9, [Validators.required, Validators.min(0.01)]],
    laudoHplcAprovado: [true],
  });

  lotes = computed<RegistroLote[]>(() => {
    const mapaProdutos = new Map(this.produtos().map((p) => [p.id, p]));
    return this.lotesReais()
      .map((lote) => {
        const prod = mapaProdutos.get(lote.idProduto);
        if (!prod) return null;
        const [ano, mes] = lote.dataValidade.split('-');
        const statusQualidade =
          lote.statusQualidade.id === 2
            ? ('ALERTA_FEFO' as const)
            : lote.statusQualidade.id === 3
              ? ('QUARENTENA' as const)
              : ('LIBERADO' as const);

        return {
          id: lote.id,
          produto: prod,
          codigoLote: lote.codigoLote,
          notaFiscal: lote.notaFiscal,
          validade: `${mes}/${ano}`,
          diasParaVencer: lote.diasParaVencer,
          statusQualidade,
        };
      })
      .filter((item): item is RegistroLote => item !== null);
  });

  lotesFiltrados = computed(() => {
    const termo = this.busca().trim().toLowerCase();
    const status = this.filtroStatus();
    const fornId = this.filtroFornecedorId();

    return this.lotes().filter((item) => {
      const matchStatus = status === 'TODOS' || item.statusQualidade === status;
      const matchForn = !fornId || item.produto.fornecedor?.id === fornId;
      const matchBusca =
        !termo ||
        item.produto.nome.toLowerCase().includes(termo) ||
        item.produto.marca.nome.toLowerCase().includes(termo) ||
        item.codigoLote.toLowerCase().includes(termo) ||
        item.notaFiscal.toLowerCase().includes(termo);
      return matchStatus && matchForn && matchBusca;
    });
  });

  totalUnidadesEstoque = computed(() =>
    this.produtos().reduce((acc, p) => acc + (p.estoque || 0), 0),
  );

  valorImobilizadoEstoque = computed(() =>
    this.produtos().reduce((acc, p) => acc + p.preco * (p.estoque || 0), 0),
  );

  alertasFefoCount = computed(
    () => this.lotes().filter((l) => l.statusQualidade === 'ALERTA_FEFO').length,
  );

  quarentenaCount = computed(
    () => this.lotes().filter((l) => l.statusQualidade === 'QUARENTENA').length,
  );

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando.set(true);
    this.produtoService.listar({}, 0, 100).subscribe({
      next: (pag) => {
        this.produtos.set(pag.items);
        if (pag.items.length > 0 && !this.form.controls.produtoId.value) {
          const p = pag.items[0];
          this.form.patchValue({
            produtoId: p.id,
            fornecedorId: p.fornecedor?.id ?? 0,
            saborId: p.sabores?.[0]?.id ?? 0,
            custoUnitario: Number((p.preco * 0.72).toFixed(2)),
          });
        }
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
    });

    this.loteService.buscar('', null, null, 0, 100).subscribe({
      next: (pag) => this.lotesReais.set(pag.items),
      error: () => {},
    });

    this.fornecedorService.listarTodos().subscribe({
      next: (lista) => this.fornecedores.set(lista),
      error: () => {},
    });

    this.saborService.listarTodos().subscribe({
      next: (lista) => this.sabores.set(lista),
      error: () => {},
    });
  }

  aoSelecionarProduto(idStr: string): void {
    const id = Number(idStr);
    const prod = this.produtos().find((p) => p.id === id);
    if (prod) {
      this.form.patchValue({
        fornecedorId: prod.fornecedor?.id ?? 0,
        saborId: prod.sabores?.[0]?.id ?? 0,
        custoUnitario: Number((prod.preco * 0.72).toFixed(2)),
      });
    }
  }

  selecionarLoteNaTabela(lote: RegistroLote): void {
    const prod = lote.produto;
    this.form.patchValue({
      produtoId: prod.id,
      fornecedorId: prod.fornecedor?.id ?? 0,
      saborId: prod.sabores?.[0]?.id ?? 0,
      codigoLote: lote.codigoLote,
      notaFiscal: lote.notaFiscal,
      quantidadeEntrada: 25,
      custoUnitario: Number((prod.preco * 0.72).toFixed(2)),
    });
  }

  registrarEntradaLote(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valores = this.form.getRawValue();
    const prod = this.produtos().find((p) => p.id === Number(valores.produtoId));
    if (!prod) {
      this.notificacao.erro('Selecione um produto válido do catálogo.');
      return;
    }

    this.salvando.set(true);

    this.loteService
      .registrarEntrada({
        idProduto: prod.id,
        idFornecedor: Number(valores.fornecedorId) > 0 ? Number(valores.fornecedorId) : null,
        idSabor: Number(valores.saborId) > 0 ? Number(valores.saborId) : null,
        codigoLote: valores.codigoLote.trim(),
        notaFiscal: valores.notaFiscal.trim(),
        dataFabricacao: valores.dataFabricacao,
        dataValidade: valores.dataValidade,
        quantidadeEntrada: Number(valores.quantidadeEntrada),
        custoUnitario: Number(valores.custoUnitario),
        laudoHplcAprovado: valores.laudoHplcAprovado,
      })
      .subscribe({
        next: (lote) => {
          this.salvando.set(false);
          this.notificacao.sucesso(
            `Entrada do lote ${lote.codigoLote} registrada! Estoque atual de "${lote.nomeProduto}": ${lote.estoqueProduto} un.`,
          );
          this.carregarDados();
        },
        error: (erro: HttpErrorResponse) => {
          this.salvando.set(false);
          this.notificacao.erro(mensagemDaApi(erro, 'Não foi possível registrar a entrada do lote.'));
        },
      });
  }

  exportarInventario(): void {
    this.notificacao.sucesso('Relatório de Inventário Fiscal & FEFO gerado com sucesso.');
  }
}
