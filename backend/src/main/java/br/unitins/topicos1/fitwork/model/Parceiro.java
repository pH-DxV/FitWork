package br.unitins.topicos1.fitwork.model;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "parceiro")
public class Parceiro extends DefaultEntity {

    @Column(length = 120, nullable = false)
    private String nome;

    @Column(length = 60, nullable = false)
    private String instagram;

    /** ATLETA | INFLUENCIADOR */
    @Column(length = 20, nullable = false)
    private String categoria;

    @Column(length = 40)
    private String faixaSeguidores;

    @Column(length = 120, nullable = false)
    private String email;

    @Column(length = 20)
    private String whatsapp;

    @Column(length = 1000)
    private String motivacao;

    @Column(length = 20)
    private String sugestaoCupom;

    @Column(length = 500)
    private String fotoUrl;

    /** PENDENTE | APROVADO | REJEITADO */
    @Column(length = 20, nullable = false)
    private String status = "PENDENTE";

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal saldoCashback = BigDecimal.ZERO;

    @Column(nullable = false)
    private Integer brindesEntregues = 0;

    @Column(length = 255)
    private String observacaoAdmin;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_cliente")
    private Cliente cliente;

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getInstagram() {
        return instagram;
    }

    public void setInstagram(String instagram) {
        this.instagram = instagram;
    }

    public String getCategoria() {
        return categoria;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public String getFaixaSeguidores() {
        return faixaSeguidores;
    }

    public void setFaixaSeguidores(String faixaSeguidores) {
        this.faixaSeguidores = faixaSeguidores;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getWhatsapp() {
        return whatsapp;
    }

    public void setWhatsapp(String whatsapp) {
        this.whatsapp = whatsapp;
    }

    public String getMotivacao() {
        return motivacao;
    }

    public void setMotivacao(String motivacao) {
        this.motivacao = motivacao;
    }

    public String getSugestaoCupom() {
        return sugestaoCupom;
    }

    public void setSugestaoCupom(String sugestaoCupom) {
        this.sugestaoCupom = sugestaoCupom;
    }

    public String getFotoUrl() {
        return fotoUrl;
    }

    public void setFotoUrl(String fotoUrl) {
        this.fotoUrl = fotoUrl;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public BigDecimal getSaldoCashback() {
        return saldoCashback;
    }

    public void setSaldoCashback(BigDecimal saldoCashback) {
        this.saldoCashback = saldoCashback;
    }

    public Integer getBrindesEntregues() {
        return brindesEntregues;
    }

    public void setBrindesEntregues(Integer brindesEntregues) {
        this.brindesEntregues = brindesEntregues;
    }

    public String getObservacaoAdmin() {
        return observacaoAdmin;
    }

    public void setObservacaoAdmin(String observacaoAdmin) {
        this.observacaoAdmin = observacaoAdmin;
    }

    public Cliente getCliente() {
        return cliente;
    }

    public void setCliente(Cliente cliente) {
        this.cliente = cliente;
    }
}
