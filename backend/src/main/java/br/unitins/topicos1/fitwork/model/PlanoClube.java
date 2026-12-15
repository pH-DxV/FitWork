package br.unitins.topicos1.fitwork.model;

import java.math.BigDecimal;
import java.util.List;

/**
 * Planos do Clube FitWork. Fonte única de nome, preço e benefícios.
 * Os benefícios aplicados nas compras da loja (desconto e frete) são calculados
 * no backend pelo PedidoServiceImpl a partir destes valores.
 */
public enum PlanoClube {

    START("FitWork Start", "Start", "Essencial para começar sua rotina proteica",
            new BigDecimal("59.90"), new BigDecimal("5"), null, false, false,
            List.of(
                    "2 barras proteicas artesanais todo mês",
                    "5% OFF em todas as compras na loja",
                    "Guia digital mensal de receitas proteicas")),

    PLUS("FitWork Plus", "Plus", "Equilíbrio ideal entre snacks e economia",
            new BigDecimal("99.90"), new BigDecimal("10"), new BigDecimal("120.00"), false, true,
            List.of(
                    "4 barras proteicas + 2 sachês de Whey Isolado todo mês",
                    "10% OFF em todas as compras na loja",
                    "Frete padrão grátis em compras a partir de R$ 120,00",
                    "Guia digital mensal de receitas e periodização")),

    PRO("FitWork Pro", "Pro", "O preferido dos atletas de alta frequência",
            new BigDecimal("119.90"), new BigDecimal("15"), BigDecimal.ZERO, false, false,
            List.of(
                    "6 barras proteicas + Creatina 150g todo mês",
                    "15% OFF em todas as compras na loja",
                    "Frete padrão grátis em todas as compras",
                    "Brinde exclusivo trimestral (coqueteleira ou acessório)")),

    ELITE("FitWork Elite", "Elite", "Performance completa e benefícios máximos",
            new BigDecimal("169.90"), new BigDecimal("20"), BigDecimal.ZERO, true, false,
            List.of(
                    "Box completa: Whey 900g + 6 snacks + sachês pré-treino",
                    "20% OFF em todas as compras na loja",
                    "Frete grátis em todas as compras, inclusive o expresso",
                    "Brinde premium mensal colecionável FitWork"));

    private final String rotulo;
    private final String nome;
    private final String subtitulo;
    private final BigDecimal valorMensal;
    private final BigDecimal percentualDescontoLoja;
    /** Valor mínimo para frete padrão grátis; null = regra normal da loja; ZERO = sempre grátis. */
    private final BigDecimal freteGratisAPartir;
    private final boolean freteExpressoGratis;
    private final boolean destaque;
    private final List<String> beneficios;

    PlanoClube(String rotulo, String nome, String subtitulo, BigDecimal valorMensal,
            BigDecimal percentualDescontoLoja, BigDecimal freteGratisAPartir, boolean freteExpressoGratis,
            boolean destaque, List<String> beneficios) {
        this.rotulo = rotulo;
        this.nome = nome;
        this.subtitulo = subtitulo;
        this.valorMensal = valorMensal;
        this.percentualDescontoLoja = percentualDescontoLoja;
        this.freteGratisAPartir = freteGratisAPartir;
        this.freteExpressoGratis = freteExpressoGratis;
        this.destaque = destaque;
        this.beneficios = beneficios;
    }

    public static PlanoClube porCodigo(String codigo) {
        if (codigo == null) {
            return null;
        }
        for (PlanoClube p : values()) {
            if (p.name().equalsIgnoreCase(codigo.trim())) {
                return p;
            }
        }
        return null;
    }

    public String getRotulo() {
        return rotulo;
    }

    public String getNome() {
        return nome;
    }

    public String getSubtitulo() {
        return subtitulo;
    }

    public BigDecimal getValorMensal() {
        return valorMensal;
    }

    public BigDecimal getPercentualDescontoLoja() {
        return percentualDescontoLoja;
    }

    public BigDecimal getFreteGratisAPartir() {
        return freteGratisAPartir;
    }

    public boolean isFreteExpressoGratis() {
        return freteExpressoGratis;
    }

    public boolean isDestaque() {
        return destaque;
    }

    public List<String> getBeneficios() {
        return beneficios;
    }
}
