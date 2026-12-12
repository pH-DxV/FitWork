package br.unitins.topicos1.fitwork.dto;

import org.hibernate.validator.constraints.Length;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AvisoSeparadorRequestDTO(
    @NotBlank(message = "O texto do aviso deve ser informado.")
    @Length(max = 90, message = "O texto do aviso deve conter no máximo 90 caracteres.")
    String texto,

    @Length(max = 240, message = "O link de destino deve conter no máximo 240 caracteres.")
    String linkDestino,

    @NotNull(message = "A ordem deve ser informada.")
    @Min(value = 1, message = "A ordem deve ser maior ou igual a 1.")
    Integer ordem,

    @NotNull(message = "O campo ativo deve ser informado.")
    Boolean ativo
) {
}
