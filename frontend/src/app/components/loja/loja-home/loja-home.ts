import { CurrencyPipe } from '@angular/common';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AvisoSeparador } from '../../../models/aviso.model';
import { BannerDestaque } from '../../../models/banner.model';
import { Marca } from '../../../models/marca.model';
import { Produto } from '../../../models/produto.model';
import { AvisoService } from '../../../services/aviso.service';
import { BannerService } from '../../../services/banner.service';
import { CarrinhoService } from '../../../services/carrinho.service';
import { MarcaService } from '../../../services/marca.service';
import {
  CategoriaParceiro,
  ParceiroPublico,
  ParceiroService,
} from '../../../services/parceiro.service';
import { ProdutoService } from '../../../services/produto.service';
import { NotificacaoService } from '../../../shared/notificacao.service';

export interface BarraObjetivo {
  nome: string;
  nivelPercentual: number;
  rotuloNivel: 'Pouco' | 'Médio' | 'Muito';
}

export interface ObjetivoConfig {
  id: string;
  titulo: string;
  icone: string;
  resumo: string;
  queryParams: Record<string, string>;
  fundoEstilo: string;
  barras: BarraObjetivo[];
}

export interface PlanoAssinatura {
  id: string;
  nome: string;
  subtitulo: string;
  preco: number;
  destaque?: string;
  brindes: string[];
}

const OBJETIVOS: ObjetivoConfig[] = [
  {
    id: 'ganho-massa',
    titulo: 'Ganho de Massa',
    icone: 'fitness_center',
    resumo: 'Priorize síntese proteica elevada e aporte calórico estratégico para hipertrofia.',
    queryParams: { objetivo: 'ganho-massa' },
    fundoEstilo:
      "linear-gradient(135deg, rgba(3,28,26,0.98), rgba(5,44,38,0.95)), url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cpath d='M20 52h12v16H20zm68 0h12v16H88zm-56 5h56v6H32zM12 46h8v28h-8zm88 0h8v28h-8z' fill='%235eead4' fill-opacity='0.22'/%3E%3C/svg%3E\")",
    barras: [
      { nome: 'Quantidade de Proteína', nivelPercentual: 95, rotuloNivel: 'Muito' },
      { nome: 'Hipercalórico', nivelPercentual: 65, rotuloNivel: 'Médio' },
      { nome: 'Termogênico & Energia', nivelPercentual: 20, rotuloNivel: 'Pouco' },
      { nome: 'Vitaminas & Recuperação', nivelPercentual: 60, rotuloNivel: 'Médio' },
    ],
  },
  {
    id: 'emagrecimento',
    titulo: 'Emagrecimento',
    icone: 'local_fire_department',
    resumo: 'Mantenha a saciedade com proteínas limpas e acelere o metabolismo com termogênicos.',
    queryParams: { objetivo: 'emagrecimento' },
    fundoEstilo:
      "linear-gradient(135deg, rgba(3,28,26,0.98), rgba(5,44,38,0.95)), url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cpath d='M64 16c4 18-12 28-12 42 0 10 8 18 16 18 10 0 18-8 18-20 12 10 16 24 12 38-4 14-18 22-36 22-22 0-38-16-38-36 0-24 20-42 40-64z' fill='%235eead4' fill-opacity='0.22'/%3E%3C/svg%3E\")",
    barras: [
      { nome: 'Quantidade de Proteína', nivelPercentual: 80, rotuloNivel: 'Muito' },
      { nome: 'Hipercalórico', nivelPercentual: 10, rotuloNivel: 'Pouco' },
      { nome: 'Termogênico & Energia', nivelPercentual: 92, rotuloNivel: 'Muito' },
      { nome: 'Vitaminas & Recuperação', nivelPercentual: 55, rotuloNivel: 'Médio' },
    ],
  },
  {
    id: 'energia',
    titulo: 'Energia e Performance',
    icone: 'bolt',
    resumo: 'Carboidratos de absorção inteligente e pré-treinos para manter o ritmo intenso.',
    queryParams: { objetivo: 'energia' },
    fundoEstilo:
      "linear-gradient(135deg, rgba(3,28,26,0.98), rgba(5,44,38,0.95)), url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cpath d='M68 12L28 66h28l-6 42 42-56H64z' fill='%235eead4' fill-opacity='0.22'/%3E%3C/svg%3E\")",
    barras: [
      { nome: 'Quantidade de Proteína', nivelPercentual: 55, rotuloNivel: 'Médio' },
      { nome: 'Hipercalórico', nivelPercentual: 45, rotuloNivel: 'Médio' },
      { nome: 'Termogênico & Energia', nivelPercentual: 95, rotuloNivel: 'Muito' },
      { nome: 'Vitaminas & Recuperação', nivelPercentual: 70, rotuloNivel: 'Médio' },
    ],
  },
  {
    id: 'recuperacao',
    titulo: 'Recuperação e Imunidade',
    icone: 'health_and_safety',
    resumo: 'Suporte articular, saúde intestinal e micronutrientes para longevidade ativa.',
    queryParams: { objetivo: 'recuperacao' },
    fundoEstilo:
      "linear-gradient(135deg, rgba(3,28,26,0.98), rgba(5,44,38,0.95)), url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cpath d='M60 14L24 30v28c0 24 15 44 36 50 21-6 36-26 36-50V30L60 14zm-6 26h12v14h14v12H66v14H54V66H40V54h14V40z' fill='%235eead4' fill-opacity='0.22'/%3E%3C/svg%3E\")",
    barras: [
      { nome: 'Quantidade de Proteína', nivelPercentual: 60, rotuloNivel: 'Médio' },
      { nome: 'Hipercalórico', nivelPercentual: 15, rotuloNivel: 'Pouco' },
      { nome: 'Termogênico & Energia', nivelPercentual: 20, rotuloNivel: 'Pouco' },
      { nome: 'Vitaminas & Recuperação', nivelPercentual: 95, rotuloNivel: 'Muito' },
    ],
  },
];

