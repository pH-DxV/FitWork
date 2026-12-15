package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import br.unitins.topicos1.fitwork.model.FormaPagamento;
import br.unitins.topicos1.fitwork.model.ModalidadeFrete;
import br.unitins.topicos1.fitwork.model.StatusPedido;

public record PedidoResponseDTO(
    Long id,
    String numero,
    Long idCliente,
    String nomeCliente,
    LocalDateTime dataCadastro,
    StatusPedido status,
    FormaPagamento formaPagamento,
    ModalidadeFrete modalidadeFrete,
    Integer parcelas,
    BigDecimal subtotal,
    BigDecimal desconto,
    BigDecimal valorFrete,
    BigDecimal valorTotal,
    String entregaCep,
    String entregaLogradouro,
    String entregaNumero,
    String entregaComplemento,
    String entregaPontoReferencia,
    String entregaBairro,
    String entregaCidade,
    String entregaUf,
    String codigoCupom,
    BigDecimal percentualCupom,
    BigDecimal descontoCupom,
    String planoClube,
    BigDecimal percentualClube,
    BigDecimal descontoClube,
    String motivoCancelamento,
    LocalDateTime dataCancelamento,
    String canceladoPor,
    boolean podeCancelar,
    List<ItemPedidoResponseDTO> itens
) {
}
