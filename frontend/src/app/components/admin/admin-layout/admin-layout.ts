import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { map } from 'rxjs';
import { ParceiroService } from '../../../services/parceiro.service';
import { SessaoService } from '../../../services/sessao.service';

interface ItemMenu {
  rota: string;
  rotulo: string;
  icone: string;
}

@Component({
  selector: 'app-admin-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
})
export class AdminLayout {
  private breakpoint = inject(BreakpointObserver);
  private router = inject(Router);
  parceiroService = inject(ParceiroService);
  sessao = inject(SessaoService);

  telaPequena = toSignal(this.breakpoint.observe('(max-width: 1023px)').pipe(map((r) => r.matches)), {
    initialValue: false,
  });

  menuMobileAberto = signal(false);
  personalizacaoAberta = signal(false);
  temaEscuro = signal(false);

  constructor() {
    const salvo = localStorage.getItem('fitwork-tema-escuro') === 'true';
    this.temaEscuro.set(salvo);
    document.documentElement.classList.toggle('fitwork-dark', salvo);
    this.parceiroService.atualizarContagemPendentes();
  }

  alternarTema(event: MouseEvent): void {
    const proximo = !this.temaEscuro();
    const aplicar = () => {
      this.temaEscuro.set(proximo);
      document.documentElement.classList.toggle('fitwork-dark', proximo);
      localStorage.setItem('fitwork-tema-escuro', String(proximo));
    };
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      aplicar();
      return;
    }
    const x = event.clientX || window.innerWidth / 2;
    const y = event.clientY || 32;
    const raioMax = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transicao = doc.startViewTransition(() => aplicar());
    transicao.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raioMax}px at ${x}px ${y}px)`] },
        { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    });
  }

  menuCadastrosAntes: ItemMenu[] = [
    { rota: '/admin/categorias', rotulo: 'Categorias', icone: 'category' },
    { rota: '/admin/clientes', rotulo: 'Clientes', icone: 'group' },
    { rota: '/admin/cupons', rotulo: 'Cupons', icone: 'sell' },
    { rota: '/admin/estoque', rotulo: 'Estoque & Lotes', icone: 'inventory' },
    { rota: '/admin/fornecedores', rotulo: 'Fornecedores', icone: 'local_shipping' },
    { rota: '/admin/marcas', rotulo: 'Marcas', icone: 'verified' },
    { rota: '/admin/parceiros', rotulo: 'Parceiros', icone: 'handshake' },
  ];

  menuPersonalizacao: ItemMenu[] = [
    { rota: '/admin/avisos', rotulo: 'Avisos do Topo', icone: 'campaign' },
    { rota: '/admin/banners', rotulo: 'Banners da Loja', icone: 'view_carousel' },
  ];

  menuCadastrosDepois: ItemMenu[] = [
    { rota: '/admin/produtos', rotulo: 'Produtos', icone: 'inventory_2' },
    { rota: '/admin/promocoes', rotulo: 'Promoções', icone: 'local_offer' },
    { rota: '/admin/sabores', rotulo: 'Sabores', icone: 'icecream' },
  ];

  alternarPersonalizacao(): void {
    this.personalizacaoAberta.update((v) => !v);
  }

  fecharMenuMobile(): void {
    this.menuMobileAberto.set(false);
  }

  iniciais(nome?: string): string {
    if (!nome) return 'AD';
    return nome
      .split(' ')
      .filter((p) => p)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  }

  sair(): void {
    this.sessao.sair().subscribe(() => {
      this.router.navigateByUrl('/usuario/login');
    });
  }
}
