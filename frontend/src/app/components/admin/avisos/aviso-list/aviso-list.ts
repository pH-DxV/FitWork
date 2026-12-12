import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { AvisoSeparador, AvisoSeparadorRequest } from '../../../../models/aviso.model';
import { AvisoService } from '../../../../services/aviso.service';
import { NotificacaoService } from '../../../../shared/notificacao.service';

@Component({
  selector: 'app-aviso-list',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSlideToggleModule,
  ],
  templateUrl: './aviso-list.html',
})
export class AvisoList implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(AvisoService);
  private notificacao = inject(NotificacaoService);

  avisos = signal<AvisoSeparador[]>([]);
  carregando = signal(false);
  editandoId = signal<number | null>(null);
  formularioVisivel = signal(false);

  form = this.fb.nonNullable.group({
    texto: ['', [Validators.required, Validators.maxLength(90)]],
    linkDestino: ['', [Validators.maxLength(240)]],
    ordem: [1, [Validators.required, Validators.min(1)]],
    ativo: [true],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.service.listarTodos().subscribe({
      next: (lista) => {
        this.avisos.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.notificacao.erro('Não foi possível carregar os avisos.');
        this.carregando.set(false);
      },
    });
  }

  novo(): void {
    this.editandoId.set(null);
    this.form.reset({
      texto: '',
      linkDestino: '',
      ordem: this.avisos().length + 1,
      ativo: true,
    });
    this.formularioVisivel.set(true);
  }

  editar(aviso: AvisoSeparador): void {
    this.editandoId.set(aviso.id);
    this.form.reset({
      texto: aviso.texto,
      linkDestino: aviso.linkDestino ?? '',
      ordem: aviso.ordem,
      ativo: aviso.ativo,
    });
    this.formularioVisivel.set(true);
  }

  cancelar(): void {
    this.formularioVisivel.set(false);
    this.editandoId.set(null);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const payload: AvisoSeparadorRequest = {
      texto: v.texto,
      linkDestino: v.linkDestino || null,
      ordem: Number(v.ordem),
      ativo: v.ativo,
    };

    const id = this.editandoId();
    const req$ = id ? this.service.alterar(id, payload) : this.service.incluir(payload);

    req$.subscribe({
      next: () => {
        this.notificacao.sucesso(id ? 'Aviso atualizado com sucesso.' : 'Aviso criado com sucesso.');
        this.formularioVisivel.set(false);
        this.carregar();
      },
      error: () => this.notificacao.erro('Erro ao salvar o aviso.'),
    });
  }

  alternarAtivo(aviso: AvisoSeparador): void {
    const payload: AvisoSeparadorRequest = {
      texto: aviso.texto,
      linkDestino: aviso.linkDestino,
      ordem: aviso.ordem,
      ativo: !aviso.ativo,
    };
    this.service.alterar(aviso.id, payload).subscribe({
      next: () => {
        this.notificacao.sucesso(`Aviso ${!aviso.ativo ? 'ativado' : 'desativado'}.`);
        this.carregar();
      },
      error: () => this.notificacao.erro('Erro ao atualizar status do aviso.'),
    });
  }

  excluir(aviso: AvisoSeparador): void {
    this.service.excluir(aviso.id).subscribe({
      next: () => {
        this.notificacao.sucesso('Aviso removido com sucesso.');
        this.carregar();
      },
      error: () => this.notificacao.erro('Erro ao remover o aviso.'),
    });
  }
}