const PLANOS_ASSINATURA: PlanoAssinatura[] = [
  {
    id: 'start',
    nome: 'Start',
    subtitulo: 'Para experimentar novos snacks todo mês',
    preco: 59.9,
    brindes: [
      '2 Barras de Proteína sortidas',
      '1 Doce Proteico funcional',
      '10% OFF extra em suplementos avulsos',
    ],
  },
  {
    id: 'plus',
    nome: 'Plus',
    subtitulo: 'Melhor custo-benefício para sua rotina',
    preco: 99.9,
    destaque: 'Mais Popular',
    brindes: [
      '4 Barras de Proteína (2 sortidas + 2 premium)',
      '1 Doce Proteico funcional',
      '1 Pote de Gummies Funcionais',
      '10% OFF extra em suplementos avulsos',
      'Frete grátis nas entregas do clube',
    ],
  },
  {
    id: 'pro',
    nome: 'Pro',
    subtitulo: 'Variedade completa para o mês inteiro',
    preco: 119.9,
    brindes: [
      '4 Barras de Proteína (2 sortidas + 2 premium)',
      '1 Doce Proteico funcional',
      '1 Pote de Gummies Funcionais',
      '1 Mix de Panqueca Proteica',
      '1 Pasta Proteica Gourmet',
      '10% OFF extra em suplementos avulsos',
      'Frete grátis nas entregas do clube',
      'Acesso antecipado a novos sabores',
    ],
  },
  {
    id: 'elite',
    nome: 'Elite',
    subtitulo: 'Experiência máxima em brindes e novidades',
    preco: 169.9,
    destaque: 'Máximo em Brindes',
    brindes: [
      '4 Barras de Proteína (2 sortidas + 2 premium)',
      '3 Doces Proteicos funcionais',
      '1 Pote de Gummies Funcionais',
      '1 Mix de Panqueca Proteica',
      '1 Pasta Proteica Gourmet',
      '2 Bebidas Proteicas (RTD)',
      '10% OFF extra em suplementos avulsos',
      'Frete expresso grátis em todo o Brasil',
      'Acesso antecipado a novos sabores',
      'Brinde Exclusivo: Coqueteleira Inox Edição Limitada FitWork',
    ],
  },
];

const AVISOS_FALLBACK: AvisoSeparador[] = [
  {
    id: 1,
    texto: '15% OFF no seu primeiro pedido — aproveite ofertas selecionadas na vitrine',
    linkDestino: '/produtos?filtro=ofertas',
    ordem: 1,
    ativo: true,
  },
  {
    id: 2,
    texto: 'Clube FitWork: receba brindes proteicos todo mês a partir de R$ 59,90',
    linkDestino: '#planos-assinatura',
    ordem: 2,
    ativo: true,
  },
  {
    id: 3,
    texto: 'Frete grátis para todo o Brasil em compras acima de R$ 199,00',
    linkDestino: '/produtos',
    ordem: 3,
    ativo: true,
  },
];

const BANNERS_FALLBACK: BannerDestaque[] = [
  {
    id: 0,
    etiqueta: 'Mais Vendidos',
    titulo: 'Performance Máxima em Cada Dose',
    subtitulo: 'Os suplementos mais procurados pelos nossos atletas com entrega rápida para todo o Brasil.',
    ctaTexto: 'Ver Mais Vendidos',
    tipoDestino: 'MAIS_VENDIDOS',
    parametroDestino: '',
    imagemUrl: null,
    ordem: 1,
    ativo: true,
  },
];

