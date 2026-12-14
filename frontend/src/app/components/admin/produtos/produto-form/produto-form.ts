import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';
import { Categoria } from '../../../../models/categoria.model';
import { Fornecedor } from '../../../../models/fornecedor.model';
import { Marca } from '../../../../models/marca.model';
import { Produto, ProdutoRequest } from '../../../../models/produto.model';
import { Sabor } from '../../../../models/sabor.model';
import { TipoProteina } from '../../../../models/tipo-proteina.model';
import { CategoriaService } from '../../../../services/categoria.service';
import { FornecedorService } from '../../../../services/fornecedor.service';
import { MarcaService } from '../../../../services/marca.service';
import { ProdutoService } from '../../../../services/produto.service';
import { SaborService } from '../../../../services/sabor.service';
import { aplicarErrosDaApi, mensagemErro } from '../../../../shared/erros-formulario';
import { ImageCropper } from '../../../../shared/image-cropper/image-cropper';
import { NotificacaoService } from '../../../../shared/notificacao.service';
import { Validadores } from '../../../../shared/validadores';

const TIPOS_IMAGEM_ACEITOS = ['image/jpeg', 'image/png', 'image/webp'];
const TAMANHO_MAXIMO_IMAGEM = 5 * 1024 * 1024; // 5 MB

