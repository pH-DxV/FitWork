package br.unitins.topicos1.fitwork.dto;

import br.unitins.topicos1.fitwork.model.Parceiro;

public record ParceiroPublicoDTO(
    Long id,
    String nome,
    String instagram,
    String urlInstagram,
    String categoria,
    String faixaSeguidores,
    String fotoUrl
) {
    public static ParceiroPublicoDTO valueOf(Parceiro p) {
        String handle = p.getInstagram() != null ? p.getInstagram().replace("@", "").trim() : "";
        return new ParceiroPublicoDTO(
                p.getId(),
                p.getNome(),
                "@" + handle,
                "https://instagram.com/" + handle,
                p.getCategoria(),
                p.getFaixaSeguidores(),
                p.getFotoUrl());
    }
}