@Component({
  selector: 'app-loja-home',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './loja-home.html',
  styleUrl: './loja-home.css',
})
export class LojaHome implements OnInit, OnDestroy {
  private router = inject(Router);
  private avisoService = inject(AvisoService);
  private bannerService = inject(BannerService);
  private produtoService = inject(ProdutoService);
  private marcaService = inject(MarcaService);
  private parceiroService = inject(ParceiroService);
  private carrinho = inject(CarrinhoService);
  private notificacao = inject(NotificacaoService);

  @ViewChild('carrosselMarcas') carrosselMarcasRef?: ElementRef<HTMLDivElement>;

  avisos = signal<AvisoSeparador[]>(AVISOS_FALLBACK);
  avisoAtual = signal(0);

  banners = signal<BannerDestaque[]>(BANNERS_FALLBACK);
  bannerAtual = signal(0);

  objetivos = OBJETIVOS;
  objetivoSelecionadoId = signal<string>('ganho-massa');
  objetivoAtivo = computed(
    () => this.objetivos.find((o) => o.id === this.objetivoSelecionadoId()) ?? this.objetivos[0],
  );

  produtosDestaque = signal<Produto[]>([]);
  carregandoProdutos = signal(true);

  readonly itensPorPaginaVitrine = 6;
  paginaVitrine = signal(0);
  totalPaginasVitrine = computed(() => {
    const total = this.produtosDestaque().length;
    if (total === 0) return 1;
    return Math.min(4, Math.ceil(total / this.itensPorPaginaVitrine));
  });
  paginasVitrineIndices = computed(() => Array.from({ length: this.totalPaginasVitrine() }, (_, i) => i));
  produtosVitrinePaginados = computed(() => {
    const inicio = this.paginaVitrine() * this.itensPorPaginaVitrine;
    return this.produtosDestaque().slice(inicio, inicio + this.itensPorPaginaVitrine);
  });

  marcas = signal<Marca[]>([]);
  planos = PLANOS_ASSINATURA;

  parceiros = signal<ParceiroPublico[]>([]);
  abaParceiros = signal<'TODOS' | CategoriaParceiro>('TODOS');
  mostrarTodosParceiros = signal(false);

  parceirosFiltrados = computed(() => {
    const aba = this.abaParceiros();
    const lista = this.parceiros();
    if (aba === 'TODOS') return lista;
    return lista.filter((p) => p.categoria === aba);
  });

  parceirosVisiveis = computed(() => {
    const lista = this.parceirosFiltrados();
    return this.mostrarTodosParceiros() ? lista : lista.slice(0, 4);
  });

