package br.unitins.topicos1.fitwork.model.converterjpa;

import br.unitins.topicos1.fitwork.model.FormaPagamento;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class FormaPagamentoConverter implements AttributeConverter<FormaPagamento, Long> {

    @Override
    public Long convertToDatabaseColumn(FormaPagamento forma) {
        return forma == null ? null : forma.getId();
    }

    @Override
    public FormaPagamento convertToEntityAttribute(Long id) {
        return FormaPagamento.valueOf(id);
    }
}
