import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CategoriaParceiro, ParceiroService } from '../../../services/parceiro.service';
import { SessaoService } from '../../../services/sessao.service';
import { aplicarErrosDaApi, mensagemErro } from '../../../shared/erros-formulario';
import { formatarNumeroTelefone, somenteNumeros } from '../../../shared/formatos';
import { NotificacaoService } from '../../../shared/notificacao.service';
import { Validadores } from '../../../shared/validadores';

@Component({
  selector: 'app-torne-se-parceiro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './torne-se-parceiro.html',
})
export class TorneSeParceiro implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly parceiroService = inject(ParceiroService);
  private readonly sessao = inject(SessaoService);
  private readonly notificacao = inject(NotificacaoService);

  readonly faixasSeguidores = [
    'Até 10k seguidores',
    '10k - 50k seguidores',
    '50k - 100k seguidores',
    '100k - 250k seguidores',
    '250k+ seguidores',
  ];

  enviando = signal(false);
  enviadoComSucesso = signal(false);
  instagramEnviado = signal('');
  erroGeral = signal('');

  form = this.fb.nonNullable.group({
    nome: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(120),
        Validadores.naoSomenteEspacos,
      ],
    ],
    instagram: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    categoria: ['ATLETA' as CategoriaParceiro, [Validators.required]],
    faixaSeguidores: ['10k - 50k seguidores', [Validators.required]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    whatsapp: ['', [Validators.required, Validadores.telefone]],
    motivacao: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
    sugestaoCupom: ['', [Validators.maxLength(20)]],
  });

  mensagemErro = (campo: string) => mensagemErro(this.form.get(campo));

  ngOnInit(): void {
    const cli = this.sessao.cadastroCliente();
    if (cli) {
      const tel = cli.telefones[0];
      const wpp = tel ? `(${tel.codigoArea}) ${formatarNumeroTelefone(tel.numero)}` : '';
      this.form.patchValue({
        nome: cli.nome,
        email: cli.email,
        whatsapp: wpp,
      });
    }
  }

  selecionarCategoria(cat: CategoriaParceiro): void {
    this.form.controls.categoria.setValue(cat);
  }

  normalizarSugestaoCupom(): void {
    const atual = this.form.controls.sugestaoCupom.value;
    if (atual) {
      this.form.controls.sugestaoCupom.setValue(
        atual.replace(/\s+/g, '').toUpperCase().slice(0, 20),
      );
    }
  }

  enviar(): void {
    if (this.form.invalid || this.enviando()) {
      this.form.markAllAsTouched();
      this.erroGeral.set('Preencha todos os campos obrigatórios destacados.');
      return;
    }

    this.enviando.set(true);
    this.erroGeral.set('');
    const v = this.form.getRawValue();
    const handleLimpo = v.instagram.trim().replace(/^@+/, '');

    this.parceiroService
      .solicitarParceria({
        nome: v.nome.trim(),
        instagram: handleLimpo,
        categoria: v.categoria,
        faixaSeguidores: v.faixaSeguidores,
        email: v.email.trim(),
        whatsapp: somenteNumeros(v.whatsapp),
        motivacao: v.motivacao.trim(),
        sugestaoCupom: v.sugestaoCupom.trim().replace(/\s+/g, '').toUpperCase() || null,
      })
      .subscribe({
        next: (criado) => {
          this.enviando.set(false);
          this.instagramEnviado.set(criado.instagram);
          this.enviadoComSucesso.set(true);
          this.notificacao.sucesso('Solicitação enviada! Nossa equipe avaliará seu perfil.');
        },
        error: (erro: HttpErrorResponse) => {
          this.enviando.set(false);
          this.erroGeral.set(
            aplicarErrosDaApi(this.form, erro) ||
              'Não foi possível registrar sua solicitação no momento.',
          );
        },
      });
  }
}
