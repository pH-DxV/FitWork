package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;

public record CupomValidacaoResponseDTO(
    String codigo,
    BigDecimal percentualDesconto,
    BigDecimal subtotalPromocional,
    BigDecimal descontoAdicionalCupom,
    BigDecimal subtotalFinal,
    boolean prevaleceuPromocaoExistente,
    String mensagem,
    String nomeParceiro
) {
}
