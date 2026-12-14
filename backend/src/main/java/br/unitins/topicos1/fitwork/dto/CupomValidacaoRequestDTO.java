package br.unitins.topicos1.fitwork.dto;

import java.util.List;

import org.hibernate.validator.constraints.Length;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record CupomValidacaoRequestDTO(
    @NotBlank(message = "Informe o código do cupom.")
    @Length(max = 20, message = "O código do cupom deve conter no máximo 20 caracteres.")
    String codigo,

    @NotEmpty(message = "Informe os itens do carrinho para validar o cupom.")
    List<@Valid ItemCupomDTO> itens
) {
    public record ItemCupomDTO(
        @NotNull Long idProduto,
        @NotNull @Min(1) Integer quantidade
    ) {
    }
}
