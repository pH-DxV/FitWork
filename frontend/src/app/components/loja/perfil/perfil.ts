import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, effect, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Cliente, Telefone } from '../../../models/cliente.model';
import { CepService } from '../../../services/cep.service';
import { ClienteService } from '../../../services/cliente.service';
import { AssinaturaClube, ClubeService } from '../../../services/clube.service';
import { ParceiroAdmin, ParceiroService } from '../../../services/parceiro.service';
import { EnderecoSalvo, SessaoService } from '../../../services/sessao.service';
import { aplicarErrosDaApi, mensagemErro } from '../../../shared/erros-formulario';
import { formatarCep, formatarCpf, formatarNumeroTelefone, somenteNumeros } from '../../../shared/formatos';
import { NotificacaoService } from '../../../shared/notificacao.service';
import { Validadores } from '../../../shared/validadores';

/** Tela dedicada para o usuário visualizar o resumo e editar seu próprio perfil. */
@Component({
  selector: 'app-perfil',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class Perfil implements OnInit {
  private fb = inject(FormBuilder);
  private clienteService = inject(ClienteService);
  private cepService = inject(CepService);
  private clubeService = inject(ClubeService);
  private parceiroService = inject(ParceiroService);
  private notificacao = inject(NotificacaoService);
  sessao = inject(SessaoService);

  assinaturaClube = signal<AssinaturaClube | null>(null);
  parceria = signal<ParceiroAdmin | null>(null);
  abaAtiva = signal<'resumo' | 'cupom'>('resumo');

  copiarCupomParceiro(codigo: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(codigo);
    }
    this.notificacao.sucesso(`Cupom ${codigo} copiado!`);
  }

  salvando = signal(false);
  carregandoPerfil = signal(false);
  buscandoCep = signal(false);
  avisoCep = signal('');
  erroGeral = signal('');
  codigoIbge = signal<string | null>(null);
  modoEdicao = signal(false);
  mostrarFormNovoEndereco = signal(false);

  formNovoEndereco = this.fb.nonNullable.group({
    apelido: ['', [Validators.required, Validators.maxLength(40)]],
    cep: ['', [Validators.required, Validadores.cep]],
    logradouro: ['', [Validators.required, Validators.maxLength(120)]],
    numero: ['', [Validators.required, Validators.maxLength(10)]],
    complemento: ['', Validators.maxLength(60)],
    pontoReferencia: ['', Validators.maxLength(120)],
    bairro: ['', [Validators.required, Validators.maxLength(80)]],
    cidade: ['', [Validators.required, Validators.maxLength(80)]],
    uf: ['', [Validators.required, Validators.pattern(/^[A-Za-z]{2}$/)]],
    codigoIbge: [''],
  });

  form = this.fb.group({
    nome: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(120),
      Validadores.naoSomenteEspacos,
    ]),
    email: this.fb.nonNullable.control('', [Validators.required, Validators.email, Validators.maxLength(120)]),
    telefones: this.fb.array<FormGroup>([this.criarTelefone()]),
    endereco: this.fb.nonNullable.group({
      cep: ['', [Validators.required, Validadores.cep]],
      logradouro: ['', [Validators.required, Validators.maxLength(120)]],
      numero: ['', [Validators.required, Validators.maxLength(10)]],
      complemento: ['', Validators.maxLength(60)],
      pontoReferencia: ['', Validators.maxLength(120)],
      bairro: ['', [Validators.required, Validators.maxLength(80)]],
      cidade: ['', [Validators.required, Validators.maxLength(80)]],
      uf: ['', [Validators.required, Validators.pattern(/^[A-Za-z]{2}$/)]],
    }),
    aceitaNovidades: this.fb.nonNullable.control(true),
  });

  get telefones(): FormArray<FormGroup> {
    return this.form.controls.telefones;
  }

  get endereco() {
    return this.form.controls.endereco;
  }

  mensagemErro = (caminho: string) => mensagemErro(this.form.get(caminho));

  constructor() {
    effect(() => {
      const cliente = this.sessao.cadastroCliente();
      if (cliente && !this.modoEdicao()) {
        this.preencherFormulario(cliente);
      }
    });
  }

  ngOnInit(): void {
    this.carregarExtrasPerfil();
    const cliente = this.sessao.cadastroCliente();
    if (cliente) {
      this.preencherFormulario(cliente);
      return;
    }
    if (this.sessao.estaAutenticado() && !this.sessao.ehAdmin()) {
      this.carregandoPerfil.set(true);
      this.sessao.carregarPerfil().subscribe({
        next: (usuario) => {
          this.carregandoPerfil.set(false);
          if (usuario.cliente) {
            this.preencherFormulario(usuario.cliente);
          }
        },
        error: () => {
          this.carregandoPerfil.set(false);
        },
      });
    }
  }

  private carregarExtrasPerfil(): void {
    if (!this.sessao.estaAutenticado()) return;
    this.clubeService.minhaAssinatura().subscribe({
      next: (sub) => this.assinaturaClube.set(sub),
      error: () => {},
    });
    this.parceiroService.minhaParceria().subscribe({
      next: (p) => this.parceria.set(p),
      error: () => {},
    });
  }

  private preencherFormulario(cliente: Cliente): void {
    this.codigoIbge.set(cliente.endereco?.municipio?.codigoIbge ?? null);
    this.form.patchValue({
      nome: cliente.nome,
      email: cliente.email,
      aceitaNovidades: cliente.aceitaNovidades,
      endereco: {
        cep: cliente.endereco ? formatarCep(cliente.endereco.cep) : '',
        logradouro: cliente.endereco?.logradouro ?? '',
        numero: cliente.endereco?.numero ?? '',
        complemento: cliente.endereco?.complemento ?? '',
        pontoReferencia: cliente.endereco?.pontoReferencia ?? '',
        bairro: cliente.endereco?.bairro ?? '',
        cidade: cliente.endereco?.municipio?.nome ?? '',
        uf: cliente.endereco?.municipio?.estado?.sigla ?? '',
      },
    });
    this.telefones.clear();
    for (const tel of cliente.telefones) {
      this.telefones.push(this.criarTelefone(tel));
    }
    if (this.telefones.length === 0) {
      this.telefones.push(this.criarTelefone());
    }
  }

  criarTelefone(tel?: Telefone): FormGroup {
    return this.fb.nonNullable.group({
      codigoArea: [tel?.codigoArea ?? '', [Validators.required, Validators.pattern(/^\d{2}$/)]],
      numero: [
        tel ? formatarNumeroTelefone(tel.numero) : '',
        [Validators.required, Validators.pattern(/^\d{4,5}-?\d{4}$/)],
      ],
      whatsapp: [tel?.whatsapp ?? true],
    });
  }

  adicionarTelefone(): void {
    this.telefones.push(this.criarTelefone());
  }

  removerTelefone(indice: number): void {
    if (this.telefones.length > 1) {
      this.telefones.removeAt(indice);
    }
  }

  formatarNumero(indice: number): void {
    const controle = this.telefones.at(indice).get('numero');
    const valor = somenteNumeros(controle?.value);
    if (controle && (valor.length === 8 || valor.length === 9)) {
      controle.setValue(formatarNumeroTelefone(valor));
    }
  }

  cpfFormatado(cpf: string): string {
    return formatarCpf(cpf);
  }

  mascararEmail(email: string): string {
    const [usuario, dominio] = email.split('@');
    if (!usuario || !dominio) return '***';
    return `${usuario.slice(0, 2)}***@${dominio}`;
  }

  enderecoPrincipalResumo(cliente: Cliente): string {
    const principal = this.sessao.enderecosUsuario().find((e) => e.principal);
    if (principal) {
      return `${principal.cidade} / ${principal.uf}`;
    }
    if (cliente.endereco?.municipio) {
      return `${cliente.endereco.municipio.nome} / ${cliente.endereco.municipio.estado?.sigla ?? ''}`;
    }
    return 'Não informado';
  }

  pontoReferenciaResumo(cliente: Cliente): string | null {
    const principal = this.sessao.enderecosUsuario().find((e) => e.principal);
    if (principal?.pontoReferencia) return principal.pontoReferencia;
    return cliente.endereco?.pontoReferencia ?? null;
  }

  estiloSeloClube(plano?: string | null): string {
    switch ((plano ?? '').toUpperCase()) {
      case 'ELITE':
        return 'bg-gradient-to-br from-[#090d16] via-[#052c26] to-[#065f46] text-[#fde68a] border-[#fbbf24]';
      case 'PRO':
        return 'bg-gradient-to-br from-[#032212] via-[#064e3b] to-[#0f766e] text-[#6ee7b7] border-[#34d399]';
      case 'PLUS':
        return 'bg-gradient-to-br from-[#063730] to-[#0d5c4b] text-[#ccfbf1] border-[#5eead4]';
      default:
        return 'bg-gradient-to-br from-[#0b3d24] to-[#14532d] text-[#dcfce7] border-[#86efac]';
    }
  }

  iconeSeloClube(plano?: string | null): string {
    switch ((plano ?? '').toUpperCase()) {
      case 'ELITE':
        return 'diamond';
      case 'PRO':
        return 'military_tech';
      case 'PLUS':
        return 'stars';
      default:
        return 'verified';
    }
  }

  entrarModoEdicao(): void {
    const cliente = this.sessao.cadastroCliente();
    if (cliente) {
      this.preencherFormulario(cliente);
    }
    this.modoEdicao.set(true);
  }

  cancelarEdicao(): void {
    this.modoEdicao.set(false);
    this.mostrarFormNovoEndereco.set(false);
  }

  selecionarEnderecoPrincipal(end: EnderecoSalvo): void {
    this.sessao.definirEnderecoPrincipal(end.id);
    this.codigoIbge.set(end.codigoIbge ?? null);
    this.endereco.patchValue({
      cep: formatarCep(end.cep),
      logradouro: end.logradouro,
      numero: end.numero,
      complemento: end.complemento ?? '',
      pontoReferencia: end.pontoReferencia ?? '',
      bairro: end.bairro,
      cidade: end.cidade,
      uf: end.uf,
    });
    this.notificacao.sucesso(`"${end.apelido}" definido como endereço principal.`);
  }

  buscarCepNovoEndereco(): void {
    const ctrl = this.formNovoEndereco.controls.cep;
    if (ctrl.invalid) {
      ctrl.markAsTouched();
      return;
    }
    this.cepService.consultar(somenteNumeros(ctrl.value)).subscribe({
      next: (res) => {
        ctrl.setValue(formatarCep(ctrl.value));
        if (!res) return;
        this.formNovoEndereco.patchValue({
          logradouro: res.logradouro || this.formNovoEndereco.controls.logradouro.value,
          bairro: res.bairro || this.formNovoEndereco.controls.bairro.value,
          cidade: res.localidade,
          uf: res.uf,
          codigoIbge: res.ibge || '',
          complemento: this.formNovoEndereco.controls.complemento.value || res.complemento,
        });
      },
    });
  }

  salvarNovoEndereco(): void {
    if (this.formNovoEndereco.invalid) {
      this.formNovoEndereco.markAllAsTouched();
      return;
    }
    const v = this.formNovoEndereco.getRawValue();
    this.sessao.adicionarEndereco({
      apelido: v.apelido.trim(),
      cep: somenteNumeros(v.cep),
      logradouro: v.logradouro.trim(),
      numero: v.numero.trim(),
      complemento: v.complemento.trim(),
      pontoReferencia: v.pontoReferencia.trim() || null,
      bairro: v.bairro.trim(),
      cidade: v.cidade.trim(),
      uf: v.uf.trim().toUpperCase(),
      codigoIbge: v.codigoIbge || null,
      principal: false,
    });
    this.formNovoEndereco.reset({
      apelido: '',
      cep: '',
      logradouro: '',
      numero: '',
      complemento: '',
      pontoReferencia: '',
      bairro: '',
      cidade: '',
      uf: '',
      codigoIbge: '',
    });
    this.mostrarFormNovoEndereco.set(false);
    this.notificacao.sucesso('Novo endereço adicionado ao seu perfil.');
  }

  buscarCep(): void {
    const ctrl = this.endereco.controls.cep;
    if (ctrl.invalid) {
      ctrl.markAsTouched();
      return;
    }
    this.buscandoCep.set(true);
    this.avisoCep.set('');
    this.cepService.consultar(somenteNumeros(ctrl.value)).subscribe({
      next: (res) => {
        this.buscandoCep.set(false);
        ctrl.setValue(formatarCep(ctrl.value));
        if (!res) {
          this.avisoCep.set('CEP não encontrado.');
          return;
        }
        this.codigoIbge.set(res.ibge || null);
        this.endereco.patchValue({
          logradouro: res.logradouro || this.endereco.controls.logradouro.value,
          bairro: res.bairro || this.endereco.controls.bairro.value,
          cidade: res.localidade,
          uf: res.uf,
          complemento: this.endereco.controls.complemento.value || res.complemento,
        });
      },
      error: () => {
        this.buscandoCep.set(false);
        this.avisoCep.set('Não foi possível consultar o CEP.');
      },
    });
  }

  salvar(): void {
    const cliente = this.sessao.cadastroCliente();
    if (!cliente) return;

    if (this.form.invalid || this.salvando()) {
      this.form.markAllAsTouched();
      return;
    }

    this.salvando.set(true);
    this.erroGeral.set('');
    const valores = this.form.getRawValue();
    const end = valores.endereco;

    this.clienteService
      .alterar(cliente.id, {
        nome: valores.nome.trim(),
        email: valores.email.trim(),
        cpf: cliente.cpf,
        dataNascimento: cliente.dataNascimento,
        genero: cliente.genero ?? '',
        telefones: (valores.telefones as Telefone[]).map((t) => ({
          codigoArea: somenteNumeros(t.codigoArea),
          numero: somenteNumeros(t.numero),
          whatsapp: t.whatsapp,
        })),
        endereco: {
          cep: somenteNumeros(end.cep),
          logradouro: end.logradouro.trim(),
          numero: end.numero.trim(),
          complemento: end.complemento.trim(),
          pontoReferencia: end.pontoReferencia.trim() || null,
          bairro: end.bairro.trim(),
          cidade: end.cidade.trim(),
          uf: end.uf.trim().toUpperCase(),
          codigoIbge: this.codigoIbge(),
        },
        aceitaNovidades: valores.aceitaNovidades,
        ativo: true,
      })
      .subscribe({
        next: (atualizado) => {
          this.salvando.set(false);
          this.sessao.atualizarClienteVinculado(atualizado);
          this.modoEdicao.set(false);
          this.notificacao.sucesso('Seus dados foram atualizados com sucesso!');
        },
        error: (erro: HttpErrorResponse) => {
          this.salvando.set(false);
          this.erroGeral.set(aplicarErrosDaApi(this.form, erro));
        },
      });
  }
}