@Component({
  selector: 'app-produto-form',
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    ImageCropper,
  ],
  templateUrl: './produto-form.html',
})
export class ProdutoForm implements OnInit {
  private fb = inject(FormBuilder);
  private produtoService = inject(ProdutoService);
  private categoriaService = inject(CategoriaService);
  private marcaService = inject(MarcaService);
  private fornecedorService = inject(FornecedorService);
  private saborService = inject(SaborService);
  private notificacao = inject(NotificacaoService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  id = signal<number | null>(null);
  marcaOriginalId = signal<number | null>(null);
  carregando = signal(false);
  salvando = signal(false);
  erroGeral = signal('');

  arquivoImagem = signal<File | null>(null);
  previewImagem = signal<string | null>(null);
  nomeImagemAtual = signal<string | null>(null);
  urlDownloadImagem = signal<string | null>(null);
  possuiImagemPersistida = signal(false);
  removerImagemAoSalvar = signal(false);
  erroImagem = signal('');
  arquivoParaCortar = signal<File | null>(null);

  tipos = signal<TipoProteina[]>([]);
  categorias = signal<Categoria[]>([]);
  marcas = signal<Marca[]>([]);
  fornecedores = signal<Fornecedor[]>([]);
  sabores = signal<Sabor[]>([]);

  form = this.fb.group({
    nome: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(120),
      Validadores.naoSomenteEspacos,
    ]),
    descricao: this.fb.nonNullable.control('', Validators.maxLength(1000)),
    preco: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01), Validadores.preco]),
    pesoGramas: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.pattern(/^\d+$/),
    ]),
    estoque: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(0),
      Validators.pattern(/^\d+$/),
    ]),
    idTipoProteina: this.fb.control<number | null>(null, Validators.required),
    idCategoria: this.fb.control<number | null>(null, Validators.required),
    idMarca: this.fb.control<number | null>(null, Validators.required),
    idFornecedor: this.fb.control<number | null>(null, Validators.required),
    idsSabores: this.fb.nonNullable.control<number[]>([]),
    ativo: this.fb.nonNullable.control(true),
    percentualDesconto: this.fb.control<number | null>(null, [Validators.min(0), Validators.max(90)]),
    nomePromocao: this.fb.nonNullable.control('', Validators.maxLength(80)),
  });

  mensagemErro = (campo: string) => mensagemErro(this.form.get(campo));

  ngOnInit(): void {
    forkJoin({
      tipos: this.produtoService.listarTiposProteina(),
      categorias: this.categoriaService.listarTodos(),
      marcas: this.marcaService.listarTodos(),
      fornecedores: this.fornecedorService.listarTodos(),
      sabores: this.saborService.listarTodos(),
    }).subscribe({
      next: (r) => {
        this.tipos.set(r.tipos);
        this.categorias.set(r.categorias);
        this.marcas.set(r.marcas);
        this.fornecedores.set(r.fornecedores);
        this.sabores.set(r.sabores);
      },
      error: () => this.erroGeral.set('Não foi possível carregar as opções do formulário. O back-end está rodando?'),
    });

    const idDaUrl = this.route.snapshot.paramMap.get('id');
    if (!idDaUrl) return;

    this.id.set(Number(idDaUrl));
    this.carregando.set(true);
    this.produtoService.buscarPorId(this.id()!).subscribe({
      next: (produto) => {
        this.marcaOriginalId.set(produto.marca.id);
        this.form.patchValue({
          nome: produto.nome,
          descricao: produto.descricao ?? '',
          preco: produto.preco,
          pesoGramas: produto.pesoGramas,
          estoque: produto.estoque,
          percentualDesconto: produto.percentualDesconto ?? null,
          nomePromocao: produto.nomePromocao ?? '',
          idTipoProteina: produto.tipoProteina.id,
          idCategoria: produto.categoria.id,
          idMarca: produto.marca.id,
          idFornecedor: produto.fornecedor.id,
          idsSabores: produto.sabores.map((s) => s.id),
          ativo: produto.ativo,
        });
        this.carregarEstadoImagem(produto);
        this.carregando.set(false);
      },
      error: () => {
        this.erroGeral.set('Produto não encontrado.');
        this.carregando.set(false);
      },
    });
  }

  private carregarEstadoImagem(produto: Produto): void {
    const urlVisualizacao = this.produtoService.urlImagem(produto, false);
    const urlDownload = this.produtoService.urlImagem(produto, true);
    this.previewImagem.set(urlVisualizacao);
    this.urlDownloadImagem.set(urlDownload);
    this.nomeImagemAtual.set(produto.nomeImagem ?? (urlVisualizacao ? `produto-${produto.id}` : null));
    this.possuiImagemPersistida.set(!!urlVisualizacao);
    this.removerImagemAoSalvar.set(false);
    this.arquivoImagem.set(null);
  }

  selecionarArquivo(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const arquivo = input.files?.[0] ?? null;
    this.erroImagem.set('');

    if (!arquivo) return;

    if (!TIPOS_IMAGEM_ACEITOS.includes(arquivo.type)) {
      this.erroImagem.set('Formato inválido. Envie apenas imagens JPG, PNG ou WEBP.');
      input.value = '';
      return;
    }

    if (arquivo.size > TAMANHO_MAXIMO_IMAGEM) {
      this.erroImagem.set('A imagem selecionada excede o limite máximo de 5 MB.');
      input.value = '';
      return;
    }

    this.arquivoParaCortar.set(arquivo);
    input.value = '';
  }

  aplicarCorteImagem(resultado: { file: File; previewUrl: string }): void {
    this.arquivoParaCortar.set(null);
    this.arquivoImagem.set(resultado.file);
    this.previewImagem.set(resultado.previewUrl);
    this.nomeImagemAtual.set(
      `${resultado.file.name} (${(resultado.file.size / 1024).toFixed(1)} KB · 800×800)`,
    );
    this.removerImagemAoSalvar.set(false);
  }

  cancelarCorteImagem(): void {
    this.arquivoParaCortar.set(null);
  }

  limparImagem(inputArquivo?: HTMLInputElement): void {
    if (inputArquivo) {
      inputArquivo.value = '';
    }
    this.erroImagem.set('');
    this.arquivoImagem.set(null);
    this.previewImagem.set(null);
    this.nomeImagemAtual.set(null);
    this.urlDownloadImagem.set(null);
    if (this.possuiImagemPersistida()) {
      this.removerImagemAoSalvar.set(true);
    }
  }

  alternarSaborChip(idSabor: number): void {
    const atuais = this.form.controls.idsSabores.value;
    if (atuais.includes(idSabor)) {
      this.form.controls.idsSabores.setValue(atuais.filter((id) => id !== idSabor));
    } else {
      this.form.controls.idsSabores.setValue([...atuais, idSabor]);
    }
  }

  saborSelecionado(idSabor: number): boolean {
    return this.form.controls.idsSabores.value.includes(idSabor);
  }

  nomeTipoSelecionado(): string {
    const id = this.form.controls.idTipoProteina.value;
    return this.tipos().find((t) => t.id === id)?.nome ?? 'Tipo de Proteína';
  }

  nomeCategoriaSelecionada(): string {
    const id = this.form.controls.idCategoria.value;
    return this.categorias().find((c) => c.id === id)?.nome ?? 'Categoria';
  }

  nomeMarcaSelecionada(): string {
    const id = this.form.controls.idMarca.value;
    return this.marcas().find((m) => m.id === id)?.nome ?? 'Marca Homologada';
  }

  saboresSelecionadosNomes(): string[] {
    const ids = this.form.controls.idsSabores.value;
    return this.sabores()
      .filter((s) => ids.includes(s.id))
      .map((s) => s.nome);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.salvando.set(true);
    this.erroGeral.set('');
    this.erroImagem.set('');

    const eraEdicao = !!this.id();
    const valores = this.form.getRawValue();
    const dados: ProdutoRequest = {
      nome: valores.nome.trim(),
      descricao: valores.descricao.trim(),
      preco: valores.preco!,
      pesoGramas: valores.pesoGramas!,
      estoque: valores.estoque!,
      idTipoProteina: valores.idTipoProteina!,
      idCategoria: valores.idCategoria!,
      idMarca: valores.idMarca!,
      idFornecedor: valores.idFornecedor!,
      idsSabores: valores.idsSabores,
      ativo: valores.ativo,
      percentualDesconto: valores.percentualDesconto && valores.percentualDesconto > 0 ? valores.percentualDesconto : null,
      nomePromocao: valores.percentualDesconto && valores.percentualDesconto > 0 ? valores.nomePromocao.trim() || null : null,
    };

    const requisicaoBase: Observable<Produto> = this.id()
      ? this.produtoService.alterar(this.id()!, dados)
      : this.produtoService.incluir(dados);

    requisicaoBase
      .pipe(
        switchMap((produtoSalvo) => {
          this.id.set(produtoSalvo.id);
          const arquivo = this.arquivoImagem();
          if (arquivo) {
            return this.produtoService.uploadImagem(produtoSalvo.id, arquivo);
          }
          if (this.removerImagemAoSalvar()) {
            return this.produtoService.removerImagem(produtoSalvo.id).pipe(map(() => produtoSalvo));
          }
          return of(produtoSalvo);
        }),
      )
      .subscribe({
        next: () => {
          this.notificacao.sucesso(eraEdicao ? 'Produto atualizado.' : 'Produto cadastrado.');
          this.router.navigateByUrl('/admin/produtos');
        },
        error: (erro: HttpErrorResponse) => {
          this.erroGeral.set(aplicarErrosDaApi(this.form, erro));
          this.salvando.set(false);
        },
      });
  }
}
