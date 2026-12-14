import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ActivatedRoute, Router } from '@angular/router';
import { CadastroContaRequest } from '../../../models/auth.model';
import { Telefone } from '../../../models/cliente.model';
import { CarrinhoService } from '../../../services/carrinho.service';
import { CepService } from '../../../services/cep.service';
import { SessaoService } from '../../../services/sessao.service';
import { aplicarErrosDaApi, mensagemDaApi, mensagemErro } from '../../../shared/erros-formulario';
import {
  formatarCep,
  formatarCpf,
  formatarNumeroTelefone,
  somenteNumeros,
} from '../../../shared/formatos';
import { NotificacaoService } from '../../../shared/notificacao.service';
import { Validadores } from '../../../shared/validadores';

const IDADE_MINIMA = 16;

function validarDdd(control: AbstractControl): ValidationErrors | null {
  const valor = control.value as string | null;
  if (!valor) return null;
  return somenteNumeros(valor).length === 2 ? null : { pattern: true };
}

function validarNumeroTelefone(control: AbstractControl): ValidationErrors | null {
  const valor = control.value as string | null;
  if (!valor) return null;
  const digitos = somenteNumeros(valor).length;
  return digitos === 8 || digitos === 9 ? null : { telefone: true };
}

/**
 * Tela de login e autocadastro integrada ao Keycloak por intermédio exclusivo do back-end Quarkus.
 * A senha digitada é encaminhada apenas ao Quarkus (/auth/login ou /auth/cadastro), que a valida
 * ou registra no Keycloak sem jamais armazená-la no banco de dados do e-commerce.
 */
