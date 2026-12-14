package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import br.unitins.topicos1.fitwork.model.Cupom;

public record CupomResponseDTO(
    Long id,
    String codigo,
    String descricao,
    BigDecimal percentualDesconto,
    LocalDateTime dataInicio,
    LocalDateTime dataFim,
    Integer limiteUsosTotal,
    Integer usosAtuais,
    BigDecimal valorMinimoPedido,
    boolean ativo,
    boolean vigente,
    Long idParceiro,
    String nomeParceiro,
    String instagramParceiro
) {
    public static CupomResponseDTO valueOf(Cupom c) {
        LocalDateTime agora = LocalDateTime.now();
        boolean dentroPrazo = c.getDataInicio() != null && c.getDataFim() != null
                && !agora.isBefore(c.getDataInicio()) && !agora.isAfter(c.getDataFim());
        boolean dentroLimite = c.getLimiteUsosTotal() == null
                || (c.getUsosAtuais() != null && c.getUsosAtuais() < c.getLimiteUsosTotal());
        return new CupomResponseDTO(
                c.getId(),
                c.getCodigo(),
                c.getDescricao(),
                c.getPercentualDesconto(),
                c.getDataInicio(),
                c.getDataFim(),
                c.getLimiteUsosTotal(),
                c.getUsosAtuais() != null ? c.getUsosAtuais() : 0,
                c.getValorMinimoPedido(),
                c.isAtivo(),
                c.isAtivo() && dentroPrazo && dentroLimite,
                c.getParceiro() != null ? c.getParceiro().getId() : null,
                c.getParceiro() != null ? c.getParceiro().getNome() : null,
                c.getParceiro() != null ? c.getParceiro().getInstagram() : null);
    }
}
