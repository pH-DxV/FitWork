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
    String nomeImagem,
    Integer ordem,
    boolean ativo
) {
    public static BannerDestaqueResponseDTO valueOf(BannerDestaque banner) {
        String urlEfetiva = (banner.getImagemKey() != null && !banner.getImagemKey().isBlank())
                ? "/banners/" + banner.getId() + "/imagem"
                : banner.getImagemUrl();
        return new BannerDestaqueResponseDTO(
            banner.getId(),
            banner.getEtiqueta(),
            banner.getTitulo(),
            banner.getSubtitulo(),
            banner.getCtaTexto(),
            banner.getTipoDestino(),
            banner.getParametroDestino(),
            urlEfetiva,
            banner.getImagemNome(),
            banner.getOrdem(),
            banner.isAtivo()
        );
    }
}