@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatSlideToggleModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly sessao = inject(SessaoService);
  private readonly carrinho = inject(CarrinhoService);
  private readonly cepService = inject(CepService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly idadeMinima = IDADE_MINIMA;
  readonly generos = ['Feminino', 'Masculino', 'Outro', 'Prefiro não informar'];
  readonly ufsBrasil = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
    'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
    'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
  ];

  mostrarSenha = signal(false);
  modoCadastro = signal(false);
  mostrarEnderecoOpcional = signal(false);
  buscandoCep = signal(false);
  avisoCep = signal('');
  processando = signal(false);
  erroGeral = signal('');

  formLogin = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    senha: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(64)]],
  });

  formCadastro = this.fb.nonNullable.group({
    nome: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(120),
        Validadores.naoSomenteEspacos,
      ],
    ],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    senha: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(64),
        Validadores.senhaForte,
      ],
    ],
    confirmarSenha: ['', [Validators.required, Validadores.igualAoCampo('senha')]],
    cpf: ['', [Validators.required, Validadores.cpf]],
    dataNascimento: ['', [Validators.required, Validadores.dataNascimento(IDADE_MINIMA)]],
    genero: [''],
    telefones: this.fb.array([this.criarTelefone()]),
    endereco: this.fb.nonNullable.group({
      cep: ['', [Validators.maxLength(9)]],
      logradouro: ['', [Validators.maxLength(120)]],
      numero: ['', [Validators.maxLength(10)]],
      complemento: ['', [Validators.maxLength(60)]],
      pontoReferencia: ['', [Validators.maxLength(120)]],
      bairro: ['', [Validators.maxLength(80)]],
      cidade: ['', [Validators.maxLength(80)]],
      uf: ['', [Validators.maxLength(2)]],
      codigoIbge: [''],
    }),
    aceitaNovidades: [true],
  });

  get telefones(): FormArray<FormGroup> {
    return this.formCadastro.controls.telefones as FormArray<FormGroup>;
  }

  get endereco() {
    return this.formCadastro.controls.endereco;
  }

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('modo') === 'cadastro') {
      this.modoCadastro.set(true);
    }

    this.formCadastro.controls.senha.valueChanges.subscribe(() => {
      this.formCadastro.controls.confirmarSenha.updateValueAndValidity({ emitEvent: false });
    });
  }

  mensagemErroLogin = (campo: string) => mensagemErro(this.formLogin.get(campo));
  mensagemErroCadastro = (caminho: string) => mensagemErro(this.formCadastro.get(caminho));

  alternarModo(): void {
    this.modoCadastro.set(!this.modoCadastro());
    this.erroGeral.set('');
  }

  entrar(): void {
    this.limparErrosApi(this.formLogin);
    if (this.formLogin.invalid) {
      this.formLogin.markAllAsTouched();
      return;
    }

    this.processando.set(true);
    this.erroGeral.set('');

    const { email, senha } = this.formLogin.getRawValue();
    this.sessao.entrar({ email: email.trim(), senha }).subscribe({
      next: (usuario) => {
        this.processando.set(false);
        this.notificacao.sucesso(`Bem-vindo(a), ${usuario.nome}!`);
        this.navegarAposAutenticacao(usuario.perfis.includes('ADMIN'));
      },
      error: (erro: HttpErrorResponse) => {
        this.processando.set(false);
        this.erroGeral.set(
          mensagemDaApi(erro, 'Não foi possível autenticar. Verifique seu e-mail e senha.'),
        );
      },
    });
  }

  cadastrar(): void {
    this.limparErrosApi(this.formCadastro);
    this.formCadastro.controls.confirmarSenha.updateValueAndValidity({ emitEvent: false });

    if (this.formCadastro.invalid) {
      this.formCadastro.markAllAsTouched();
      this.erroGeral.set('Confira os campos destacados em vermelho antes de concluir o cadastro.');
      return;
    }

    this.processando.set(true);
    this.erroGeral.set('');

    this.sessao.cadastrar(this.toCadastroRequest()).subscribe({
      next: (usuario) => {
        this.processando.set(false);
        this.notificacao.sucesso(`Conta criada com sucesso! Bem-vindo(a), ${usuario.nome}.`);
        this.navegarAposAutenticacao(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.processando.set(false);
        const mensagem = aplicarErrosDaApi(this.formCadastro, erro);
        this.erroGeral.set(
          mensagem || 'Não foi possível concluir o cadastro. Verifique os campos destacados.',
        );
      },
    });
  }

  // ---------- telefones e máscaras do autocadastro ----------

  criarTelefone(telefone?: Telefone): FormGroup {
    return this.fb.nonNullable.group({
      codigoArea: [
        telefone?.codigoArea ?? '',
        [Validators.required, validarDdd],
      ],
      numero: [
        telefone ? formatarNumeroTelefone(telefone.numero) : '',
        [Validators.required, validarNumeroTelefone],
      ],
      whatsapp: [telefone?.whatsapp ?? true],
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

  formatarCpf(): void {
    const controle = this.formCadastro.controls.cpf;
    if (somenteNumeros(controle.value).length === 11) {
      controle.setValue(formatarCpf(controle.value));
    }
  }

  formatarDdd(indice: number): void {
    const controle = this.telefones.at(indice).get('codigoArea');
    const valor = somenteNumeros(controle?.value).slice(0, 2);
    if (controle && valor) {
      controle.setValue(valor);
    }
  }

  formatarNumero(indice: number): void {
    const controle = this.telefones.at(indice).get('numero');
    const valor = somenteNumeros(controle?.value);
    if (controle && (valor.length === 8 || valor.length === 9)) {
      controle.setValue(formatarNumeroTelefone(valor));
    }
  }

  buscarCepOpcional(): void {
    const cep = somenteNumeros(this.endereco.controls.cep.value);
    if (cep.length !== 8 || this.buscandoCep()) {
      return;
    }
    this.buscandoCep.set(true);
    this.avisoCep.set('');
    this.cepService.consultar(cep).subscribe({
      next: (res) => {
        this.buscandoCep.set(false);
        this.endereco.controls.cep.setValue(formatarCep(cep));
        if (!res) {
          this.avisoCep.set('CEP não encontrado. Você pode preencher manualmente ou informar no pagamento.');
          return;
        }
        this.endereco.patchValue({
          logradouro: res.logradouro || this.endereco.controls.logradouro.value,
          bairro: res.bairro || this.endereco.controls.bairro.value,
          cidade: res.localidade,
          uf: (res.uf || '').toUpperCase(),
          codigoIbge: res.ibge || '',
          complemento: this.endereco.controls.complemento.value || res.complemento,
        });
      },
      error: () => {
        this.buscandoCep.set(false);
        this.avisoCep.set('ViaCEP indisponível agora. Você pode informar o endereço no pagamento.');
      },
    });
  }

  // ---------- dados ao vivo para o Cartão de Identificação / Crachá FitWork ----------

  iniciaisCracha(): string {
    const nome = this.formCadastro.controls.nome.value.trim();
    if (!nome) return 'FW';
    return nome
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0] ?? '')
      .join('')
      .toUpperCase();
  }

  cpfCracha(): string {
    const dig = somenteNumeros(this.formCadastro.controls.cpf.value);
    return dig.length === 11 ? formatarCpf(dig) : this.formCadastro.controls.cpf.value || '000.000.000-00';
  }

  telefoneCracha(): string {
    const grupo = this.telefones.at(0);
    if (!grupo) return '(00) 00000-0000';
    const ddd = somenteNumeros(grupo.get('codigoArea')?.value).slice(0, 2);
    const num = somenteNumeros(grupo.get('numero')?.value);
    if (!ddd && !num) return '(00) 00000-0000';
    const numFmt = num.length >= 8 ? formatarNumeroTelefone(num) : num || '00000-0000';
    return `(${ddd || '00'}) ${numFmt}`;
  }

  localidadeCracha(): string {
    const cid = this.endereco.controls.cidade.value.trim();
    const uf = this.endereco.controls.uf.value.trim().toUpperCase();
    if (cid && uf) return `${cid} / ${uf}`;
    if (cid || uf) return `${cid}${uf}`;
    return 'A definir na entrega';
  }

  referenciaCracha(): string {
    return this.endereco.controls.pontoReferencia.value.trim() || 'Sem ponto de referência';
  }

  private limparErrosApi(controle: AbstractControl): void {
    if (controle instanceof FormGroup) {
      Object.values(controle.controls).forEach((c) => this.limparErrosApi(c));
    } else if (controle instanceof FormArray) {
      controle.controls.forEach((c) => this.limparErrosApi(c));
    }
    if (controle.errors && 'api' in controle.errors) {
      const { api: _removido, ...restantes } = controle.errors;
      controle.setErrors(Object.keys(restantes).length > 0 ? restantes : null);
    }
  }

  private toCadastroRequest(): CadastroContaRequest {
    const valores = this.formCadastro.getRawValue();
    const end = valores.endereco;
    const cepDigitos = somenteNumeros(end.cep);
    const enderecoCompleto =
      cepDigitos.length === 8 &&
      end.logradouro.trim().length > 0 &&
      end.numero.trim().length > 0 &&
      end.bairro.trim().length > 0 &&
      end.cidade.trim().length > 0 &&
      /^[A-Za-z]{2}$/.test(end.uf.trim());

    return {
      nome: valores.nome.trim(),
      email: valores.email.trim(),
      senha: valores.senha,
      cpf: somenteNumeros(valores.cpf),
      dataNascimento: valores.dataNascimento,
      genero: valores.genero,
      telefones: (valores.telefones as Telefone[]).map((t) => ({
        codigoArea: somenteNumeros(t.codigoArea).slice(0, 2),
        numero: somenteNumeros(t.numero),
        whatsapp: t.whatsapp,
      })),
      endereco: enderecoCompleto
        ? {
            cep: cepDigitos,
            logradouro: end.logradouro.trim(),
            numero: end.numero.trim(),
            complemento: end.complemento.trim(),
            pontoReferencia: end.pontoReferencia.trim() || null,
            bairro: end.bairro.trim(),
            cidade: end.cidade.trim(),
            uf: end.uf.trim().toUpperCase(),
            codigoIbge: end.codigoIbge || null,
          }
        : null,
      aceitaNovidades: valores.aceitaNovidades,
    };
  }

  /**
   * Prevenção contra Open Redirect: aceita apenas caminhos internos iniciados por "/" (e não "//").
   */
  private navegarAposAutenticacao(ehAdmin: boolean): void {
    const retornoBruto = this.route.snapshot.queryParamMap.get('retorno');
    const retornoSeguro =
      retornoBruto && retornoBruto.startsWith('/') && !retornoBruto.startsWith('//')
        ? retornoBruto
        : null;

    if (retornoSeguro) {
      this.router.navigateByUrl(retornoSeguro);
      return;
    }
    if (ehAdmin) {
      this.router.navigateByUrl('/admin');
      return;
    }
    if (this.carrinho.itens().length > 0) {
      this.router.navigateByUrl('/carrinho');
      return;
    }
    this.router.navigateByUrl('/');
  }
}
