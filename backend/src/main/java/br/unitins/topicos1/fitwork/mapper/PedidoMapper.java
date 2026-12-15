package br.unitins.topicos1.fitwork.mapper;

import java.util.List;

import br.unitins.topicos1.fitwork.dto.ItemPedidoResponseDTO;
import br.unitins.topicos1.fitwork.dto.PedidoResponseDTO;
import br.unitins.topicos1.fitwork.model.ItemPedido;
import br.unitins.topicos1.fitwork.model.Pedido;
import br.unitins.topicos1.fitwork.model.StatusPedido;

public final class PedidoMapper {

    private PedidoMapper() {
    }

    public static PedidoResponseDTO toResponse(Pedido pedido) {
        if (pedido == null) {
            return null;
        }
        List<ItemPedidoResponseDTO> itens = pedido.getItens().stream()
                .map(PedidoMapper::toItemResponse)
                .toList();

        return new PedidoResponseDTO(
                pedido.getId(),
                pedido.getNumero(),
                pedido.getCliente().getId(),
                pedido.getCliente().getPessoa().getNome(),
                pedido.getDataCadastro(),
                pedido.getStatus(),
                pedido.getFormaPagamento(),
                pedido.getModalidadeFrete(),
                pedido.getParcelas(),
                pedido.getSubtotal(),
                pedido.getDesconto(),
                pedido.getValorFrete(),
                pedido.getValorTotal(),
                pedido.getEntregaCep(),
                pedido.getEntregaLogradouro(),
                pedido.getEntregaNumero(),
                pedido.getEntregaComplemento(),
                pedido.getEntregaPontoReferencia(),
                pedido.getEntregaBairro(),
                pedido.getEntregaCidade(),
                pedido.getEntregaUf(),
                pedido.getCodigoCupom(),
                pedido.getPercentualCupom(),
                pedido.getDescontoCupom(),
                pedido.getPlanoClube(),
                pedido.getPercentualClube(),
                pedido.getDescontoClube(),
                pedido.getMotivoCancelamento(),
                pedido.getDataCancelamento(),
                pedido.getCanceladoPor(),
                pedido.getStatus() == StatusPedido.AGUARDANDO_PAGAMENTO || pedido.getStatus() == StatusPedido.PAGO,
                itens);
    }

    public static ItemPedidoResponseDTO toItemResponse(ItemPedido item) {
        if (item == null) {
            return null;
        }
        return new ItemPedidoResponseDTO(
                item.getId(),
                item.getProduto().getId(),
                item.getProduto().getNome(),
                item.getSabor(),
                item.getQuantidade(),
                item.getPrecoUnitario(),
                item.getSubtotal());
    }
}
