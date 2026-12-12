package br.unitins.topicos1.fitwork.dto;

import br.unitins.topicos1.fitwork.model.AvisoSeparador;

public record AvisoSeparadorResponseDTO(
    Long id,
    String texto,
    String linkDestino,
    Integer ordem,
    boolean ativo
) {
    public static AvisoSeparadorResponseDTO valueOf(AvisoSeparador aviso) {
        return new AvisoSeparadorResponseDTO(
            aviso.getId(),
            aviso.getTexto(),
            aviso.getLinkDestino(),
            aviso.getOrdem(),
            aviso.isAtivo()
        );
    }
}
