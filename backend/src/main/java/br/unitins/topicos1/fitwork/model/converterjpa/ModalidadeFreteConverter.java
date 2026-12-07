package br.unitins.topicos1.fitwork.model.converterjpa;

import br.unitins.topicos1.fitwork.model.ModalidadeFrete;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ModalidadeFreteConverter implements AttributeConverter<ModalidadeFrete, Long> {

    @Override
    public Long convertToDatabaseColumn(ModalidadeFrete modalidade) {
        return modalidade == null ? null : modalidade.getId();
    }

    @Override
    public ModalidadeFrete convertToEntityAttribute(Long id) {
        return ModalidadeFrete.valueOf(id);
    }
}
