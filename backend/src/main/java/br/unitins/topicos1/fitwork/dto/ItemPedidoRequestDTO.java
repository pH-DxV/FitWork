package br.unitins.topicos1.fitwork.dto;

import org.hibernate.validator.constraints.Length;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ItemPedidoRequestDTO(
    @NotNull(message = "O produto deve ser informado.")
    @Positive(message = "O id do produto deve ser positivo.")
    Long idProduto,

    @Length(max = 80, message = "O sabor deve conter no máximo 80 caracteres.")
    String sabor,

    @NotNull(message = "A quantidade deve ser informada.")
    @Positive(message = "A quantidade deve ser maior que zero.")
    Integer quantidade
) {
}
