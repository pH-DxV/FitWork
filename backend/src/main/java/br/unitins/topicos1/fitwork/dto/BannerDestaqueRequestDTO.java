package br.unitins.topicos1.fitwork.dto;

import org.hibernate.validator.constraints.Length;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record BannerDestaqueRequestDTO(
    @NotBlank(message = "A etiqueta deve ser informada.")
    @Length(max = 60, message = "A etiqueta deve conter no máximo 60 caracteres.")
    String etiqueta,

    @NotBlank(message = "O título deve ser informado.")
    @Length(max = 120, message = "O título deve conter no máximo 120 caracteres.")
    String titulo,

    @Length(max = 240, message = "O subtítulo deve conter no máximo 240 caracteres.")
    String subtitulo,

    @NotBlank(message = "O texto do botão (CTA) deve ser informado.")
    @Length(max = 40, message = "O texto do botão deve conter no máximo 40 caracteres.")
    String ctaTexto,

    @NotBlank(message = "O tipo de destino deve ser informado.")
    @Pattern(
        regexp = "MAIS_VENDIDOS|PROMOCAO|KIT|CATEGORIA|OBJETIVO",
        message = "Tipo de destino inválido. Use MAIS_VENDIDOS, PROMOCAO, KIT, CATEGORIA ou OBJETIVO."
    )
    String tipoDestino,

    @Length(max = 120, message = "O parâmetro de destino deve conter no máximo 120 caracteres.")
    String parametroDestino,

    @Length(max = 500, message = "A URL da imagem deve conter no máximo 500 caracteres.")
    String imagemUrl,

    @NotNull(message = "A ordem deve ser informada.")
    @Min(value = 1, message = "A ordem deve ser maior ou igual a 1.")
    Integer ordem,

    @NotNull(message = "O campo ativo deve ser informado.")
    Boolean ativo
) {
}
