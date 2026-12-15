package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import br.unitins.topicos1.fitwork.model.AssinaturaClube;
import br.unitins.topicos1.fitwork.model.FormaPagamento;
import br.unitins.topicos1.fitwork.model.PlanoClube;

public record AssinaturaClubeResponseDTO(
    Long id,
    String plano,
    String nomePlano,
    BigDecimal valorMensal,
    BigDecimal percentualDescontoLoja,
    BigDecimal freteGratisAPartir,
    boolean freteExpressoGratis,
    String status,
    FormaPagamento formaPagamento,
    LocalDateTime dataInicio,
    LocalDate proximaCobranca,
    String entregaCep,
    String entregaLogradouro,
    String entregaNumero,
    String entregaComplemento,
    String entregaPontoReferencia,
    String entregaBairro,
    String entregaCidade,
    String entregaUf
) {
    public static AssinaturaClubeResponseDTO valueOf(AssinaturaClube a) {
        PlanoClube plano = PlanoClube.porCodigo(a.getPlano());
        return new AssinaturaClubeResponseDTO(
                a.getId(),
                a.getPlano(),
                plano != null ? plano.getRotulo() : "Clube FitWork",
                a.getValorMensal(),
                plano != null ? plano.getPercentualDescontoLoja() : BigDecimal.ZERO,
                plano != null ? plano.getFreteGratisAPartir() : null,
                plano != null && plano.isFreteExpressoGratis(),
                a.getStatus(),
                a.getFormaPagamento(),
                a.getDataInicio(),
                a.getProximaCobranca(),
                a.getEntregaCep(),
                a.getEntregaLogradouro(),
                a.getEntregaNumero(),
                a.getEntregaComplemento(),
                a.getEntregaPontoReferencia(),
                a.getEntregaBairro(),
                a.getEntregaCidade(),
                a.getEntregaUf());
    }
}
