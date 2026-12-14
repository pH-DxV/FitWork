package br.unitins.topicos1.fitwork.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "cupom")
public class Cupom extends DefaultEntity {

    @Column(length = 20, nullable = false, unique = true)
    private String codigo;

    @Column(length = 160)
    private String descricao;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal percentualDesconto;

    @Column(nullable = false)
    private LocalDateTime dataInicio;

    @Column(nullable = false)
    private LocalDateTime dataFim;

    @Column
    private Integer limiteUsosTotal;

    @Column(nullable = false)
    private Integer usosAtuais = 0;

    @Column(precision = 10, scale = 2)
    private BigDecimal valorMinimoPedido;

    @Column(nullable = false)
    private boolean ativo = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_parceiro")
    private Parceiro parceiro;

    public String getCodigo() {
        return codigo;
    }

    public void setCodigo(String codigo) {
        this.codigo = codigo;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public BigDecimal getPercentualDesconto() {
        return percentualDesconto;
    }

    public void setPercentualDesconto(BigDecimal percentualDesconto) {
        this.percentualDesconto = percentualDesconto;
    }

    public LocalDateTime getDataInicio() {
        return dataInicio;
    }

    public void setDataInicio(LocalDateTime dataInicio) {
        this.dataInicio = dataInicio;
    }

    public LocalDateTime getDataFim() {
        return dataFim;
    }

    public void setDataFim(LocalDateTime dataFim) {
        this.dataFim = dataFim;
    }

    public Integer getLimiteUsosTotal() {
        return limiteUsosTotal;
    }

    public void setLimiteUsosTotal(Integer limiteUsosTotal) {
        this.limiteUsosTotal = limiteUsosTotal;
    }

    public Integer getUsosAtuais() {
        return usosAtuais;
    }

    public void setUsosAtuais(Integer usosAtuais) {
        this.usosAtuais = usosAtuais;
    }

    public BigDecimal getValorMinimoPedido() {
        return valorMinimoPedido;
    }

    public void setValorMinimoPedido(BigDecimal valorMinimoPedido) {
        this.valorMinimoPedido = valorMinimoPedido;
    }

    public boolean isAtivo() {
        return ativo;
    }

    public void setAtivo(boolean ativo) {
        this.ativo = ativo;
    }

    public Parceiro getParceiro() {
        return parceiro;
    }

    public void setParceiro(Parceiro parceiro) {
        this.parceiro = parceiro;
    }
}
