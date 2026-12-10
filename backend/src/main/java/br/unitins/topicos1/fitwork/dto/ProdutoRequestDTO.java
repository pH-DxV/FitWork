package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;
import java.util.Set;

import org.hibernate.validator.constraints.Length;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ProdutoRequestDTO(
    @NotBlank(message = "O nome do produto deve ser informado.")
    @Length(min = 2, max = 120, message = "O nome deve conter entre 2 e 120 caracteres.")
    String nome,

    @Length(max = 1000, message = "A descrição deve conter no máximo 1000 caracteres.")
    String descricao,

    @NotNull(message = "O preço deve ser informado.")
    @DecimalMin(value = "0.01", message = "O preço deve ser maior que zero.")
    @Digits(integer = 8, fraction = 2, message = "Use no máximo 2 casas decimais no preço.")
    BigDecimal preco,

    @NotNull(message = "O peso em gramas deve ser informado.")
    @Positive(message = "O peso deve ser maior que zero.")
    Integer pesoGramas,

    @NotNull(message = "O estoque deve ser informado.")
    @Min(value = 0, message = "O estoque não pode ser negativo.")
    Integer estoque,

    @NotNull(message = "O tipo de proteína deve ser informado.")
    Long idTipoProteina,

    @NotNull(message = "O campo ativo deve ser informado.")
    Boolean ativo,

    @NotNull(message = "A categoria deve ser informada.")
    Long idCategoria,

    @NotNull(message = "A marca deve ser informada.")
    Long idMarca,

    @NotNull(message = "O fornecedor deve ser informado.")
    Long idFornecedor,

    Set<Long> idsSabores,

    @jakarta.validation.constraints.DecimalMin(value = "0.00", message = "O desconto não pode ser negativo.")
    @jakarta.validation.constraints.DecimalMax(value = "90.00", message = "O desconto máximo permitido é 90%.")
    BigDecimal percentualDesconto,

    @Length(max = 80, message = "O nome da promoção deve conter no máximo 80 caracteres.")
    String nomePromocao
) {
    public ProdutoRequestDTO(
            String nome,
            String descricao,
            BigDecimal preco,
            Integer pesoGramas,
            Integer estoque,
            Long idTipoProteina,
            Boolean ativo,
            Long idCategoria,
            Long idMarca,
            Long idFornecedor,
            Set<Long> idsSabores) {
        this(nome, descricao, preco, pesoGramas, estoque, idTipoProteina, ativo,
                idCategoria, idMarca, idFornecedor, idsSabores, null, null);
    }
}
