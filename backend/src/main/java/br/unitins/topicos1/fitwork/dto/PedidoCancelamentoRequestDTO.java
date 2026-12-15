package br.unitins.topicos1.fitwork.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PedidoCancelamentoRequestDTO(
    @NotBlank(message = "Informe o motivo do cancelamento.")
    @Size(max = 200, message = "O motivo deve ter no máximo 200 caracteres.")
    String motivo
) {
}
