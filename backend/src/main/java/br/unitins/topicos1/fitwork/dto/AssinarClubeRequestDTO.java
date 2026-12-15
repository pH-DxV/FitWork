package br.unitins.topicos1.fitwork.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record AssinarClubeRequestDTO(
    @NotBlank(message = "Selecione o plano desejado.")
    @Pattern(regexp = "START|PLUS|PRO|ELITE", message = "Plano inválido.")
    String plano,

    @NotNull(message = "Selecione a forma de pagamento.")
    Long idFormaPagamento,

    @NotNull(message = "Informe o endereço de entrega dos benefícios mensais.")
    @Valid
    EnderecoRequestDTO enderecoEntrega
) {
}
