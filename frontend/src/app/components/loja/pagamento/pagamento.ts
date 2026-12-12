import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import {
  CarrinhoService,
  ItemCarrinho,
  precoEfetivoProduto,
} from '../../../services/carrinho.service';
import { CepService } from '../../../services/cep.service';
import { PedidoService } from '../../../services/pedido.service';
import { EnderecoSalvo, SessaoService } from '../../../services/sessao.service';
import { mensagemDaApi, mensagemErro } from '../../../shared/erros-formulario';
import { formatarCep, somenteNumeros } from '../../../shared/formatos';
import { NotificacaoService } from '../../../shared/notificacao.service';
import { Validadores } from '../../../shared/validadores';

type FormaPagamento = 'pix' | 'cartao' | 'boleto';
type ModalidadeLogistica = 'rodonaves' | 'gollog';

@Component({
  selector: 'app-pagamento',
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './pagamento.html',
  styleUrl: './pagamento.css',
})
export class Pagamento implements OnInit {
  private fb = inject(FormBuilder);
  private cepService = inject(CepService);
  private pedidoService = inject(PedidoService);
  sessao = inject(SessaoService);
  private notificacao = inject(NotificacaoService);
  private router = inject(Router);
  carrinho = inject(CarrinhoService);

  etapaAtual = signal<2 | 3>(2);
  buscandoCep = signal(false);
  salvando = signal(false);
  codigoIbge = signal<string | null>(null);
  avisoCep = signal('');
  pedidoConcluido = signal<string | null>(null);
  statusPedidoCriado = signal('Aguardando pagamento');
  totalPago = signal(0);
  subtotalFaturado = signal(0);
  freteFaturado = signal(0);
  descontoFaturado = signal(0);
  itensFaturados = signal<ItemCarrinho[]>([]);
  modalidadeLogistica = signal<ModalidadeLogistica>('rodonaves');
  dataEmissao = signal(new Date().toLocaleDateString('pt-BR'));
  enderecoSelecionadoId = signal<string | null>(null);
  modalEnderecoAberto = signal(false);

  formNovoEndereco = this.fb.nonNullable.group({
    apelido: ['', [Validators.required, Validators.maxLength(40)]],
    cep: ['', [Validators.required, Validadores.cep]],
    logradouro: ['', [Validators.required, Validators.maxLength(120)]],
    numero: ['', [Validators.required, Validators.maxLength(10)]],
    complemento: ['', Validators.maxLength(60)],
    bairro: ['', [Validators.required, Validators.maxLength(80)]],
    cidade: ['', [Validators.required, Validators.maxLength(80)]],
    uf: ['', [Validators.required, Validators.pattern(/^[A-Za-z]{2}$/)]],
    codigoIbge: [''],
  });

  readonly codigoBarrasBoleto = '34191.79001 01043.510047 91020.150008 8 98950000482500';

  form = this.fb.nonNullable.group({
    cep: ['', [Validators.required, Validadores.cep]],
    logradouro: ['', Validators.required],
    numero: ['', Validators.required],
    complemento: [''],
    bairro: ['', Validators.required],
    cidade: ['', Validators.required],
    uf: ['', Validators.required],
    forma: ['pix' as FormaPagamento],
    numeroCartao: [''],
    nomeCartao: [''],
    validade: [''],
    cvv: [''],
    parcelas: [1],
  });

  mensagemErro = (campo: string) => mensagemErro(this.form.get(campo));

  ngOnInit(): void {
    if (!this.sessao.usuario()) {
      this.router.navigate(['/usuario/login'], { queryParams: { retorno: '/pagamento' } });
      return;
    }
    const salvos = this.sessao.enderecosUsuario();
    const principal = salvos.find((e) => e.principal) ?? salvos[0];
    if (principal) {
      this.selecionarEnderecoSalvo(principal);
    } else {
      const cliente = this.sessao.cliente();
      if (cliente?.endereco) {
        this.form.patchValue({
          cep: formatarCep(cliente.endereco.cep),
          logradouro: cliente.endereco.logradouro,
          numero: cliente.endereco.numero,
          complemento: cliente.endereco.complemento ?? '',
          bairro: cliente.endereco.bairro,
          cidade: cliente.endereco.municipio?.nome ?? '',
          uf: cliente.endereco.municipio?.estado?.sigla ?? '',
        });
      }
    }
    this.restaurarRascunhoCheckout();
    this.form.valueChanges.subscribe(() => this.salvarRascunhoCheckout());
    this.form.controls.forma.valueChanges.subscribe((forma) => this.ajustarValidacaoCartao(forma));
  }

  private salvarRascunhoCheckout(): void {
    try {
      if (typeof sessionStorage === 'undefined' || this.pedidoConcluido()) return;
      sessionStorage.setItem(
        'fitwork.checkout.rascunho',
        JSON.stringify({
          form: this.form.getRawValue(),
          modalidadeLogistica: this.modalidadeLogistica(),
          enderecoSelecionadoId: this.enderecoSelecionadoId(),
        }),
      );
    } catch {
      // ignora erro de storage
    }
  }

