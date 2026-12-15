export interface ItemPedidoRequest {
  idProduto: number;
  sabor: string | null;
  quantidade: number;
}

export interface EnderecoEntregaRequest {
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string | null;
  pontoReferencia?: string | null;
  bairro: string;
  cidade: string;
  uf: string;
  codigoIbge: string | null;
}

export interface PedidoRequest {
  itens: ItemPedidoRequest[];
  enderecoEntrega: EnderecoEntregaRequest;
  idFormaPagamento: number;
  idModalidadeFrete: number;
  parcelas: number;
  codigoCupom?: string | null;
}

export interface EnumOption {
  id: number;
  nome: string;
}

export interface ItemPedidoResponse {
  id: number;
  idProduto: number;
  nomeProduto: string;
  sabor: string | null;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

export interface PedidoResponse {
  id: number;
  numero: string;
  idCliente: number;
  nomeCliente: string;
  dataCadastro: string;
  status: EnumOption;
  formaPagamento: EnumOption;
  modalidadeFrete: EnumOption;
  parcelas: number;
  subtotal: number;
  desconto: number;
  valorFrete: number;
  valorTotal: number;
  entregaCep: string;
  entregaLogradouro: string;
  entregaNumero: string;
  entregaComplemento: string | null;
  entregaPontoReferencia?: string | null;
  entregaBairro: string;
  entregaCidade: string;
  entregaUf: string;
  codigoCupom?: string | null;
  percentualCupom?: number | null;
  descontoCupom?: number | null;
  planoClube?: string | null;
  percentualClube?: number | null;
  descontoClube?: number | null;
  motivoCancelamento?: string | null;
  dataCancelamento?: string | null;
  canceladoPor?: 'CLIENTE' | 'ADMIN' | null;
  podeCancelar?: boolean;
  itens: ItemPedidoResponse[];
}
