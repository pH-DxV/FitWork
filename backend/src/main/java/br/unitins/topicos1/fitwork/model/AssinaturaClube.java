package br.unitins.topicos1.fitwork.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "assinatura_clube")
public class AssinaturaClube extends DefaultEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_cliente", nullable = false)
    private Cliente cliente;

    /** START | PLUS | PRO | ELITE */
    @Column(length = 20, nullable = false)
    private String plano;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal valorMensal;

    /** ATIVA | PENDENTE | CANCELADA */
    @Column(length = 20, nullable = false)
    private String status = "ATIVA";

    @Column(nullable = false)
    private FormaPagamento formaPagamento;

    @Column(nullable = false)
    private LocalDateTime dataInicio;

    @Column
    private LocalDate proximaCobranca;

    @Column(length = 8, nullable = false)
    private String entregaCep;

    @Column(length = 120, nullable = false)
    private String entregaLogradouro;

    @Column(length = 10, nullable = false)
    private String entregaNumero;

    @Column(length = 60)
    private String entregaComplemento;

    @Column(length = 120)
    private String entregaPontoReferencia;

    @Column(length = 80, nullable = false)
    private String entregaBairro;

    @Column(length = 100, nullable = false)
    private String entregaCidade;

    @Column(length = 2, nullable = false)
    private String entregaUf;

    public Cliente getCliente() {
        return cliente;
    }

    public void setCliente(Cliente cliente) {
        this.cliente = cliente;
    }

    public String getPlano() {
        return plano;
    }

    public void setPlano(String plano) {
        this.plano = plano;
    }

    public BigDecimal getValorMensal() {
        return valorMensal;
    }

    public void setValorMensal(BigDecimal valorMensal) {
        this.valorMensal = valorMensal;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public FormaPagamento getFormaPagamento() {
        return formaPagamento;
    }

    public void setFormaPagamento(FormaPagamento formaPagamento) {
        this.formaPagamento = formaPagamento;
    }

    public LocalDateTime getDataInicio() {
        return dataInicio;
    }

    public void setDataInicio(LocalDateTime dataInicio) {
        this.dataInicio = dataInicio;
    }

    public LocalDate getProximaCobranca() {
        return proximaCobranca;
    }

    public void setProximaCobranca(LocalDate proximaCobranca) {
        this.proximaCobranca = proximaCobranca;
    }

    public String getEntregaCep() {
        return entregaCep;
    }

    public void setEntregaCep(String entregaCep) {
        this.entregaCep = entregaCep;
    }

    public String getEntregaLogradouro() {
        return entregaLogradouro;
    }

    public void setEntregaLogradouro(String entregaLogradouro) {
        this.entregaLogradouro = entregaLogradouro;
    }

    public String getEntregaNumero() {
        return entregaNumero;
    }

    public void setEntregaNumero(String entregaNumero) {
        this.entregaNumero = entregaNumero;
    }

    public String getEntregaComplemento() {
        return entregaComplemento;
    }

    public void setEntregaComplemento(String entregaComplemento) {
        this.entregaComplemento = entregaComplemento;
    }

    public String getEntregaPontoReferencia() {
        return entregaPontoReferencia;
    }

    public void setEntregaPontoReferencia(String entregaPontoReferencia) {
        this.entregaPontoReferencia = entregaPontoReferencia;
    }

    public String getEntregaBairro() {
        return entregaBairro;
    }

    public void setEntregaBairro(String entregaBairro) {
        this.entregaBairro = entregaBairro;
    }

    public String getEntregaCidade() {
        return entregaCidade;
    }

    public void setEntregaCidade(String entregaCidade) {
        this.entregaCidade = entregaCidade;
    }

    public String getEntregaUf() {
        return entregaUf;
    }

    public void setEntregaUf(String entregaUf) {
        this.entregaUf = entregaUf;
    }
}