  private restaurarRascunhoCheckout(): void {
    try {
      if (typeof sessionStorage === 'undefined') return;
      const raw = sessionStorage.getItem('fitwork.checkout.rascunho');
      if (!raw) return;
      const dados = JSON.parse(raw);
      if (dados?.form) {
        this.form.patchValue(dados.form, { emitEvent: false });
        this.ajustarValidacaoCartao(this.form.controls.forma.value);
      }
      if (dados?.modalidadeLogistica === 'rodonaves' || dados?.modalidadeLogistica === 'gollog') {
        this.modalidadeLogistica.set(dados.modalidadeLogistica);
      }
      if (dados?.enderecoSelecionadoId) {
        this.enderecoSelecionadoId.set(dados.enderecoSelecionadoId);
      }
    } catch {
      // ignora erro de parse
    }
  }

  private limparRascunhoCheckout(): void {
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem('fitwork.checkout.rascunho');
      }
    } catch {
      // ignora erro de storage
    }
  }

  selecionarEnderecoSalvo(end: EnderecoSalvo): void {
    this.enderecoSelecionadoId.set(end.id);
    this.codigoIbge.set(end.codigoIbge ?? null);
    this.form.patchValue({
      cep: formatarCep(end.cep),
      logradouro: end.logradouro,
      numero: end.numero,
      complemento: end.complemento ?? '',
      bairro: end.bairro,
      cidade: end.cidade,
      uf: end.uf,
    });
  }

  abrirModalEndereco(): void {
    this.formNovoEndereco.reset({
      apelido: '',
      cep: '',
      logradouro: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      uf: '',
      codigoIbge: '',
    });
    this.modalEnderecoAberto.set(true);
  }

  buscarCepModal(): void {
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

  salvarEnderecoModal(): void {
    if (this.formNovoEndereco.invalid) {
      this.formNovoEndereco.markAllAsTouched();
      return;
    }
    const v = this.formNovoEndereco.getRawValue();
    const criado = this.sessao.adicionarEndereco({
      apelido: v.apelido.trim(),
      cep: somenteNumeros(v.cep),
      logradouro: v.logradouro.trim(),
      numero: v.numero.trim(),
      complemento: v.complemento.trim(),
      bairro: v.bairro.trim(),
      cidade: v.cidade.trim(),
      uf: v.uf.trim().toUpperCase(),
      codigoIbge: v.codigoIbge || null,
      principal: false,
    });
    this.selecionarEnderecoSalvo(criado);
    this.modalEnderecoAberto.set(false);
    this.notificacao.sucesso(`Endereço "${criado.apelido}" adicionado e selecionado para entrega.`);
  }

  parcelas(): number[] {
    return [1, 2, 3, 4, 5, 6];
  }

  selecionarForma(forma: FormaPagamento): void {
    this.form.controls.forma.setValue(forma);
  }

  selecionarLogistica(modalidade: ModalidadeLogistica): void {
    this.modalidadeLogistica.set(modalidade);
    this.salvarRascunhoCheckout();
  }

  custoLogistica(): number {
    if (this.modalidadeLogistica() === 'gollog') {
      return 64.9;
    }
    if (this.carrinho.frete() === 0) {
      return 0;
    }
    const uf = (this.form.controls.uf.value || '').trim().toUpperCase();
    if (['TO', 'GO', 'DF'].includes(uf)) return 19.9;
    if (['SP', 'MG', 'RJ', 'PR', 'SC', 'RS'].includes(uf)) return 24.9;
    if (uf) return 32.9;
    return this.carrinho.frete();
  }

  descontoPix(): number {
    return this.form.controls.forma.value === 'pix' ? +(this.carrinho.subtotal() * 0.05).toFixed(2) : 0;
  }

  totalFinal(): number {
    return Math.max(0, +(this.carrinho.subtotal() + this.custoLogistica() - this.descontoPix()).toFixed(2));
  }

  alterarQuantidadeItem(item: ItemCarrinho, delta: number): void {
    this.carrinho.alterarQuantidade(item, item.quantidade + delta);
  }

  buscarCep(): void {
    const controle = this.form.controls.cep;
    if (controle.invalid) {
      controle.markAsTouched();
      return;
    }
    this.buscandoCep.set(true);
    this.avisoCep.set('');
    this.cepService.consultar(somenteNumeros(controle.value)).subscribe({
      next: (endereco) => {
        this.buscandoCep.set(false);
        controle.setValue(formatarCep(controle.value));
        if (!endereco) {
          this.avisoCep.set('CEP não encontrado na base dos Correios.');
          return;
        }
        this.form.patchValue({
          logradouro: endereco.logradouro || this.form.controls.logradouro.value,
          bairro: endereco.bairro || this.form.controls.bairro.value,
          cidade: endereco.localidade,
          uf: endereco.uf,
          complemento: this.form.controls.complemento.value || endereco.complemento,
        });
      },
      error: () => {
        this.buscandoCep.set(false);
        this.avisoCep.set('Não foi possível consultar o CEP agora.');
      },
    });
  }

  precoUnitario(item: ItemCarrinho): number {
    return precoEfetivoProduto(item.produto);
  }

  avancarParaPagamento(): void {
    const camposEntrega = ['cep', 'logradouro', 'numero', 'bairro', 'cidade', 'uf'];
    let invalido = false;
    for (const campo of camposEntrega) {
      const ctrl = this.form.get(campo);
      if (ctrl && ctrl.invalid) {
        ctrl.markAsTouched();
        invalido = true;
      }
    }
    if (invalido) {
      this.notificacao.erro('Preencha todos os campos obrigatórios do endereço de entrega.');
      return;
    }
    this.etapaAtual.set(3);
  }

  voltarParaEntrega(): void {
    this.etapaAtual.set(2);
  }

  confirmar(): void {
    if (this.form.invalid || this.carrinho.itens().length === 0 || this.salvando()) {
      this.form.markAllAsTouched();
      this.notificacao.erro('Verifique os campos obrigatórios antes de confirmar o pedido.');
      return;
    }

    const valores = this.form.getRawValue();
    const idFormaPagamento = valores.forma === 'pix' ? 1 : valores.forma === 'cartao' ? 2 : 3;
    const idModalidadeFrete = this.modalidadeLogistica() === 'rodonaves' ? 1 : 2;
    const itensSnapshot = [...this.carrinho.itens()];

    this.salvando.set(true);
    this.pedidoService
      .criar({
        itens: itensSnapshot.map((item) => ({
          idProduto: item.produto.id,
          sabor: item.sabor,
          quantidade: item.quantidade,
        })),
        enderecoEntrega: {
          cep: somenteNumeros(valores.cep),
          logradouro: valores.logradouro.trim(),
          numero: valores.numero.trim(),
          complemento: valores.complemento.trim() || null,
          bairro: valores.bairro.trim(),
          cidade: valores.cidade.trim(),
          uf: valores.uf.trim().toUpperCase(),
          codigoIbge: this.codigoIbge(),
        },
        idFormaPagamento,
        idModalidadeFrete,
        parcelas: valores.forma === 'cartao' ? valores.parcelas : 1,
      })
      .subscribe({
        next: (pedido) => {
          this.salvando.set(false);
          this.itensFaturados.set(itensSnapshot);
          this.subtotalFaturado.set(pedido.subtotal);
          this.freteFaturado.set(pedido.valorFrete);
          this.descontoFaturado.set(pedido.desconto);
          this.totalPago.set(pedido.valorTotal);
          this.statusPedidoCriado.set(pedido.status.nome);
          this.dataEmissao.set(new Date(pedido.dataCadastro).toLocaleDateString('pt-BR'));

          this.sessao.registrarPedido({
            numero: pedido.numero,
            data: pedido.dataCadastro.slice(0, 10),
            total: pedido.valorTotal,
            itens: pedido.itens.reduce((acc, it) => acc + it.quantidade, 0),
            formaPagamento: pedido.formaPagamento.nome,
            situacao: pedido.status.nome,
          });
          this.carrinho.limpar();
          this.limparRascunhoCheckout();
          this.pedidoConcluido.set(pedido.numero);
          this.notificacao.sucesso(`Pedido #${pedido.numero} confirmado com sucesso!`);
        },
        error: (erro: HttpErrorResponse) => {
          this.salvando.set(false);
          this.notificacao.erro(mensagemDaApi(erro, 'Não foi possível finalizar o pedido.'));
        },
      });
  }

  copiarTexto(texto: string, descricao: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(texto);
    }
    this.notificacao.sucesso(`${descricao} copiado para a área de transferência.`);
  }

  imprimirPedido(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }

  baixarDocumentoSimulado(documento: string): void {
    this.notificacao.sucesso(`Gerando download de ${documento}...`);
  }

  private ajustarValidacaoCartao(forma: FormaPagamento): void {
    const campos = {
      numeroCartao: [Validators.required, Validators.pattern(/^(\d{4} ?){3}\d{4}$/)],
      nomeCartao: [Validators.required, Validators.minLength(3)],
      validade: [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)],
      cvv: [Validators.required, Validators.pattern(/^\d{3,4}$/)],
    };
    for (const [nome, validadores] of Object.entries(campos)) {
      const controle = this.form.get(nome)!;
      controle.setValidators(forma === 'cartao' ? validadores : []);
      controle.updateValueAndValidity();
    }
  }
}
