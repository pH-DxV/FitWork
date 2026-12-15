package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;

import br.unitins.topicos1.fitwork.model.Cupom;
import br.unitins.topicos1.fitwork.model.Parceiro;

public record ParceiroPublicoDTO(
    Long id,
    String nome,
    String instagram,
    String urlInstagram,
    String categoria,
    String faixaSeguidores,
    String fotoUrl,
    String codigoCupom,
    BigDecimal percentualCupom
) {
    public static ParceiroPublicoDTO valueOf(Parceiro p) {
        return valueOf(p, null);
    }

    public static ParceiroPublicoDTO valueOf(Parceiro p, Cupom cupom) {
        String handle = p.getInstagram() != null ? p.getInstagram().replace("@", "").trim() : "";
        boolean cupomValido = cupom != null && cupom.isAtivo();
        return new ParceiroPublicoDTO(
                p.getId(),
                p.getNome(),
                "@" + handle,
                "https://instagram.com/" + handle,
                p.getCategoria(),
                p.getFaixaSeguidores(),
                p.getFotoUrl(),
                cupomValido ? cupom.getCodigo() : null,
                cupomValido ? cupom.getPercentualDesconto() : null);
    }
}
