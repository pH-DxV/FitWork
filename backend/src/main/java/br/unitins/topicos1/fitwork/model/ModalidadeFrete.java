package br.unitins.topicos1.fitwork.model;

import java.util.Objects;

import com.fasterxml.jackson.annotation.JsonFormat;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum ModalidadeFrete {
    RODONAVES(1L, "Rodonaves (Padrão)"),
    GOLLOG(2L, "Gollog (Expresso)");

    private final Long id;
    private final String nome;

    ModalidadeFrete(Long id, String nome) {
        this.id = id;
        this.nome = nome;
    }

    public Long getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public static ModalidadeFrete valueOf(Long id) {
        if (id == null) {
            return null;
        }
        for (ModalidadeFrete modalidade : ModalidadeFrete.values()) {
            if (Objects.equals(modalidade.getId(), id)) {
                return modalidade;
            }
        }
        return null;
    }
}
