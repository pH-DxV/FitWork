package br.unitins.topicos1.fitwork.model.converterjpa;

import br.unitins.topicos1.fitwork.model.StatusPedido;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class StatusPedidoConverter implements AttributeConverter<StatusPedido, Long> {

    @Override
    public Long convertToDatabaseColumn(StatusPedido status) {
        return status == null ? null : status.getId();
    }

    @Override
    public StatusPedido convertToEntityAttribute(Long id) {
        return StatusPedido.valueOf(id);
    }
}
