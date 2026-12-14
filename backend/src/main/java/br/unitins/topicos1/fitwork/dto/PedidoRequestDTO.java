package br.unitins.topicos1.fitwork.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record PedidoRequestDTO(
    @NotEmpty(message = "O pedido deve conter ao menos um item.")
    @Valid
    List<ItemPedidoRequestDTO> itens,

    @NotNull(message = "O endereço de entrega deve ser informado.")
    @Valid
    EnderecoRequestDTO enderecoEntrega,

    @NotNull(message = "A forma de pagamento deve ser informada.")
    Long idFormaPagamento,

    @NotNull(message = "A modalidade de frete deve ser informada.")
    Long idModalidadeFrete,

    @Min(value = 1, message = "O número de parcelas deve ser no mínimo 1.")
    @Max(value = 12, message = "O número de parcelas deve ser no máximo 12.")
    Integer parcelas,

    @org.hibernate.validator.constraints.Length(max = 20, message = "O código do cupom deve conter no máximo 20 caracteres.")
    String codigoCupom
) {
    public PedidoRequestDTO(
            List<ItemPedidoRequestDTO> itens,
            EnderecoRequestDTO enderecoEntrega,
            Long idFormaPagamento,
            Long idModalidadeFrete,
            Integer parcelas) {
        this(itens, enderecoEntrega, idFormaPagamento, idModalidadeFrete, parcelas, null);
    }
}
