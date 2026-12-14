import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, shareReplay, tap } from 'rxjs';
import { API_URL } from '../api.config';
import {
  AuthResponse,
  CadastroContaRequest,
  LoginRequest,
  PerfilUsuario,
  UsuarioAutenticado,
} from '../models/auth.model';
import { Cliente, Endereco, Telefone } from '../models/cliente.model';
import { CarrinhoService } from './carrinho.service';

export interface UsuarioSessao {
  id: number;
  nome: string;
  email: string;
  cpf: string;
  dataNascimento: string;
  telefones: Telefone[];
  endereco: Endereco | null;
}

export interface PedidoResumo {
  numero: string;
  data: string;
  total: number;
  itens: number;
  formaPagamento: string;
  situacao: string;
}

export interface EnderecoSalvo {
  id: string;
  apelido: string;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  pontoReferencia?: string | null;
  bairro: string;
  cidade: string;
  uf: string;
  codigoIbge?: string | null;
  principal: boolean;
}

/**
 * Indicador não sensível (apenas "1") para saber se vale tentar restaurar a sessão
 * via cookie HttpOnly quando o usuário recarrega a aba (F5). Nenhum token ou dado
 * pessoal é gravado em localStorage/sessionStorage.
 */
const CHAVE_DESLOGADO = 'fitwork.sessao.deslogado';

const ENDERECO_INSTITUCIONAL_PADRAO: Endereco = {
  cep: '77001002',
  logradouro: 'Quadra 104 Norte, Av. Juscelino Kubitschek',
  numero: '100',
  complemento: 'Sede Administrativa FitWork',
  bairro: 'Plano Diretor Norte',
  municipio: {
    id: 1,
    nome: 'Palmas',
    codigoIbge: '1721000',
    estado: {
      id: 27,
      nome: 'Tocantins',
      sigla: 'TO',
      regiao: { id: 1, nome: 'Norte' },
    },
  },
};

/**
 * Gerencia o estado de autenticação no Angular intermediado exclusivamente pelo back-end Quarkus.
 * - O Angular NUNCA conversa diretamente com o Keycloak;
 * - O access token (curta duração) permanece apenas em memória (signal privado);
 * - O refresh token fica somente em cookie HttpOnly + SameSite=Strict gerenciado pelo Quarkus.
 */
@Injectable({ providedIn: 'root' })
export class SessaoService {
  private readonly http = inject(HttpClient);
  private readonly carrinho = inject(CarrinhoService);
  private readonly url = `${API_URL}/auth`;

  private readonly tokenAcesso = signal<string | null>(null);
  private readonly contaAutenticada = signal<UsuarioAutenticado | null>(null);
  private renovacaoEmAndamento$: Observable<string> | null = null;

  /** Dados completos da conta autenticada (Keycloak + papéis + cliente vinculado). */
  readonly conta = this.contaAutenticada.asReadonly();

  /** Cadastro de cliente vinculado à conta (nulo para administradores sem registro na tabela cliente). */
  readonly cadastroCliente = computed<Cliente | null>(() => this.contaAutenticada()?.cliente ?? null);

  readonly estaAutenticado = computed(
    () => this.tokenAcesso() !== null && this.contaAutenticada() !== null,
  );

  readonly perfis = computed<PerfilUsuario[]>(() => this.contaAutenticada()?.perfis ?? []);
  readonly ehAdmin = computed(() => this.perfis().includes('ADMIN'));
  readonly ehCliente = computed(() => this.perfis().includes('CLIENTE'));

  /**
   * Visão consolidada do usuário logado usada pelos cabeçalhos, checkout e portal do cliente.
   */
  readonly usuario = computed<UsuarioSessao | null>(() => {
    const conta = this.contaAutenticada();
    if (!conta) return null;

    const c = conta.cliente;
    if (c) {
      return {
        id: c.id,
        nome: c.nome,
        email: c.email,
        cpf: c.cpf,
        dataNascimento: c.dataNascimento,
        telefones: c.telefones,
        endereco: c.endereco,
      };
    }

    return {
      id: 0,
      nome: conta.nome || conta.email,
      email: conta.email,
      cpf: 'Credencial Administrativa',
      dataNascimento: '1990-01-01',
      telefones: [],
      endereco: ENDERECO_INSTITUCIONAL_PADRAO,
    };
  });

  /** Alias para compatibilidade com os templates da vitrine e perfil. */
  readonly cliente = this.usuario;

  pedidos = signal<PedidoResumo[]>([]);
  enderecosUsuario = signal<EnderecoSalvo[]>([]);

