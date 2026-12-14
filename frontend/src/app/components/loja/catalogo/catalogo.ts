import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { Categoria } from '../../../models/categoria.model';
import { Marca } from '../../../models/marca.model';
import { Produto } from '../../../models/produto.model';
import { TipoProteina } from '../../../models/tipo-proteina.model';
import { CarrinhoService } from '../../../services/carrinho.service';
import { CategoriaService } from '../../../services/categoria.service';
import { FavoritoService } from '../../../services/favorito.service';
import { MarcaService } from '../../../services/marca.service';
import { ProdutoService } from '../../../services/produto.service';
import { SessaoService } from '../../../services/sessao.service';
import { mensagemDaApi } from '../../../shared/erros-formulario';
import { NotificacaoService } from '../../../shared/notificacao.service';

export type OrdemCatalogo =
  | 'destaques'
  | 'mais_procurados'
  | 'menos_procurados'
  | 'menor_preco'
  | 'maior_preco'
  | 'nome_az';
export type DietaFiltro = 'vegano' | 'vegetariano' | null;
export type ObjetivoFiltro = 'ganho-massa' | 'emagrecimento' | 'energia' | 'recuperacao' | null;

const CATEGORIAS_POR_OBJETIVO: Record<Exclude<ObjetivoFiltro, null>, string[]> = {
  'ganho-massa': ['whey', 'creatina', 'hipercalórico', 'caseína', 'albumina', 'aminoácidos', 'kit'],
  emagrecimento: ['termogênico', 'proteína vegetal', 'whey', 'barra', 'gummies', 'bebidas'],
  energia: ['pré-treino', 'carboidrato', 'eletrólitos', 'creatina', 'termogênico'],
  recuperacao: ['multivitamínico', 'ômega', 'colágeno', 'probiótico', 'aminoácidos', 'creatina'],
};

