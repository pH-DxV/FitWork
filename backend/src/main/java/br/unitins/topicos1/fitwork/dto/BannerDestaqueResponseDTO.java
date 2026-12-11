package br.unitins.topicos1.fitwork.dto;

import br.unitins.topicos1.fitwork.model.BannerDestaque;

public record BannerDestaqueResponseDTO(
    Long id,
    String etiqueta,
    String titulo,
    String subtitulo,
    String ctaTexto,
    String tipoDestino,
    String parametroDestino,
    String imagemUrl,
    Integer ordem,
    boolean ativo
) {
    public static BannerDestaqueResponseDTO valueOf(BannerDestaque banner) {
        return new BannerDestaqueResponseDTO(
            banner.getId(),
            banner.getEtiqueta(),
            banner.getTitulo(),
            banner.getSubtitulo(),
            banner.getCtaTexto(),
            banner.getTipoDestino(),
            banner.getParametroDestino(),
            banner.getImagemUrl(),
            banner.getOrdem(),
            banner.isAtivo()
        );
    }
}
