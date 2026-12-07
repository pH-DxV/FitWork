package br.unitins.topicos1.fitwork.model;

import java.util.Objects;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum FormaPagamento {
    PIX(1L, "Pix"),
    CARTAO_CREDITO(2L, "Cartão de Crédito"),
    BOLETO(3L, "Boleto Bancário");

    private final Long id;
    private final String nome;

    FormaPagamento(Long id, String nome) {
        this.id = id;
        this.nome = nome;
    }

    public Long getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public static FormaPagamento valueOf(Long id) {
        if (id == null) {
            return null;
        }
        for (FormaPagamento forma : FormaPagamento.values()) {
            if (Objects.equals(forma.getId(), id)) {
                return forma;
            }
        }
        return null;
    }
}