@Component({
  selector: 'app-catalogo',
  imports: [
    CurrencyPipe,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatSelectModule,
    MatFormFieldModule,
    MatPaginatorModule,
  ],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css',
})
export class Catalogo implements OnInit {
  private produtoService = inject(ProdutoService);
  private categoriaService = inject(CategoriaService);
  private marcaService = inject(MarcaService);
  private carrinho = inject(CarrinhoService);
  private notificacao = inject(NotificacaoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  favoritoService = inject(FavoritoService);
  sessao = inject(SessaoService);

  modoPaginaFavoritos = signal(false);

  produtos = signal<Produto[]>([]);
  tipos = signal<TipoProteina[]>([]);
  categorias = signal<Categoria[]>([]);
  marcas = signal<Marca[]>([]);
  totalItems = signal(0);
  pageIndex = signal(0);
  pageSize = signal(15);
  carregando = signal(false);
  erro = signal('');

  busca = signal('');
  tipoSelecionado = signal<number | null>(null);
  categoriaSelecionada = signal<number | null>(null);
  marcaSelecionada = signal<number | null>(null);
  apenasOfertas = signal(false);
  apenasNatal = signal(false);
  apenasFavoritos = signal(false);
  dietaSelecionada = signal<DietaFiltro>(null);
  objetivoSelecionado = signal<ObjetivoFiltro>(null);
  ordenacao = signal<OrdemCatalogo>('destaques');

  filtrosMobileAbertos = signal(false);
  mostrarTodasCategorias = signal(false);
  mostrarTodasMarcas = signal(false);

  private categoriaNomePendente: string | null = null;

  /** sabor escolhido em cada card (id do produto -> nome do sabor) */
  saborEscolhido: Record<number, string> = {};

  categoriasVisiveis = computed(() => {
    const lista = this.categorias();
    return this.mostrarTodasCategorias() ? lista : lista.slice(0, 5);
  });

  marcasVisiveis = computed(() => {
    const lista = this.marcas();
    return this.mostrarTodasMarcas() ? lista : lista.slice(0, 5);
  });

  temFiltrosAtivos = computed(
    () =>
      this.tipoSelecionado() !== null ||
      this.categoriaSelecionada() !== null ||
      this.marcaSelecionada() !== null ||
      this.apenasOfertas() ||
      this.apenasNatal() ||
      (!this.modoPaginaFavoritos() && this.apenasFavoritos()) ||
      this.dietaSelecionada() !== null ||
      this.objetivoSelecionado() !== null ||
      !!this.busca(),
  );

  produtosOrdenados = computed(() => {
    const emFavoritos = this.modoPaginaFavoritos() || this.apenasFavoritos();
    let lista = this.modoPaginaFavoritos()
      ? [...this.favoritoService.favoritos()]
      : [...this.produtos()];

    if (this.apenasFavoritos() && !this.modoPaginaFavoritos()) {
      const idsFav = this.favoritoService.idsFavoritos();
      lista = lista.filter((p) => idsFav.has(p.id));
    }

    const termoBusca = this.busca().trim().toLowerCase();
    if (this.modoPaginaFavoritos()) {
      if (termoBusca) {
        lista = lista.filter((p) => p.nome.toLowerCase().includes(termoBusca));
      }
      if (this.tipoSelecionado() !== null) {
        lista = lista.filter((p) => p.tipoProteina.id === this.tipoSelecionado());
      }
      if (this.categoriaSelecionada() !== null) {
        lista = lista.filter((p) => p.categoria.id === this.categoriaSelecionada());
      }
      if (this.marcaSelecionada() !== null) {
        lista = lista.filter((p) => p.marca.id === this.marcaSelecionada());
      }
    } else if (!emFavoritos && !termoBusca) {
      // Regra da vitrine principal: itens sem estoque ficam ocultos exceto na busca por nome ou favoritos
      lista = lista.filter((p) => p.estoque > 0);
    }

    if (this.apenasOfertas()) {
      lista = lista.filter((p) => !!p.precoPromocional || (p.percentualDesconto ?? 0) > 0);
    }

    if (this.apenasNatal()) {
      lista = lista.filter((p) => (p.nomePromocao ?? '').toLowerCase().includes('natal'));
    }

    const dieta = this.dietaSelecionada();
    if (dieta === 'vegano') {
      lista = lista.filter(
        (p) =>
          p.tipoProteina.id === 5 ||
          p.categoria.nome.toLowerCase().includes('vegetal') ||
          p.nome.toLowerCase().includes('vegan'),
      );
    } else if (dieta === 'vegetariano') {
      lista = lista.filter((p) => p.tipoProteina.id !== 3 || !p.categoria.nome.toLowerCase().includes('colágeno'));
    }

    const objetivo = this.objetivoSelecionado();
    if (objetivo) {
      const termos = CATEGORIAS_POR_OBJETIVO[objetivo];
      lista = lista.filter((p) => {
        const texto = `${p.categoria.nome} ${p.nome} ${p.descricao ?? ''}`.toLowerCase();
        return termos.some((t) => texto.includes(t));
      });
    }

    const ordem = this.ordenacao();
    if (ordem === 'mais_procurados') {
      return lista.sort((a, b) => {
        const scoreA = (a.percentualDesconto ?? 0) * 10 + (100 - Math.min(a.estoque, 100));
        const scoreB = (b.percentualDesconto ?? 0) * 10 + (100 - Math.min(b.estoque, 100));
        return scoreB - scoreA;
      });
    }
    if (ordem === 'menos_procurados') {
      return lista.sort((a, b) => {
        const scoreA = (a.percentualDesconto ?? 0) * 10 + (100 - Math.min(a.estoque, 100));
        const scoreB = (b.percentualDesconto ?? 0) * 10 + (100 - Math.min(b.estoque, 100));
        return scoreA - scoreB;
      });
    }
    if (ordem === 'menor_preco') {
      return lista.sort((a, b) => (a.precoPromocional ?? a.preco) - (b.precoPromocional ?? b.preco));
    }
    if (ordem === 'maior_preco') {
      return lista.sort((a, b) => (b.precoPromocional ?? b.preco) - (a.precoPromocional ?? a.preco));
    }
    if (ordem === 'nome_az') {
      return lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    }
    return lista;
  });

  constructor() {
    this.modoPaginaFavoritos.set(this.route.snapshot.data['modoFavoritos'] === true);
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((pathParams) => {
      const id = pathParams.get('id');
      const tipo = this.route.snapshot.data['tipoFiltroRota'];
      if (id && tipo === 'marca') {
        this.marcaSelecionada.set(Number(id));
      } else if (id && tipo === 'categoria') {
        this.categoriaSelecionada.set(Number(id));
      }
      this.pageIndex.set(0);
      this.carregar();
    });

    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.busca.set(params.get('busca') ?? '');

      const idRota = this.route.snapshot.paramMap.get('id');
      const tipoRota = this.route.snapshot.data['tipoFiltroRota'];

      const marcaParam = params.get('marca');
      if (marcaParam) {
        this.marcaSelecionada.set(Number(marcaParam));
      } else if (tipoRota === 'marca' && idRota) {
        this.marcaSelecionada.set(Number(idRota));
      } else {
        this.marcaSelecionada.set(null);
      }

      const filtroParam = params.get('filtro');
      this.apenasOfertas.set(filtroParam === 'ofertas');

      const dietaParam = params.get('dieta');
      this.dietaSelecionada.set(
        dietaParam === 'vegano' || dietaParam === 'vegetariano' ? dietaParam : null,
      );

      const objParam = params.get('objetivo') as ObjetivoFiltro;
      this.objetivoSelecionado.set(
        objParam && objParam in CATEGORIAS_POR_OBJETIVO ? objParam : null,
      );

      const ordParam = params.get('ordenacao') as OrdemCatalogo | null;
      if (ordParam) this.ordenacao.set(ordParam);

      const catParam = params.get('categoria');
      if (catParam) {
        this.resolverCategoriaPorParam(catParam);
      } else if (tipoRota === 'categoria' && idRota) {
        this.categoriaSelecionada.set(Number(idRota));
      } else {
        this.categoriaNomePendente = null;
        this.categoriaSelecionada.set(null);
      }

      this.pageIndex.set(0);
      this.carregar();
    });
  }

  ngOnInit(): void {
    this.produtoService.listarTiposProteina().subscribe((lista) => this.tipos.set(lista));
    this.categoriaService.listarTodos().subscribe((lista) => {
      this.categorias.set(lista);
      if (this.categoriaNomePendente) {
        this.resolverCategoriaPorParam(this.categoriaNomePendente);
        this.carregar();
      }
    });
    this.marcaService.listarTodos().subscribe((lista) => {
      this.marcas.set(lista.filter((m) => m.ativa));
    });
  }

  private resolverCategoriaPorParam(param: string): void {
    const idNumerico = Number(param);
    if (!Number.isNaN(idNumerico) && idNumerico > 0) {
      this.categoriaSelecionada.set(idNumerico);
      this.categoriaNomePendente = null;
      return;
    }

    const lista = this.categorias();
    if (lista.length === 0) {
      this.categoriaNomePendente = param;
      return;
    }

    const encontrada = lista.find(
      (c) => c.nome.toLowerCase() === param.trim().toLowerCase(),
    );
    this.categoriaSelecionada.set(encontrada ? encontrada.id : null);
    this.categoriaNomePendente = null;
  }

  carregar(): void {
    if (this.modoPaginaFavoritos()) {
      this.favoritoService.recarregar();
      this.carregando.set(false);
      return;
    }

    this.carregando.set(true);
    this.erro.set('');
    const usaFiltroLocal =
      this.apenasOfertas() ||
      this.apenasNatal() ||
      this.apenasFavoritos() ||
      this.dietaSelecionada() !== null ||
      this.objetivoSelecionado() !== null;

    const filtro = {
      nome: this.busca(),
      idTipoProteina: this.tipoSelecionado(),
      idCategoria: this.categoriaSelecionada(),
      idMarca: this.marcaSelecionada(),
      ativo: true,
      vitrine: !this.apenasFavoritos(),
    };

    const tamanho = usaFiltroLocal ? 100 : this.pageSize();
    const paginaIdx = usaFiltroLocal ? 0 : this.pageIndex();

    this.produtoService.listar(filtro, paginaIdx, tamanho).subscribe({
      next: (pagina) => {
        this.produtos.set(pagina.items);
        this.totalItems.set(usaFiltroLocal ? this.produtosOrdenados().length : pagina.totalItems);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar os produtos.'));
        this.carregando.set(false);
      },
    });
  }

  selecionarTipo(id: number | null): void {
    this.tipoSelecionado.set(this.tipoSelecionado() === id ? null : id);
    this.pageIndex.set(0);
    this.carregar();
  }

  selecionarCategoria(id: number | null): void {
    this.categoriaSelecionada.set(this.categoriaSelecionada() === id ? null : id);
    this.pageIndex.set(0);
    this.carregar();
  }

  selecionarMarca(id: number | null): void {
    this.marcaSelecionada.set(this.marcaSelecionada() === id ? null : id);
    this.pageIndex.set(0);
    this.carregar();
  }

  alternarOfertas(): void {
    this.apenasOfertas.update((v) => !v);
    this.pageIndex.set(0);
    this.carregar();
  }

  alternarNatal(): void {
    this.apenasNatal.update((v) => !v);
    this.pageIndex.set(0);
    this.carregar();
  }

  alternarFiltroFavoritos(): void {
    if (!this.sessao.estaAutenticado()) {
      this.notificacao.erro('Entre na sua conta para filtrar seus produtos favoritos.');
      this.router.navigate(['/usuario/login'], { queryParams: { retorno: this.router.url } });
      return;
    }
    this.apenasFavoritos.update((v) => !v);
    this.pageIndex.set(0);
    this.carregar();
  }

  selecionarDieta(dieta: DietaFiltro): void {
    this.dietaSelecionada.set(this.dietaSelecionada() === dieta ? null : dieta);
    this.pageIndex.set(0);
    this.carregar();
  }

  selecionarObjetivo(objetivo: ObjetivoFiltro): void {
    this.objetivoSelecionado.set(this.objetivoSelecionado() === objetivo ? null : objetivo);
    this.pageIndex.set(0);
    this.carregar();
  }

  alterarOrdenacao(valor: string): void {
    this.ordenacao.set((valor as OrdemCatalogo) || 'destaques');
  }

  limparFiltros(): void {
    this.tipoSelecionado.set(null);
    this.categoriaSelecionada.set(null);
    this.marcaSelecionada.set(null);
    this.apenasOfertas.set(false);
    this.apenasNatal.set(false);
    this.apenasFavoritos.set(false);
    this.dietaSelecionada.set(null);
    this.objetivoSelecionado.set(null);
    this.ordenacao.set('destaques');
    this.pageIndex.set(0);
    this.router.navigate([this.modoPaginaFavoritos() ? '/loja/favoritos' : '/produtos'], {
      queryParams: {},
    });
  }

  mudarPagina(evento: PageEvent): void {
    this.pageIndex.set(evento.pageIndex);
    this.pageSize.set(evento.pageSize);
    this.carregar();
  }

  disponivel(produto: Produto): boolean {
    return produto.ativo && produto.estoque > 0;
  }

  escolherSabor(produto: Produto, sabor: string): void {
    this.saborEscolhido[produto.id] = sabor;
  }

  alternarFavorito(produto: Produto): void {
    if (!this.sessao.estaAutenticado() || !this.sessao.cadastroCliente()) {
      this.notificacao.erro('Entre na sua conta de cliente para salvar produtos nos favoritos.');
      this.router.navigate(['/usuario/login'], { queryParams: { retorno: this.router.url } });
      return;
    }
    this.favoritoService.alternar(produto).subscribe({
      error: () => this.notificacao.erro('Não foi possível atualizar seus favoritos agora.'),
    });
  }

  ehFavorito(idProduto: number): boolean {
    return this.favoritoService.ehFavorito(idProduto);
  }

  adicionar(produto: Produto): void {
    if (!this.disponivel(produto)) {
      this.notificacao.erro('Produto esgotado no momento.');
      return;
    }
    const sabor = this.saborEscolhido[produto.id] ?? produto.sabores[0]?.nome ?? null;
    this.carrinho.adicionar(produto, sabor);
    this.notificacao.sucesso(`${produto.nome} adicionado ao carrinho.`);
  }

  avisarDisponibilidade(produto: Produto): void {
    this.notificacao.sucesso(`Você será avisado quando ${produto.nome} estiver disponível novamente.`);
  }

  iniciais(produto: Produto): string {
    return produto.marca.nome.slice(0, 2).toUpperCase();
  }

  urlImagem(produto: Produto, download = false): string | null {
    return this.produtoService.urlImagem(produto, download);
  }

  formatarPeso(gramas: number): string {
    if (gramas >= 1000) {
      const kg = gramas / 1000;
      return `${Number.isInteger(kg) ? kg : kg.toFixed(2).replace('.', ',')}kg`;
    }
    return `${gramas}g`;
  }
}
