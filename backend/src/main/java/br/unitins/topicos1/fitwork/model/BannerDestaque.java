package br.unitins.topicos1.fitwork.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "banner_destaque")
public class BannerDestaque extends DefaultEntity {

    @Column(length = 60, nullable = false)
    private String etiqueta;

    @Column(length = 120, nullable = false)
    private String titulo;

    @Column(length = 240)
    private String subtitulo;

    @Column(length = 40, nullable = false)
    private String ctaTexto;

    /**
     * Tipo de destino ao clicar no banner:
     * MAIS_VENDIDOS | PROMOCAO | KIT | CATEGORIA | OBJETIVO
     */
    @Column(length = 30, nullable = false)
    private String tipoDestino;

    @Column(length = 120)
    private String parametroDestino;

    @Column(length = 500)
    private String imagemUrl;

    @Column(length = 255)
    private String imagemKey;

    @Column(length = 160)
    private String imagemNome;

    @Column(length = 80)
    private String imagemContentType;

    @Column(nullable = false)
    private Integer ordem = 1;

    @Column(nullable = false)
    private boolean ativo = true;

    public String getEtiqueta() {
        return etiqueta;
    }

    public void setEtiqueta(String etiqueta) {
        this.etiqueta = etiqueta;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getSubtitulo() {
        return subtitulo;
    }

    public void setSubtitulo(String subtitulo) {
        this.subtitulo = subtitulo;
    }

    public String getCtaTexto() {
        return ctaTexto;
    }

    public void setCtaTexto(String ctaTexto) {
        this.ctaTexto = ctaTexto;
    }

    public String getTipoDestino() {
        return tipoDestino;
    }

    public void setTipoDestino(String tipoDestino) {
        this.tipoDestino = tipoDestino;
    }

    public String getParametroDestino() {
        return parametroDestino;
    }

    public void setParametroDestino(String parametroDestino) {
        this.parametroDestino = parametroDestino;
    }

    public String getImagemUrl() {
        return imagemUrl;
    }

    public void setImagemUrl(String imagemUrl) {
        this.imagemUrl = imagemUrl;
    }

    public Integer getOrdem() {
        return ordem;
    }

    public void setOrdem(Integer ordem) {
        this.ordem = ordem;
    }

    public boolean isAtivo() {
        return ativo;
    }

    public void setAtivo(boolean ativo) {
        this.ativo = ativo;
    }

    public String getImagemKey() {
        return imagemKey;
    }

    public void setImagemKey(String imagemKey) {
        this.imagemKey = imagemKey;
    }

    public String getImagemNome() {
        return imagemNome;
    }

    public void setImagemNome(String imagemNome) {
        this.imagemNome = imagemNome;
    }

    public String getImagemContentType() {
        return imagemContentType;
    }

    public void setImagemContentType(String imagemContentType) {
        this.imagemContentType = imagemContentType;
    }
}
