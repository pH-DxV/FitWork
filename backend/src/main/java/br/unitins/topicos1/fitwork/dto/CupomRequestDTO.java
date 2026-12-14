package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import org.hibernate.validator.constraints.Length;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CupomRequestDTO(
    @NotBlank(message = "O código do cupom deve ser informado.")
    @Length(min = 3, max = 20, message = "O código do cupom deve conter entre 3 e 20 caracteres.")
    String codigo,

    @Length(max = 160, message = "A descrição deve conter no máximo 160 caracteres.")
    String descricao,

    @NotNull(message = "O percentual de desconto deve ser informado.")
    @DecimalMin(value = "1.00", message = "O percentual mínimo é 1%.")
    @DecimalMax(value = "50.00", message = "O percentual máximo é 50%.")
    BigDecimal percentualDesconto,

    @NotNull(message = "A data de início deve ser informada.")
    LocalDateTime dataInicio,

    @NotNull(message = "A data de fim deve ser informada.")
    LocalDateTime dataFim,

    @Min(value = 1, message = "O limite de usos deve ser ao menos 1.")
    Integer limiteUsosTotal,

    @DecimalMin(value = "0.00", message = "O valor mínimo não pode ser negativo.")
    BigDecimal valorMinimoPedido,

    @NotNull(message = "O campo ativo deve ser informado.")
    Boolean ativo,

    Long idParceiro
) {
}
