import { Injectable, computed, signal } from '@angular/core';

export type NivelFonte = 'pequeno' | 'normal' | 'grande' | 'extra-grande';
export type ModoContraste = 'padrao' | 'escuro-suave' | 'alto-contraste';

interface PreferenciasAcessibilidade {
  fonte: NivelFonte;
  modo: ModoContraste;
}

const CHAVE_STORAGE = 'fitwork.acessibilidade.v1';

const MAPA_FONTE: Record<NivelFonte, string> = {
  pequeno: '87.5%',
  normal: '100%',
  grande: '112.5%',
  'extra-grande': '125%',
};

@Injectable({ providedIn: 'root' })
export class AcessibilidadeService {
  readonly nivelFonte = signal<NivelFonte>('normal');
  readonly modoContraste = signal<ModoContraste>('padrao');

  readonly possuiPersonalizacao = computed(
    () => this.nivelFonte() !== 'normal' || this.modoContraste() !== 'padrao',
  );

  constructor() {
    this.carregarPreferencias();
  }

  definirFonte(nivel: NivelFonte): void {
    this.nivelFonte.set(nivel);
    this.aplicarDom();
    this.salvar();
  }

  definirModo(modo: ModoContraste, event?: MouseEvent): void {
    const proximo = this.modoContraste() === modo && modo !== 'padrao' ? 'padrao' : modo;
    this.executarComTransicao(() => {
      this.modoContraste.set(proximo);
      this.aplicarDom();
      this.salvar();
    }, event);
  }

  restaurarPadrao(event?: MouseEvent): void {
    this.executarComTransicao(() => {
      this.nivelFonte.set('normal');
      this.modoContraste.set('padrao');
      this.aplicarDom();
      this.salvar();
    }, event);
  }

  private carregarPreferencias(): void {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
    try {
      const salvo = localStorage.getItem(CHAVE_STORAGE);
      if (salvo) {
        const parsed = JSON.parse(salvo) as Partial<PreferenciasAcessibilidade>;
        if (parsed.fonte && parsed.fonte in MAPA_FONTE) {
          this.nivelFonte.set(parsed.fonte);
        }
        if (
          parsed.modo === 'padrao' ||
          parsed.modo === 'escuro-suave' ||
          parsed.modo === 'alto-contraste'
        ) {
          this.modoContraste.set(parsed.modo);
        }
      } else if (localStorage.getItem('fitwork-tema-escuro') === 'true') {
        this.modoContraste.set('escuro-suave');
      }
    } catch {
      // ignora erro de parse
    }
    this.aplicarDom();
  }

  private aplicarDom(): void {
    if (typeof document === 'undefined') return;
    const html = document.documentElement;
    html.style.fontSize = MAPA_FONTE[this.nivelFonte()];

    const modo = this.modoContraste();
    html.classList.toggle('fitwork-dark', modo === 'escuro-suave');
    html.classList.toggle('fitwork-high-contrast', modo === 'alto-contraste');
    html.setAttribute('data-fitwork-font', this.nivelFonte());
  }

  private salvar(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const prefs: PreferenciasAcessibilidade = {
        fonte: this.nivelFonte(),
        modo: this.modoContraste(),
      };
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(prefs));
      localStorage.setItem('fitwork-tema-escuro', String(this.modoContraste() === 'escuro-suave'));
    } catch {
      // ignora erro de storage
    }
  }

  private executarComTransicao(acao: () => void, event?: MouseEvent): void {
    if (typeof document === 'undefined' || typeof window === 'undefined') {
      acao();
      return;
    }
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    if (
      !event ||
      !doc.startViewTransition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      acao();
      return;
    }

    const x = event.clientX || window.innerWidth / 2;
    const y = event.clientY || 32;
    const raioMax = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transicao = doc.startViewTransition(() => acao());
    transicao.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raioMax}px at ${x}px ${y}px)`],
          },
          {
            duration: 420,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {});
  }
}
