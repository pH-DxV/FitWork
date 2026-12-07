export interface StatusQualidadeLoteOption {
  id: number;
  nome: string;
}

export interface LoteRequest {
  idProduto: number;
  idFornecedor: number | null;
  idSabor: number | null;
  codigoLote: string;
  notaFiscal: string;
  dataFabricacao: string;
  dataValidade: string;
  quantidadeEntrada: number;
  custoUnitario: number;
  laudoHplcAprovado: boolean;
}

export interface LoteResponse {
  id: number;
  idProduto: number;
  nomeProduto: string;
  estoqueProduto: number;
  idFornecedor: number | null;
  nomeFornecedor: string | null;
  idSabor: number | null;
  nomeSabor: string | null;
  codigoLote: string;
  notaFiscal: string;
  dataFabricacao: string;
  dataValidade: string;
  diasParaVencer: number;
  quantidadeInicial: number;
  quantidadeAtual: number;
  custoUnitario: number;
  laudoHplcAprovado: boolean;
  statusQualidade: StatusQualidadeLoteOption;
}
