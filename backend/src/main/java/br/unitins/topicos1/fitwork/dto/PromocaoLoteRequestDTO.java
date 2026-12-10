package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;
import java.util.Set;

import org.hibernate.validator.constraints.Length;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotEmpty;

public record PromocaoLoteRequestDTO(
    @NotEmpty(message = "Selecione ao menos um produto.")
    Set<Long> idsProdutos,

    @DecimalMin(value = "0.00", message = "O desconto não pode ser negativo.")
    @DecimalMax(value = "90.00", message = "O desconto máximo permitido é 90%.")
    BigDecimal percentualDesconto,

    @Length(max = 80, message = "O nome da campanha deve conter no máximo 80 caracteres.")
    String nomePromocao
) {
}
