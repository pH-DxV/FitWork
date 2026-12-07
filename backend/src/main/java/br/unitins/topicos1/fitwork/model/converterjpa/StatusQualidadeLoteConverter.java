package br.unitins.topicos1.fitwork.model.converterjpa;

import br.unitins.topicos1.fitwork.model.StatusQualidadeLote;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class StatusQualidadeLoteConverter implements AttributeConverter<StatusQualidadeLote, Long> {

    @Override
    public Long convertToDatabaseColumn(StatusQualidadeLote status) {
        return status == null ? null : status.getId();
    }

    @Override
    public StatusQualidadeLote convertToEntityAttribute(Long id) {
        return StatusQualidadeLote.valueOf(id);
    }
}