  constructor() {}

  obterAccessToken(): string | null {
    return this.tokenAcesso();
  }

  possuiPerfil(perfil: PerfilUsuario): boolean {
    return this.perfis().includes(perfil);
  }

  entrar(credenciais: LoginRequest): Observable<UsuarioAutenticado> {
    return this.http
      .post<AuthResponse>(`${this.url}/login`, credenciais, { withCredentials: true })
      .pipe(
        tap((res) => this.aplicarSessao(res)),
        map((res) => res.usuario),
      );
  }

  cadastrar(dados: CadastroContaRequest): Observable<UsuarioAutenticado> {
    return this.http
      .post<AuthResponse>(`${this.url}/cadastro`, dados, { withCredentials: true })
      .pipe(
        tap((res) => this.aplicarSessao(res)),
        map((res) => res.usuario),
      );
  }

  carregarPerfil(): Observable<UsuarioAutenticado> {
    return this.http.get<UsuarioAutenticado>(`${this.url}/me`).pipe(
      tap((usuario) => this.contaAutenticada.set(usuario)),
    );
  }

  /**
   * Solicita ao Quarkus a renovação do access token usando o cookie HttpOnly (FITWORK_RT).
   * Requisições concorrentes compartilham a mesma chamada em voo.
   */
  renovarToken(): Observable<string> {
    if (this.renovacaoEmAndamento$) {
      return this.renovacaoEmAndamento$;
    }

    this.renovacaoEmAndamento$ = this.http
      .post<AuthResponse>(`${this.url}/refresh`, null, { withCredentials: true })
      .pipe(
        tap((res) => this.aplicarSessao(res)),
        map((res) => res.accessToken),
        catchError((erro) => {
          this.limparSessaoLocal();
          throw erro;
        }),
        finalize(() => {
          this.renovacaoEmAndamento$ = null;
        }),
        shareReplay(1),
      );

    return this.renovacaoEmAndamento$;
  }

  /**
   * Usado pelos Route Guards antes de decidir a navegação:
   * se o token em memória sumiu após um F5 mas há cookie HttpOnly ativo, restaura a sessão.
   */
  garantirSessaoRestaurada(): Observable<boolean> {
    if (this.estaAutenticado()) {
      return of(true);
    }
    if (this.estaExplicitamenteDeslogado()) {
      return of(false);
    }
    return this.renovarToken().pipe(
      map(() => true),
      catchError(() => {
        this.marcarDeslogado(true);
        return of(false);
      }),
    );
  }

  /**
   * Encerra a sessão no Keycloak (por meio do Quarkus), apaga o cookie HttpOnly
   * e limpa os dados locais em memória.
   */
  sair(): Observable<void> {
    return this.http.post<void>(`${this.url}/logout`, null, { withCredentials: true }).pipe(
      catchError(() => of(undefined)),
      finalize(() => {
        this.carrinho.limpar();
        this.definirUltimoUsuario(null);
        this.limparSessaoLocal();
      }),
    );
  }

  limparSessaoLocal(): void {
    this.tokenAcesso.set(null);
    this.contaAutenticada.set(null);
    this.pedidos.set([]);
    this.enderecosUsuario.set([]);
    this.definirUltimoUsuario(null);
    this.limparRascunhosCheckout();
    this.marcarDeslogado(true);
  }

  atualizarClienteVinculado(cliente: Cliente): void {
    const atual = this.contaAutenticada();
    if (!atual) return;
    this.contaAutenticada.set({
      ...atual,
      nome: cliente.nome,
      email: cliente.email,
      cliente,
    });
    this.sincronizarEnderecos(cliente.email, cliente.endereco);
  }

