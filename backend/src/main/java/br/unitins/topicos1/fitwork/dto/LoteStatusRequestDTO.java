package br.unitins.topicos1.fitwork.dto;

import jakarta.validation.constraints.NotNull;

public record LoteStatusRequestDTO(
    @NotNull(message = "O status de qualidade deve ser informado.")
    Long idStatusQualidade
) {
}
