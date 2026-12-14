import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { switchMap, of } from 'rxjs';
import { BannerDestaque, BannerDestaqueRequest, TipoDestinoBanner } from '../../../../models/banner.model';
import { BannerService } from '../../../../services/banner.service';
import { ImageCropper } from '../../../../shared/image-cropper/image-cropper';
import { NotificacaoService } from '../../../../shared/notificacao.service';

@Component({
  selector: 'app-banner-list',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    ImageCropper,
  ],
  templateUrl: './banner-list.html',
})
export class BannerList implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(BannerService);
  private notificacao = inject(NotificacaoService);

  banners = signal<BannerDestaque[]>([]);
  carregando = signal(false);
  editandoId = signal<number | null>(null);
  formularioVisivel = signal(false);

  arquivoParaCortar = signal<File | null>(null);
  arquivoBanner = signal<File | null>(null);
  previewBanner = signal<string | null>(null);
  removerImagemBanner = signal(false);

  tiposDestino: { valor: TipoDestinoBanner; rotulo: string }[] = [
    { valor: 'MAIS_VENDIDOS', rotulo: 'Produtos Mais Vendidos' },
    { valor: 'PROMOCAO', rotulo: 'Produtos em Promoção' },
    { valor: 'KIT', rotulo: 'Kits Promocionais' },
    { valor: 'CATEGORIA', rotulo: 'Categoria Específica (ex: Creatina)' },
    { valor: 'OBJETIVO', rotulo: 'Objetivo (ganho-massa, emagrecimento, energia, recuperacao)' },
  ];

  form = this.fb.nonNullable.group({
    etiqueta: ['', [Validators.required, Validators.maxLength(60)]],
    titulo: ['', [Validators.required, Validators.maxLength(120)]],
    subtitulo: ['', [Validators.maxLength(240)]],
    ctaTexto: ['Conferir Agora', [Validators.required, Validators.maxLength(40)]],
    tipoDestino: ['PROMOCAO' as TipoDestinoBanner, [Validators.required]],
    parametroDestino: ['', [Validators.maxLength(120)]],
    imagemUrl: ['', [Validators.maxLength(500)]],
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
        this.banners.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.notificacao.erro('Não foi possível carregar os banners.');
        this.carregando.set(false);
      },
    });
  }

  novo(): void {
    this.editandoId.set(null);
    this.form.reset({
      etiqueta: '',
      titulo: '',
      subtitulo: '',
      ctaTexto: 'Conferir Agora',
      tipoDestino: 'PROMOCAO',
      parametroDestino: '',
      imagemUrl: '',
      ordem: this.banners().length + 1,
      ativo: true,
    });
    this.arquivoBanner.set(null);
    this.previewBanner.set(null);
    this.removerImagemBanner.set(false);
    this.formularioVisivel.set(true);
  }

  editar(banner: BannerDestaque): void {
    this.editandoId.set(banner.id);
    this.form.reset({
      etiqueta: banner.etiqueta,
      titulo: banner.titulo,
      subtitulo: banner.subtitulo ?? '',
      ctaTexto: banner.ctaTexto,
      tipoDestino: banner.tipoDestino,
      parametroDestino: banner.parametroDestino ?? '',
      imagemUrl: banner.imagemUrl ?? '',
      ordem: banner.ordem,
      ativo: banner.ativo,
    });
    this.arquivoBanner.set(null);
    this.removerImagemBanner.set(false);
    this.previewBanner.set(banner.imagemUrl ? this.service.resolverUrlImagem(banner, '') : null);
    this.formularioVisivel.set(true);
  }

  selecionarArquivoBanner(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const arquivo = input.files?.[0] ?? null;
    if (!arquivo) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type)) {
      this.notificacao.erro('Formato inválido. Envie JPG, PNG ou WEBP.');
      input.value = '';
      return;
    }
    this.arquivoParaCortar.set(arquivo);
    input.value = '';
  }

  aplicarCorteBanner(res: { file: File; previewUrl: string }): void {
    this.arquivoParaCortar.set(null);
    this.arquivoBanner.set(res.file);
    this.previewBanner.set(res.previewUrl);
    this.removerImagemBanner.set(false);
  }

  limparImagemBanner(): void {
    this.arquivoBanner.set(null);
    this.previewBanner.set(null);
    this.removerImagemBanner.set(true);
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
    const payload: BannerDestaqueRequest = {
      etiqueta: v.etiqueta,
      titulo: v.titulo,
      subtitulo: v.subtitulo || null,
      ctaTexto: v.ctaTexto,
      tipoDestino: v.tipoDestino,
      parametroDestino: v.parametroDestino || null,
      imagemUrl: v.imagemUrl || null,
      ordem: Number(v.ordem),
      ativo: v.ativo,
    };

    const id = this.editandoId();
    const req$ = id ? this.service.alterar(id, payload) : this.service.incluir(payload);

    req$
      .pipe(
        switchMap((salvo) => {
          const arq = this.arquivoBanner();
          if (arq) {
            return this.service.uploadImagem(salvo.id, arq);
          }
          if (this.removerImagemBanner() && id) {
            return this.service.removerImagem(salvo.id);
          }
          return of(salvo);
        }),
      )
      .subscribe({
        next: () => {
          this.notificacao.sucesso(id ? 'Banner atualizado com sucesso.' : 'Banner criado com sucesso.');
          this.formularioVisivel.set(false);
          this.carregar();
        },
        error: () => this.notificacao.erro('Erro ao salvar o banner.'),
      });
  }

  excluir(banner: BannerDestaque): void {
    this.service.excluir(banner.id).subscribe({
      next: () => {
        this.notificacao.sucesso(`Banner "${banner.titulo}" removido.`);
        this.carregar();
      },
      error: () => this.notificacao.erro('Erro ao remover o banner.'),
    });
  }
}
