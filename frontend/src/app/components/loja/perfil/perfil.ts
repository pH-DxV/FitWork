import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Cliente, Telefone } from '../../../models/cliente.model';
import { CepService } from '../../../services/cep.service';
import { ClienteService } from '../../../services/cliente.service';
import { SessaoService } from '../../../services/sessao.service';
import { aplicarErrosDaApi, mensagemErro } from '../../../shared/erros-formulario';
import { formatarCep, formatarCpf, formatarNumeroTelefone, somenteNumeros } from '../../../shared/formatos';
import { NotificacaoService } from '../../../shared/notificacao.service';
import { Validadores } from '../../../shared/validadores';

/** Tela dedicada para o usuário visualizar e editar seu próprio perfil. */
@Component({
  selector: 'app-perfil',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
  ],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class Perfil implements OnInit {
  private fb = inject(FormBuilder);
  private clienteService = inject(ClienteService);
  private cepService = inject(CepService);
  private notificacao = inject(NotificacaoService);
  sessao = inject(SessaoService);

  salvando = signal(false);
  buscandoCep = signal(false);
  avisoCep = signal('');
  erroGeral = signal('');
  codigoIbge = signal<string | null>(null);

  form = this.fb.group({
    nome: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(120),
      Validadores.naoSomenteEspacos,
    ]),
    email: this.fb.nonNullable.control('', [Validators.required, Validators.email, Validators.maxLength(120)]),
    telefones: this.fb.array<FormGroup>([]),
    endereco: this.fb.nonNullable.group({
      cep: ['', [Validators.required, Validadores.cep]],
      logradouro: ['', [Validators.required, Validators.maxLength(120)]],
      numero: ['', [Validators.required, Validators.maxLength(10)]],
      complemento: ['', Validators.maxLength(60)],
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

  ngOnInit(): void {
    const cliente = this.sessao.cadastroCliente();
    if (cliente) {
      this.preencherFormulario(cliente);
    }
  }

  private preencherFormulario(cliente: Cliente): void {
    this.codigoIbge.set(cliente.endereco.municipio?.codigoIbge ?? null);
    this.form.patchValue({
      nome: cliente.nome,
      email: cliente.email,
      aceitaNovidades: cliente.aceitaNovidades,
      endereco: {
        cep: formatarCep(cliente.endereco.cep),
        logradouro: cliente.endereco.logradouro,
        numero: cliente.endereco.numero,
        complemento: cliente.endereco.complemento ?? '',
        bairro: cliente.endereco.bairro,
        cidade: cliente.endereco.municipio?.nome ?? '',
        uf: cliente.endereco.municipio?.estado?.sigla ?? '',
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
          this.notificacao.sucesso('Seus dados foram atualizados com sucesso!');
        },
        error: (erro: HttpErrorResponse) => {
          this.salvando.set(false);
          this.erroGeral.set(aplicarErrosDaApi(this.form, erro));
        },
      });
  }
}
