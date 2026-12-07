package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.hibernate.validator.constraints.Length;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record LoteRequestDTO(
    @NotNull(message = "O produto deve ser informado.")
    @Positive(message = "O id do produto deve ser positivo.")
    Long idProduto,

    @Positive(message = "O id do fornecedor deve ser positivo.")
    Long idFornecedor,

    @Positive(message = "O id do sabor deve ser positivo.")
    Long idSabor,

    @NotBlank(message = "O código do lote deve ser informado.")
    @Length(min = 3, max = 40, message = "O código do lote deve conter entre 3 e 40 caracteres.")
    String codigoLote,

    @NotBlank(message = "A nota fiscal deve ser informada.")
    @Length(min = 3, max = 30, message = "A nota fiscal deve conter entre 3 e 30 caracteres.")
    String notaFiscal,

    @NotNull(message = "A data de fabricação deve ser informada.")
    LocalDate dataFabricacao,

    @NotNull(message = "A data de validade deve ser informada.")
    LocalDate dataValidade,

    @NotNull(message = "A quantidade de entrada deve ser informada.")
    @Positive(message = "A quantidade de entrada deve ser maior que zero.")
    Integer quantidadeEntrada,

    @NotNull(message = "O custo unitário deve ser informado.")
    @DecimalMin(value = "0.01", message = "O custo unitário deve ser maior que zero.")
    @Digits(integer = 8, fraction = 2, message = "O custo unitário deve ter no máximo 8 dígitos inteiros e 2 casas decimais.")
    BigDecimal custoUnitario,

    boolean laudoHplcAprovado
) {
}
