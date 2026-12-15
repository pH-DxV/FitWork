package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;
import java.util.List;

import br.unitins.topicos1.fitwork.model.PlanoClube;

public record PlanoClubeDTO(
    String id,
    String nome,
    String subtitulo,
    BigDecimal valorMensal,
    BigDecimal percentualDescontoLoja,
    boolean destaque,
    List<String> beneficios
) {
    public static PlanoClubeDTO valueOf(PlanoClube plano) {
        return new PlanoClubeDTO(
                plano.name(),
                plano.getNome(),
                plano.getSubtitulo(),
                plano.getValorMensal(),
                plano.getPercentualDescontoLoja(),
                plano.isDestaque(),
                plano.getBeneficios());
    }
}
