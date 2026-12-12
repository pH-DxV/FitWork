import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Categoria } from '../../../../models/categoria.model';
import { Produto } from '../../../../models/produto.model';
import { TipoProteina } from '../../../../models/tipo-proteina.model';
import { CategoriaService } from '../../../../services/categoria.service';
import { ProdutoService } from '../../../../services/produto.service';
import { NotificacaoService } from '../../../../shared/notificacao.service';

type ModoAplicacao = 'SELECIONADOS' | 'CATEGORIA' | 'DEPARTAMENTO' | 'COMBOS' | 'INDIVIDUAL';

@Component({
  selector: 'app-promocao-list',
  imports: [CurrencyPipe, ReactiveFormsModule],
  templateUrl: './promocao-list.html',
})
export class PromocaoList implements OnInit {
  private fb = inject(FormBuilder);
  private produtoService = inject(ProdutoService);
  private categoriaService = inject(CategoriaService);
  private notificacao = inject(NotificacaoService);

  produtos = signal<Produto[]>([]);
  categorias = signal<Categoria[]>([]);
  departamentos = signal<TipoProteina[]>([]);
  carregando = signal(true);
  salvando = signal(false);

  filtroTexto = signal('');
  selecionadosIds = signal<number[]>([]);
  modo = signal<ModoAplicacao>('SELECIONADOS');
  produtoIndividual = signal<Produto | null>(null);

  form = this.fb.nonNullable.group({
    nomePromocao: ['', [Validators.required, Validators.maxLength(80)]],
    percentualDesconto: [15, [Validators.required, Validators.min(1), Validators.max(90)]],
    dataInicio: [''],
    dataFim: [''],
    idCategoria: [0],
    idDepartamento: [0],
  });

  produtosFiltrados = computed(() => {
    const termo = this.filtroTexto().trim().toLowerCase();
    if (!termo) return this.produtos();
    return this.produtos().filter(
      (p) =>
        p.nome.toLowerCase().includes(termo) ||
        p.categoria?.nome.toLowerCase().includes(termo) ||
        p.marca?.nome.toLowerCase().includes(termo) ||
        (p.nomePromocao ?? '').toLowerCase().includes(termo),
    );
  });

  todosSelecionados = computed(() => {
    const lista = this.produtosFiltrados();
    if (lista.length === 0) return false;
    const set = new Set(this.selecionadosIds());
    return lista.every((p) => set.has(p.id));
  });

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando.set(true);
    this.produtoService.listar({}, 0, 200).subscribe({
      next: (pag) => {
        this.produtos.set(pag.items);
        this.carregando.set(false);
      },
      error: () => {
        this.carregando.set(false);
        this.notificacao.erro('Não foi possível carregar os produtos.');
      },
    });
    this.categoriaService.listarTodos().subscribe({
      next: (lista) => this.categorias.set(lista),
      error: () => {},
    });
    this.produtoService.listarTiposProteina().subscribe({
      next: (lista) => this.departamentos.set(lista),
      error: () => {},
    });
  }

  selecionarModo(novoModo: ModoAplicacao): void {
    this.modo.set(novoModo);
    if (novoModo !== 'INDIVIDUAL') {
      this.produtoIndividual.set(null);
    }
  }

  editarIndividual(produto: Produto): void {
    this.produtoIndividual.set(produto);
    this.modo.set('INDIVIDUAL');
    this.form.patchValue({
      nomePromocao: produto.nomePromocao ?? '',
      percentualDesconto: produto.percentualDesconto ?? 15,
    });
  }

  estaSelecionado(id: number): boolean {
    return this.selecionadosIds().includes(id);
  }

  alternarSelecao(id: number): void {
    this.selecionadosIds.update((ids) =>
      ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
    );
  }

  alternarTodos(): void {
    const lista = this.produtosFiltrados();
    if (this.todosSelecionados()) {
      const remover = new Set(lista.map((p) => p.id));
      this.selecionadosIds.update((ids) => ids.filter((id) => !remover.has(id)));
      return;
    }
    const atual = new Set(this.selecionadosIds());
    for (const p of lista) atual.add(p.id);
    this.selecionadosIds.set(Array.from(atual));
  }

  private resolverIdsAlvo(): number[] {
    switch (this.modo()) {
      case 'INDIVIDUAL':
        return this.produtoIndividual() ? [this.produtoIndividual()!.id] : [];
      case 'CATEGORIA': {
        const idCat = Number(this.form.controls.idCategoria.value);
        return this.produtos().filter((p) => p.categoria?.id === idCat).map((p) => p.id);
      }
      case 'DEPARTAMENTO': {
        const idDep = Number(this.form.controls.idDepartamento.value);
        return this.produtos().filter((p) => p.tipoProteina?.id === idDep).map((p) => p.id);
      }
      case 'COMBOS':
        return this.produtos()
          .filter(
            (p) =>
              p.categoria?.nome.toLowerCase().includes('kit') ||
              p.nome.toLowerCase().includes('kit') ||
              p.nome.toLowerCase().includes('combo'),
          )
          .map((p) => p.id);
      default:
        return this.selecionadosIds();
    }
  }

  aplicarPromocao(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notificacao.erro('Informe o nome da campanha e um percentual entre 1% e 90%.');
      return;
    }
    const ids = this.resolverIdsAlvo();
    if (ids.length === 0) {
      this.notificacao.erro('Nenhum produto encontrado para o alvo escolhido.');
      return;
    }
    const { percentualDesconto, nomePromocao, dataInicio, dataFim } = this.form.getRawValue();
    if (dataInicio && dataFim && new Date(dataFim) <= new Date(dataInicio)) {
      this.notificacao.erro('A data/hora de fim deve ser posterior à data/hora de início.');
      return;
    }
    this.salvando.set(true);
    this.produtoService.aplicarPromocaoEmLote(ids, percentualDesconto, nomePromocao.trim()).subscribe({
      next: () => {
        this.salvando.set(false);
        const periodo = dataInicio || dataFim ? ` (${dataInicio || '...'} até ${dataFim || '...'})` : '';
        this.notificacao.sucesso(`Promoção aplicada em ${ids.length} produto(s)${periodo}.`);
        this.carregarDados();
      },
      error: () => {
        this.salvando.set(false);
        this.notificacao.erro('Não foi possível aplicar a promoção.');
      },
    });
  }

  removerPromocao(ids?: number[]): void {
    const alvo = ids ?? this.resolverIdsAlvo();
    if (alvo.length === 0) {
      this.notificacao.erro('Selecione ao menos um produto para remover a promoção.');
      return;
    }
    this.salvando.set(true);
    this.produtoService.aplicarPromocaoEmLote(alvo, null, null).subscribe({
      next: () => {
        this.salvando.set(false);
        this.notificacao.sucesso(`Promoção removida de ${alvo.length} produto(s).`);
        this.carregarDados();
      },
      error: () => {
        this.salvando.set(false);
        this.notificacao.erro('Não foi possível remover a promoção.');
      },
    });
  }
}
