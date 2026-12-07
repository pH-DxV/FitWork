package br.unitins.topicos1.fitwork.dto;

import jakarta.validation.constraints.NotNull;

public record PedidoStatusRequestDTO(
    @NotNull(message = "O status do pedido deve ser informado.")
    Long idStatus
) {
}
