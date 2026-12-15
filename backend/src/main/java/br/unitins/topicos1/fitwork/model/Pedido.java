package br.unitins.topicos1.fitwork.model;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.hibernate.annotations.BatchSize;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;

@Entity
public class Pedido extends DefaultEntity {

    @Column(length = 32, nullable = false, unique = true)
    private String numero;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_cliente", nullable = false)
    private Cliente cliente;

    @Column(nullable = false)
    private StatusPedido status;

    @Column(nullable = false)
    private FormaPagamento formaPagamento;

    @Column(nullable = false)
    private ModalidadeFrete modalidadeFrete;

    @Column(nullable = false)
    private Integer parcelas = 1;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal desconto;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal valorFrete;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal valorTotal;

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

    @Column(length = 20)
    private String codigoCupom;

    @Column(precision = 5, scale = 2)
    private BigDecimal percentualCupom;

    @Column(precision = 10, scale = 2)
    private BigDecimal descontoCupom;

    @Column(precision = 10, scale = 2)
    private BigDecimal comissaoParceiro;

    @Column(length = 20)
    private String planoClube;

    @Column(precision = 5, scale = 2)
    private BigDecimal percentualClube;

    @Column(precision = 10, scale = 2)
    private BigDecimal descontoClube;

    @Column(length = 255)
    private String motivoCancelamento;

    @Column
    private java.time.LocalDateTime dataCancelamento;

    @Column(length = 20)
    private String canceladoPor;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    @BatchSize(size = 25)
    private List<ItemPedido> itens = new ArrayList<>();

    public String getNumero() {
        return numero;
    }

    public void setNumero(String numero) {
        this.numero = numero;
    }

    public Cliente getCliente() {
        return cliente;
    }

    public void setCliente(Cliente cliente) {
        this.cliente = cliente;
    }

    public StatusPedido getStatus() {
        return status;
    }

    public void setStatus(StatusPedido status) {
        this.status = status;
    }

    public FormaPagamento getFormaPagamento() {
        return formaPagamento;
    }

    public void setFormaPagamento(FormaPagamento formaPagamento) {
        this.formaPagamento = formaPagamento;
    }

    public ModalidadeFrete getModalidadeFrete() {
        return modalidadeFrete;
    }

    public void setModalidadeFrete(ModalidadeFrete modalidadeFrete) {
        this.modalidadeFrete = modalidadeFrete;
    }

    public Integer getParcelas() {
        return parcelas;
    }

    public void setParcelas(Integer parcelas) {
        this.parcelas = parcelas;
    }

    public BigDecimal getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(BigDecimal subtotal) {
        this.subtotal = subtotal;
    }

    public BigDecimal getDesconto() {
        return desconto;
    }

    public void setDesconto(BigDecimal desconto) {
        this.desconto = desconto;
    }

    public BigDecimal getValorFrete() {
        return valorFrete;
    }

    public void setValorFrete(BigDecimal valorFrete) {
        this.valorFrete = valorFrete;
    }

    public BigDecimal getValorTotal() {
        return valorTotal;
    }

    public void setValorTotal(BigDecimal valorTotal) {
        this.valorTotal = valorTotal;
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

    public String getEntregaPontoReferencia() {
        return entregaPontoReferencia;
    }

    public void setEntregaPontoReferencia(String entregaPontoReferencia) {
        this.entregaPontoReferencia = entregaPontoReferencia;
    }

    public String getCodigoCupom() {
        return codigoCupom;
    }

    public void setCodigoCupom(String codigoCupom) {
        this.codigoCupom = codigoCupom;
    }

    public BigDecimal getPercentualCupom() {
        return percentualCupom;
    }

    public void setPercentualCupom(BigDecimal percentualCupom) {
        this.percentualCupom = percentualCupom;
    }

    public BigDecimal getDescontoCupom() {
        return descontoCupom;
    }

    public void setDescontoCupom(BigDecimal descontoCupom) {
        this.descontoCupom = descontoCupom;
    }

    public BigDecimal getComissaoParceiro() {
        return comissaoParceiro;
    }

    public void setComissaoParceiro(BigDecimal comissaoParceiro) {
        this.comissaoParceiro = comissaoParceiro;
    }

    public String getPlanoClube() {
        return planoClube;
    }

    public void setPlanoClube(String planoClube) {
        this.planoClube = planoClube;
    }

    public BigDecimal getPercentualClube() {
        return percentualClube;
    }

    public void setPercentualClube(BigDecimal percentualClube) {
        this.percentualClube = percentualClube;
    }

    public BigDecimal getDescontoClube() {
        return descontoClube;
    }

    public void setDescontoClube(BigDecimal descontoClube) {
        this.descontoClube = descontoClube;
    }

    public String getMotivoCancelamento() {
        return motivoCancelamento;
    }

    public void setMotivoCancelamento(String motivoCancelamento) {
        this.motivoCancelamento = motivoCancelamento;
    }

    public java.time.LocalDateTime getDataCancelamento() {
        return dataCancelamento;
    }

    public void setDataCancelamento(java.time.LocalDateTime dataCancelamento) {
        this.dataCancelamento = dataCancelamento;
    }

    public String getCanceladoPor() {
        return canceladoPor;
    }

    public void setCanceladoPor(String canceladoPor) {
        this.canceladoPor = canceladoPor;
    }

    public List<ItemPedido> getItens() {
        return itens;
    }

    public void setItens(List<ItemPedido> itens) {
        this.itens.clear();
        if (itens != null) {
            itens.forEach(item -> item.setPedido(this));
            this.itens.addAll(itens);
        }
    }
}
