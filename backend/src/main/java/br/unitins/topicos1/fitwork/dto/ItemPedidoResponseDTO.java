package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;

public record ItemPedidoResponseDTO(
    Long id,
    Long idProduto,
    String nomeProduto,
    String sabor,
    Integer quantidade,
    BigDecimal precoUnitario,
    BigDecimal subtotal
) {
}
