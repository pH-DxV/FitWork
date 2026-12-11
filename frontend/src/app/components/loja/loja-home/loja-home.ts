import { CurrencyPipe } from '@angular/common';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BannerDestaque } from '../../../models/banner.model';
import { Marca } from '../../../models/marca.model';
import { Produto } from '../../../models/produto.model';
import { BannerService } from '../../../services/banner.service';
import { CarrinhoService } from '../../../services/carrinho.service';
import { MarcaService } from '../../../services/marca.service';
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
    preco: 49.9,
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
    preco: 89.9,
    destaque: 'Mais Popular',
    brindes: [
      '4 Barras de Proteína premium',
      '1 Pote de Gummies Funcionais',
      '2 Doces Proteicos (cookies ou brownies)',
      'Frete grátis nas entregas do clube',
    ],
  },
  {
    id: 'pro',
    nome: 'Pro',
    subtitulo: 'Variedade completa para o mês inteiro',
    preco: 124.9,
    brindes: [
      '5 Barras de Proteína premium',
      '2 Potes de Gummies Funcionais',
      '2 Doces Proteicos + 1 Mix de Panqueca Proteica',
      'Frete grátis + acesso antecipado a sabores',
    ],
  },
  {
    id: 'elite',
    nome: 'Elite',
    subtitulo: 'Experiência máxima em brindes e novidades',
    preco: 179.9,
    destaque: 'Máximo em Brindes',
    brindes: [
      '8 Barras de Proteína + 2 Bebidas Proteicas (RTD)',
      '2 Potes de Gummies + 3 Doces Proteicos',
      '1 Mix de Panqueca + 1 Pasta Proteica Gourmet',
      'Frete expresso grátis + brinde surpresa mensal',
    ],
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
  private bannerService = inject(BannerService);
  private produtoService = inject(ProdutoService);
  private marcaService = inject(MarcaService);
  private carrinho = inject(CarrinhoService);
  private notificacao = inject(NotificacaoService);

  @ViewChild('carrosselMarcas') carrosselMarcasRef?: ElementRef<HTMLDivElement>;

  banners = signal<BannerDestaque[]>(BANNERS_FALLBACK);
  bannerAtual = signal(0);

  objetivos = OBJETIVOS;
  objetivoSelecionadoId = signal<string>('ganho-massa');
  objetivoAtivo = computed(
    () => this.objetivos.find((o) => o.id === this.objetivoSelecionadoId()) ?? this.objetivos[0],
  );

  produtosDestaque = signal<Produto[]>([]);
  carregandoProdutos = signal(true);

  marcas = signal<Marca[]>([]);
  planos = PLANOS_ASSINATURA;

  private timerBanner: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.carregarBanners();
    this.carregarDestaques();
    this.carregarMarcas();
  }

  ngOnDestroy(): void {
    if (this.timerBanner) {
      clearInterval(this.timerBanner);
    }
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
    this.router.navigate(['/loja/catalogo'], { queryParams });
  }

  carregarDestaques(): void {
    this.carregandoProdutos.set(true);
    this.produtoService.listar({ ativo: true }, 0, 6).subscribe({
      next: (pagina) => {
        this.produtosDestaque.set(pagina.items);
        this.carregandoProdutos.set(false);
      },
      error: () => this.carregandoProdutos.set(false),
    });
  }

  carregarMarcas(): void {
    this.marcaService.listarTodos().subscribe({
      next: (lista) => this.marcas.set(lista.filter((m) => m.ativa)),
      error: () => {},
    });
  }

  rolarMarcas(direcao: -1 | 1): void {
    const el = this.carrosselMarcasRef?.nativeElement;
    if (!el) return;
    el.scrollBy({ left: direcao * 280, behavior: 'smooth' });
  }

  filtrarPorMarca(marca: Marca): void {
    this.router.navigate(['/loja/catalogo'], { queryParams: { marca: String(marca.id) } });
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
    this.notificacao.sucesso(
      `Plano ${plano.nome} (R$ ${plano.preco.toFixed(2).replace('.', ',')}/mês) selecionado! Em breve nossa equipe finalizará sua adesão ao Clube FitWork.`,
    );
  }

  urlImagem(produto: Produto): string | null {
    return this.produtoService.urlImagem(produto);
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
