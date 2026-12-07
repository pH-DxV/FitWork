package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import br.unitins.topicos1.fitwork.model.StatusQualidadeLote;

public record LoteResponseDTO(
    Long id,
    Long idProduto,
    String nomeProduto,
    Integer estoqueProduto,
    Long idFornecedor,
    String nomeFornecedor,
    Long idSabor,
    String nomeSabor,
    String codigoLote,
    String notaFiscal,
    LocalDate dataFabricacao,
    LocalDate dataValidade,
    long diasParaVencer,
    Integer quantidadeInicial,
    Integer quantidadeAtual,
    BigDecimal custoUnitario,
    boolean laudoHplcAprovado,
    StatusQualidadeLote statusQualidade
) {
}