  private timerAviso: ReturnType<typeof setInterval> | null = null;
  private timerBanner: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.carregarAvisos();
    this.carregarBanners();
    this.carregarDestaques();
    this.carregarMarcas();
    this.carregarParceiros();
  }

  ngOnDestroy(): void {
    if (this.timerAviso) {
      clearInterval(this.timerAviso);
    }
    if (this.timerBanner) {
      clearInterval(this.timerBanner);
    }
  }

  carregarAvisos(): void {
    this.avisoService.listarAtivos().subscribe({
      next: (lista) => {
        if (lista.length > 0) {
          this.avisos.set(lista);
          this.avisoAtual.set(0);
        }
        this.iniciarRotacaoAviso();
      },
      error: () => {
        this.iniciarRotacaoAviso();
      },
    });
  }

  private iniciarRotacaoAviso(): void {
    if (this.timerAviso) clearInterval(this.timerAviso);
    if (this.avisos().length <= 1) return;
    this.timerAviso = setInterval(() => {
      this.proximoAviso();
    }, 4500);
  }

  proximoAviso(): void {
    const total = this.avisos().length;
    if (total > 1) this.avisoAtual.update((i) => (i + 1) % total);
  }

  anteriorAviso(): void {
    const total = this.avisos().length;
    if (total > 1) this.avisoAtual.update((i) => (i - 1 + total) % total);
  }

  abrirAviso(aviso: AvisoSeparador): void {
    const destino = aviso.linkDestino?.trim();
    if (!destino) return;
    if (destino.startsWith('#')) {
      const el = document.querySelector(destino);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (destino.startsWith('/')) {
      this.router.navigateByUrl(destino);
      return;
    }
    window.open(destino, '_blank', 'noopener');
  }

  carregarBanners(): void {
    this.bannerService.listarAtivos().subscribe({
      next: (lista) => {
        if (lista.length > 0) {
          this.banners.set(lista);
          this.bannerAtual.set(0);
          this.iniciarRotacaoBanner();
        }
      },
      error: () => {
        // Mantém banner fallback elegante caso o backend esteja indisponível
      },
    });
  }

  private iniciarRotacaoBanner(): void {
    if (this.timerBanner) clearInterval(this.timerBanner);
    if (this.banners().length <= 1) return;
    this.timerBanner = setInterval(() => {
      this.proximoBanner();
    }, 6000);
  }

  proximoBanner(): void {
    const total = this.banners().length;
    if (total > 1) this.bannerAtual.update((i) => (i + 1) % total);
  }

  anteriorBanner(): void {
    const total = this.banners().length;
    if (total > 1) this.bannerAtual.update((i) => (i - 1 + total) % total);
  }

  abrirBanner(banner: BannerDestaque): void {
    const queryParams: Record<string, string> = {};
    switch (banner.tipoDestino) {
      case 'PROMOCAO':
        queryParams['filtro'] = 'ofertas';
        break;
      case 'KIT':
        queryParams['categoria'] = 'Kits Promocionais';
        break;
      case 'CATEGORIA':
        if (banner.parametroDestino) queryParams['categoria'] = banner.parametroDestino;
        break;
      case 'OBJETIVO':
        if (banner.parametroDestino) queryParams['objetivo'] = banner.parametroDestino;
        break;
      default:
        queryParams['ordenacao'] = 'destaques';
        break;
    }
    this.router.navigate(['/produtos'], { queryParams });
  }

  carregarDestaques(): void {
    this.carregandoProdutos.set(true);
    this.produtoService.listar({ ativo: true, vitrine: true }, 0, 32).subscribe({
      next: (pagina) => {
        this.produtosDestaque.set(pagina.items.filter((p) => p.estoque > 0).slice(0, 32));
        this.paginaVitrine.set(0);
        this.carregandoProdutos.set(false);
      },
      error: () => this.carregandoProdutos.set(false),
    });
  }

  anteriorPaginaVitrine(): void {
    const total = this.totalPaginasVitrine();
    if (total > 1) this.paginaVitrine.update((p) => (p - 1 + total) % total);
  }

  proximaPaginaVitrine(): void {
    const total = this.totalPaginasVitrine();
    if (total > 1) this.paginaVitrine.update((p) => (p + 1) % total);
  }

  carregarMarcas(): void {
    this.marcaService.listarTodos().subscribe({
      next: (lista) => this.marcas.set(lista.filter((m) => m.ativa)),
      error: () => {},
    });
  }

  carregarParceiros(): void {
    this.parceiroService.listarPublicos().subscribe({
      next: (lista) => this.parceiros.set(lista),
      error: () => {},
    });
  }

  selecionarAbaParceiros(aba: 'TODOS' | CategoriaParceiro): void {
    this.abaParceiros.set(aba);
    this.mostrarTodosParceiros.set(false);
  }

  rolarMarcas(direcao: -1 | 1): void {
    const el = this.carrosselMarcasRef?.nativeElement;
    if (!el) return;
    el.scrollBy({ left: direcao * 280, behavior: 'smooth' });
  }

  ajustarVelocidadeMarcas(el: HTMLElement, taxa: number): void {
    for (const anim of el.getAnimations()) {
      anim.playbackRate = taxa;
    }
  }

  filtrarPorMarca(marca: Marca): void {
    this.router.navigate(['/marcas', marca.id]);
  }

  adicionarAoCarrinho(produto: Produto): void {
    if (produto.estoque <= 0) {
      this.notificacao.erro('Produto temporariamente esgotado.');
      return;
    }
    const saborPadrao = produto.sabores[0]?.nome ?? 'Padrão';
    this.carrinho.adicionar(produto, saborPadrao, 1);
    this.notificacao.sucesso(`"${produto.nome}" adicionado ao carrinho.`);
  }

  assinarPlano(plano: PlanoAssinatura): void {
    this.router.navigate(['/loja/clube'], {
      queryParams: { plano: plano.id.toUpperCase() },
    });
  }

  urlImagem(produto: Produto): string | null {
    return this.produtoService.urlImagem(produto);
  }

  urlBanner(banner: BannerDestaque): string {
    let fallback = '/assets/banners/banner-mais-vendidos.jpg';
    switch (banner.tipoDestino) {
      case 'PROMOCAO':
      case 'KIT':
        fallback = '/assets/banners/banner-promocoes.jpg';
        break;
      case 'OBJETIVO':
        fallback = '/assets/banners/banner-vegano.jpg';
        break;
    }
    return this.bannerService.resolverUrlImagem(banner, fallback);
  }

  urlMarca(marca: Marca): string {
    const slug = marca.nome
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    return `/assets/marcas/${slug}.svg`;
  }

  iniciais(texto: string): string {
    return texto
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0] ?? '')
      .join('')
      .toUpperCase();
  }
}
