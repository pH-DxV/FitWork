import { CurrencyPipe } from '@angular/common';
import { Component, HostListener, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from '@angular/router';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import {
  AcessibilidadeService,
  ModoContraste,
  NivelFonte,
} from '../../../services/acessibilidade.service';
import { CarrinhoService } from '../../../services/carrinho.service';
import { FavoritoService } from '../../../services/favorito.service';
import { SessaoService } from '../../../services/sessao.service';

export interface SubtemaCategoria {
  rotulo: string;
  queryParams: Record<string, string>;
}

export interface TemaCategoriaMenu {
  id: string;
  titulo: string;
  queryParams: Record<string, string>;
  subtemas: SubtemaCategoria[];
}

const TEMAS_MENU: TemaCategoriaMenu[] = [
  {
    id: 'em-alta',
    titulo: 'Em Alta',
    queryParams: { filtro: 'ofertas' },
    subtemas: [
      { rotulo: 'Mais Vendidos', queryParams: { ordenacao: 'destaques' } },
      { rotulo: 'Em Oferta', queryParams: { filtro: 'ofertas' } },
      { rotulo: 'Kits Promocionais', queryParams: { categoria: 'Kits Promocionais' } },
      { rotulo: 'Promoção de Natal', queryParams: { busca: 'Natal' } },
    ],
  },
  {
    id: 'proteinas',
    titulo: 'Proteínas',
    queryParams: { categoria: 'Whey Protein' },
    subtemas: [
      { rotulo: 'Whey Protein', queryParams: { categoria: 'Whey Protein' } },
      { rotulo: 'Proteína Vegetal', queryParams: { categoria: 'Proteína Vegetal' } },
      { rotulo: 'Caseína', queryParams: { categoria: 'Caseína' } },
      { rotulo: 'Albumina', queryParams: { categoria: 'Albumina' } },
      { rotulo: 'Hipercalórico', queryParams: { categoria: 'Hipercalórico' } },
      { rotulo: 'Bebidas Proteicas (RTD)', queryParams: { categoria: 'Bebidas Proteicas (RTD)' } },
    ],
  },
  {
    id: 'suplementos',
    titulo: 'Suplementos',
    queryParams: { categoria: 'Creatina' },
    subtemas: [
      { rotulo: 'Creatina', queryParams: { categoria: 'Creatina' } },
      { rotulo: 'Pré-Treino', queryParams: { categoria: 'Pré-Treino' } },
      { rotulo: 'Aminoácidos', queryParams: { categoria: 'Aminoácidos' } },
      { rotulo: 'Termogênicos', queryParams: { categoria: 'Termogênicos' } },
      { rotulo: 'Carboidratos', queryParams: { categoria: 'Carboidratos' } },
      { rotulo: 'Eletrólitos e Isotônicos', queryParams: { categoria: 'Eletrólitos e Isotônicos' } },
    ],
  },
  {
    id: 'vitaminas',
    titulo: 'Vitaminas',
    queryParams: { categoria: 'Multivitamínicos e Minerais' },
    subtemas: [
      { rotulo: 'Multivitamínicos e Minerais', queryParams: { categoria: 'Multivitamínicos e Minerais' } },
      { rotulo: 'Ômega-3 e Ácidos Graxos', queryParams: { categoria: 'Ômega-3 e Ácidos Graxos' } },
      { rotulo: 'Colágeno', queryParams: { categoria: 'Colágeno' } },
      { rotulo: 'Probióticos e Saúde Intestinal', queryParams: { categoria: 'Probióticos e Saúde Intestinal' } },
    ],
  },
  {
    id: 'snacks',
    titulo: 'Barras, Snacks & Alimentos',
    queryParams: { categoria: 'Barra de Proteína' },
    subtemas: [
      { rotulo: 'Barra de Proteína', queryParams: { categoria: 'Barra de Proteína' } },
      { rotulo: 'Gummies e Doces Proteicos', queryParams: { categoria: 'Gummies e Doces Proteicos' } },
      { rotulo: 'Bebidas Proteicas (RTD)', queryParams: { categoria: 'Bebidas Proteicas (RTD)' } },
    ],
  },
  {
    id: 'colabs',
    titulo: 'Colabs',
    queryParams: { filtro: 'kits' },
    subtemas: [
      { rotulo: 'Kits Exclusivos', queryParams: { categoria: 'Kits Promocionais' } },
      { rotulo: 'Edições Especiais', queryParams: { filtro: 'ofertas' } },
      { rotulo: 'Linha Vegetal & Clean', queryParams: { dieta: 'vegano' } },
    ],
  },
];

@Component({
  selector: 'app-loja-layout',
  imports: [
    CurrencyPipe,
    RouterOutlet,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    MatMenuModule,
  ],
  templateUrl: './loja-layout.html',
  styleUrl: './loja-layout.css',
})
export class LojaLayout {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  carrinho = inject(CarrinhoService);
  sessao = inject(SessaoService);
  acessibilidade = inject(AcessibilidadeService);
  favoritos = inject(FavoritoService);

  termoBusca = signal('');
  menuAberto = signal<string | null>(null);
  painelAcessibilidadeAberto = signal(false);
  temasMenu = TEMAS_MENU;
  ano = new Date().getFullYear();

  readonly opcoesFonte: { id: NivelFonte; rotulo: string; escala: string }[] = [
    { id: 'pequeno', rotulo: 'Pequeno', escala: '87.5%' },
    { id: 'normal', rotulo: 'Normal', escala: '100%' },
    { id: 'grande', rotulo: 'Grande', escala: '112.5%' },
    { id: 'extra-grande', rotulo: 'Extra Grande', escala: '125%' },
  ];

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.termoBusca.set(params.get('busca') ?? '');
    });
  }

  @HostListener('document:keydown.escape')
  fecharPainelEscape(): void {
    this.painelAcessibilidadeAberto.set(false);
  }

  alternarPainelAcessibilidade(): void {
    this.painelAcessibilidadeAberto.update((v) => !v);
  }

  selecionarFonte(nivel: NivelFonte): void {
    this.acessibilidade.definirFonte(nivel);
  }

  selecionarContraste(modo: ModoContraste, event: MouseEvent): void {
    this.acessibilidade.definirModo(modo, event);
  }

  restaurarAcessibilidade(event: MouseEvent): void {
    this.acessibilidade.restaurarPadrao(event);
  }

  pesquisar(termo: string): void {
    this.menuAberto.set(null);
    this.router.navigate(['/produtos'], { queryParams: { busca: termo.trim() || null } });
  }

  limparBusca(input: HTMLInputElement): void {
    input.value = '';
    this.termoBusca.set('');
    this.pesquisar('');
  }

  navegarCategoria(queryParams: Record<string, string>): void {
    this.menuAberto.set(null);
    this.router.navigate(['/produtos'], { queryParams });
  }

  sair(): void {
    this.sessao.sair().subscribe(() => {
      this.router.navigateByUrl('/');
    });
  }
}
