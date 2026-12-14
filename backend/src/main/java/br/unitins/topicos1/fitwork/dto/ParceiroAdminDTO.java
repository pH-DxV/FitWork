package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import br.unitins.topicos1.fitwork.model.Cupom;
import br.unitins.topicos1.fitwork.model.Parceiro;

public record ParceiroAdminDTO(
    Long id,
    String nome,
    String instagram,
    String urlInstagram,
    String categoria,
    String faixaSeguidores,
    String email,
    String whatsapp,
    String motivacao,
    String sugestaoCupom,
    String fotoUrl,
    String status,
    BigDecimal saldoCashback,
    Integer brindesEntregues,
    String observacaoAdmin,
    LocalDateTime dataCadastro,
    Long idCupom,
    String codigoCupom,
    BigDecimal percentualCupom,
    Integer usosCupom,
    boolean cupomAtivo,
    int metasDesbloqueadas,
    int proximaMetaVendas,
    List<Integer> marcosBrindes
) {
    private static final List<Integer> MARCOS = List.of(5, 15, 30);

    public static ParceiroAdminDTO valueOf(Parceiro p, Cupom cupom) {
        String handle = p.getInstagram() != null ? p.getInstagram().replace("@", "").trim() : "";
        int usos = (cupom != null && cupom.getUsosAtuais() != null) ? cupom.getUsosAtuais() : 0;
        int desbloqueadas = (int) MARCOS.stream().filter(m -> usos >= m).count();
        int proxima = MARCOS.stream().filter(m -> usos < m).findFirst().orElse(30);

        return new ParceiroAdminDTO(
                p.getId(),
                p.getNome(),
                "@" + handle,
                "https://instagram.com/" + handle,
                p.getCategoria(),
                p.getFaixaSeguidores(),
                p.getEmail(),
                p.getWhatsapp(),
                p.getMotivacao(),
                p.getSugestaoCupom(),
                p.getFotoUrl(),
                p.getStatus(),
                p.getSaldoCashback() != null ? p.getSaldoCashback() : BigDecimal.ZERO,
                p.getBrindesEntregues() != null ? p.getBrindesEntregues() : 0,
                p.getObservacaoAdmin(),
                p.getDataCadastro(),
                cupom != null ? cupom.getId() : null,
                cupom != null ? cupom.getCodigo() : null,
                cupom != null ? cupom.getPercentualDesconto() : null,
                usos,
                cupom != null && cupom.isAtivo(),
                desbloqueadas,
                proxima,
                MARCOS);
    }
}