  adicionarEndereco(novo: Omit<EnderecoSalvo, 'id'>): EnderecoSalvo {
    const criado: EnderecoSalvo = {
      ...novo,
      id: `end-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    this.enderecosUsuario.update((lista) => {
      const base = novo.principal ? lista.map((e) => ({ ...e, principal: false })) : lista;
      const atualizada = [...base, criado];
      this.salvarEnderecosStorage(atualizada);
      return atualizada;
    });
    return criado;
  }

  definirEnderecoPrincipal(id: string): void {
    this.enderecosUsuario.update((lista) => {
      const atualizada = lista.map((e) => ({ ...e, principal: e.id === id }));
      this.salvarEnderecosStorage(atualizada);
      return atualizada;
    });
  }

  removerEndereco(id: string): void {
    this.enderecosUsuario.update((lista) => {
      const filtrada = lista.filter((e) => e.id !== id);
      if (filtrada.length > 0 && !filtrada.some((e) => e.principal)) {
        filtrada[0] = { ...filtrada[0], principal: true };
      }
      this.salvarEnderecosStorage(filtrada);
      return filtrada;
    });
  }

  registrarPedido(pedido: PedidoResumo): void {
    this.pedidos.update((lista) => [pedido, ...lista]);
  }

  definirPedidos(pedidos: PedidoResumo[]): void {
    this.pedidos.set(pedidos);
  }

  private aplicarSessao(resposta: AuthResponse): void {
    const estavaAutenticado = this.estaAutenticado();
    const usuarioAnterior = this.obterUltimoUsuario();
    const novoUsuario = resposta.usuario.keycloakId || resposta.usuario.email;
    if (estavaAutenticado && usuarioAnterior && novoUsuario && usuarioAnterior !== novoUsuario) {
      this.carrinho.limpar();
      this.limparRascunhosCheckout();
    }
    this.definirUltimoUsuario(novoUsuario);
    this.tokenAcesso.set(resposta.accessToken);
    this.contaAutenticada.set(resposta.usuario);
    this.marcarDeslogado(false);
    this.sincronizarEnderecos(resposta.usuario.email, resposta.usuario.cliente?.endereco ?? null);
  }

  private chaveEnderecos(email?: string): string {
    return `fitwork.enderecos.${(email ?? this.contaAutenticada()?.email ?? 'anon').toLowerCase()}`;
  }

  private sincronizarEnderecos(email: string, principalBackend?: Endereco | null): void {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(this.chaveEnderecos(email)) : null;
      if (raw) {
        const parsed = JSON.parse(raw) as EnderecoSalvo[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.enderecosUsuario.set(parsed);
          return;
        }
      }
    } catch {
      // ignora erro de parse
    }
    if (principalBackend) {
      const inicial: EnderecoSalvo = {
        id: 'principal-1',
        apelido: 'Endereço Principal',
        cep: principalBackend.cep,
        logradouro: principalBackend.logradouro,
        numero: principalBackend.numero,
        complemento: principalBackend.complemento ?? '',
        pontoReferencia: principalBackend.pontoReferencia ?? '',
        bairro: principalBackend.bairro,
        cidade: principalBackend.municipio?.nome ?? '',
        uf: principalBackend.municipio?.estado?.sigla ?? '',
        codigoIbge: principalBackend.municipio?.codigoIbge ?? null,
        principal: true,
      };
      this.enderecosUsuario.set([inicial]);
      this.salvarEnderecosStorage([inicial], email);
      return;
    }
    this.enderecosUsuario.set([]);
  }

  private limparRascunhosCheckout(): void {
    try {
      if (typeof sessionStorage === 'undefined') return;
      const remover: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const chave = sessionStorage.key(i);
        if (chave && chave.startsWith('fitwork.checkout.rascunho')) {
          remover.push(chave);
        }
      }
      for (const chave of remover) {
        sessionStorage.removeItem(chave);
      }
    } catch {
      // ignora erro de storage
    }
  }

  private salvarEnderecosStorage(lista: EnderecoSalvo[], email?: string): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.chaveEnderecos(email), JSON.stringify(lista));
      }
    } catch {
      // ignora erro de storage
    }
  }

  private obterUltimoUsuario(): string | null {
    try {
      return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('fitwork.ultimo_usuario') : null;
    } catch {
      return null;
    }
  }

  private definirUltimoUsuario(id: string | null): void {
    try {
      if (typeof sessionStorage === 'undefined') return;
      if (id) {
        sessionStorage.setItem('fitwork.ultimo_usuario', id);
      } else {
        sessionStorage.removeItem('fitwork.ultimo_usuario');
      }
    } catch {
      // ignora ambientes sem sessionStorage
    }
  }

  private estaExplicitamenteDeslogado(): boolean {
    try {
      return typeof localStorage !== 'undefined' && localStorage.getItem(CHAVE_DESLOGADO) === '1';
    } catch {
      return false;
    }
  }

  private marcarDeslogado(deslogado: boolean): void {
    try {
      if (typeof localStorage === 'undefined') return;
      if (deslogado) {
        localStorage.setItem(CHAVE_DESLOGADO, '1');
      } else {
        localStorage.removeItem(CHAVE_DESLOGADO);
      }
    } catch {
      // ignora ambientes sem localStorage
    }
  }
}
