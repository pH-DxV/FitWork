package br.unitins.topicos1.fitwork.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import br.unitins.topicos1.fitwork.dto.CupomRequestDTO;
import br.unitins.topicos1.fitwork.dto.CupomResponseDTO;
import br.unitins.topicos1.fitwork.dto.CupomValidacaoRequestDTO;
import br.unitins.topicos1.fitwork.dto.CupomValidacaoResponseDTO;
import br.unitins.topicos1.fitwork.exception.ResourceNotFoundException;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.model.Cupom;
import br.unitins.topicos1.fitwork.model.Parceiro;
import br.unitins.topicos1.fitwork.model.Produto;
import br.unitins.topicos1.fitwork.repository.CupomRepository;
import br.unitins.topicos1.fitwork.repository.ParceiroRepository;
import br.unitins.topicos1.fitwork.repository.ProdutoRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;

@ApplicationScoped
public class CupomService {

    public static final BigDecimal TAXA_CASHBACK_PARCEIRO = new BigDecimal("0.05");
    private static final BigDecimal CEM = new BigDecimal("100");

    @Inject
    CupomRepository cupomRepository;

    @Inject
    ParceiroRepository parceiroRepository;

    @Inject
    ProdutoRepository produtoRepository;

    public record CalculoCupom(
        Cupom cupom,
        BigDecimal subtotalPromocional,
        BigDecimal descontoAdicionalCupom,
        BigDecimal subtotalFinal,
        boolean prevaleceuPromocaoExistente
    ) {
    }

    public static String normalizarCodigo(String bruto) {
        if (bruto == null) {
            return null;
        }
        String semAcento = Normalizer.normalize(bruto.trim(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");
        String limpo = semAcento.replaceAll("\\s+", "").toUpperCase();
        return limpo.isEmpty() ? null : limpo;
    }

    @Transactional
    public List<CupomResponseDTO> listarTodos() {
        return cupomRepository.listarOrdenados().stream()
                .map(CupomResponseDTO::valueOf)
                .toList();
    }

    @Transactional
    public CupomResponseDTO buscarPorId(Long id) {
        return CupomResponseDTO.valueOf(buscarOuFalhar(id));
    }

    @Transactional
    public CupomResponseDTO criar(CupomRequestDTO dto) {
        Cupom cupom = new Cupom();
        aplicarDados(cupom, dto, null);
        cupomRepository.persist(cupom);
        return CupomResponseDTO.valueOf(cupom);
    }

    @Transactional
    public CupomResponseDTO atualizar(Long id, CupomRequestDTO dto) {
        Cupom cupom = buscarOuFalhar(id);
        aplicarDados(cupom, dto, id);
        return CupomResponseDTO.valueOf(cupom);
    }

    @Transactional
    public void excluir(Long id) {
        Cupom cupom = buscarOuFalhar(id);
        cupomRepository.delete(cupom);
    }

    @Transactional
    public String sugerirCodigoUnico(String nomeBase, int percentual, Long excetoCupomId) {
        String baseTexto = nomeBase == null ? "FITWORK" : nomeBase;
        String ascii = Normalizer.normalize(baseTexto, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .replaceAll("[^A-Za-z0-9]", "")
                .toUpperCase();
        if (ascii.isEmpty()) {
            ascii = "FITWORK";
        }
        int pct = Math.max(1, Math.min(50, percentual));
        String sufixoPct = String.valueOf(pct);

        int maxPrefixo = 20 - sufixoPct.length();
        String prefixo = ascii.length() > maxPrefixo ? ascii.substring(0, maxPrefixo) : ascii;
        String candidato = prefixo + sufixoPct;
        if (!cupomRepository.existeCodigoExcetoId(candidato, excetoCupomId)) {
            return candidato;
        }

        for (int tentativa = 2; tentativa <= 999; tentativa++) {
            String extra = String.valueOf(tentativa);
            int maxPrefComExtra = 20 - sufixoPct.length() - extra.length();
            String prefCortado = ascii.length() > maxPrefComExtra ? ascii.substring(0, maxPrefComExtra) : ascii;
            String tentativaCodigo = prefCortado + sufixoPct + extra;
            if (!cupomRepository.existeCodigoExcetoId(tentativaCodigo, excetoCupomId)) {
                return tentativaCodigo;
            }
        }
        throw ValidationException.conflict("codigo", "Não foi possível gerar um código único automaticamente.");
    }

    @Transactional
    public CupomValidacaoResponseDTO validarParaCarrinho(CupomValidacaoRequestDTO dto) {
        Cupom cupom = validarCupomAtivoEVigente(dto.codigo());

        BigDecimal subtotalPromocional = BigDecimal.ZERO;
        BigDecimal descontoAdicional = BigDecimal.ZERO;
        boolean algumaPromoPrevaleceu = false;

        for (CupomValidacaoRequestDTO.ItemCupomDTO item : dto.itens()) {
            Produto produto = produtoRepository.findById(item.idProduto());
            if (produto == null || !produto.isAtivo()) {
                throw ValidationException.of("itens", "Produto inválido ou indisponível no carrinho.");
            }
            BigDecimal qtd = BigDecimal.valueOf(item.quantidade());
            BigDecimal unitPromo = precoComPercentual(produto.getPreco(), produto.getPercentualDesconto());
            BigDecimal promoPct = produto.getPercentualDesconto() != null ? produto.getPercentualDesconto() : BigDecimal.ZERO;
            BigDecimal maiorPct = promoPct.max(cupom.getPercentualDesconto());
            if (promoPct.compareTo(cupom.getPercentualDesconto()) >= 0 && promoPct.compareTo(BigDecimal.ZERO) > 0) {
                algumaPromoPrevaleceu = true;
            }
            BigDecimal unitMaior = precoComPercentual(produto.getPreco(), maiorPct);

            BigDecimal subItemPromo = unitPromo.multiply(qtd).setScale(2, RoundingMode.HALF_UP);
            BigDecimal subItemMaior = unitMaior.multiply(qtd).setScale(2, RoundingMode.HALF_UP);

            subtotalPromocional = subtotalPromocional.add(subItemPromo);
            BigDecimal economiaExtra = subItemPromo.subtract(subItemMaior);
            if (economiaExtra.compareTo(BigDecimal.ZERO) > 0) {
                descontoAdicional = descontoAdicional.add(economiaExtra);
            }
        }

        validarValorMinimo(cupom, subtotalPromocional);
        BigDecimal subtotalFinal = subtotalPromocional.subtract(descontoAdicional).max(BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);

        String msg;
        if (descontoAdicional.compareTo(BigDecimal.ZERO) == 0 && algumaPromoPrevaleceu) {
            msg = "Cupom válido (" + cupom.getPercentualDesconto().stripTrailingZeros().toPlainString()
                    + "%), mas seus itens já possuem promoção igual ou maior (prevalece o maior desconto).";
        } else if (algumaPromoPrevaleceu) {
            msg = "Cupom aplicado! Prevaleceu sempre o maior percentual entre a promoção do item e o cupom.";
        } else {
            msg = "Cupom " + cupom.getCodigo() + " aplicado com "
                    + cupom.getPercentualDesconto().stripTrailingZeros().toPlainString() + "% de desconto!";
        }

        return new CupomValidacaoResponseDTO(
                cupom.getCodigo(),
                cupom.getPercentualDesconto(),
                subtotalPromocional.setScale(2, RoundingMode.HALF_UP),
                descontoAdicional.setScale(2, RoundingMode.HALF_UP),
                subtotalFinal,
                algumaPromoPrevaleceu,
                msg,
                cupom.getParceiro() != null ? cupom.getParceiro().getNome() : null);
    }

    public CalculoCupom calcularParaPedido(String codigoBruto, Map<Long, Produto> produtosPorId,
            Map<Long, Integer> quantidadePorProduto, BigDecimal subtotalPromocional) {
        String codigo = normalizarCodigo(codigoBruto);
        if (codigo == null) {
            return null;
        }
        Cupom cupom = validarCupomAtivoEVigente(codigo);
        validarValorMinimo(cupom, subtotalPromocional);

        BigDecimal descontoAdicional = BigDecimal.ZERO;
        boolean algumaPromoPrevaleceu = false;

        for (Map.Entry<Long, Integer> entry : quantidadePorProduto.entrySet()) {
            Produto produto = produtosPorId.get(entry.getKey());
            BigDecimal qtd = BigDecimal.valueOf(entry.getValue());
            BigDecimal promoPct = produto.getPercentualDesconto() != null ? produto.getPercentualDesconto() : BigDecimal.ZERO;
            BigDecimal maiorPct = promoPct.max(cupom.getPercentualDesconto());
            if (promoPct.compareTo(cupom.getPercentualDesconto()) >= 0 && promoPct.compareTo(BigDecimal.ZERO) > 0) {
                algumaPromoPrevaleceu = true;
            }
            BigDecimal unitPromo = precoComPercentual(produto.getPreco(), promoPct);
            BigDecimal unitMaior = precoComPercentual(produto.getPreco(), maiorPct);

            BigDecimal subPromo = unitPromo.multiply(qtd).setScale(2, RoundingMode.HALF_UP);
            BigDecimal subMaior = unitMaior.multiply(qtd).setScale(2, RoundingMode.HALF_UP);
            BigDecimal diferenca = subPromo.subtract(subMaior);
            if (diferenca.compareTo(BigDecimal.ZERO) > 0) {
                descontoAdicional = descontoAdicional.add(diferenca);
            }
        }

        BigDecimal subtotalFinal = subtotalPromocional.subtract(descontoAdicional).max(BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);
        return new CalculoCupom(cupom, subtotalPromocional, descontoAdicional.setScale(2, RoundingMode.HALF_UP),
                subtotalFinal, algumaPromoPrevaleceu);
    }

    public BigDecimal registrarUsoECashback(Cupom cupom, BigDecimal valorLiquidoProdutos) {
        BigDecimal zero = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        if (cupom == null) {
            return zero;
        }
        int atual = cupom.getUsosAtuais() != null ? cupom.getUsosAtuais() : 0;
        cupom.setUsosAtuais(atual + 1);

        Parceiro parceiro = cupom.getParceiro();
        if (parceiro != null && "APROVADO".equalsIgnoreCase(parceiro.getStatus())) {
            BigDecimal credito = valorLiquidoProdutos.max(BigDecimal.ZERO)
                    .multiply(TAXA_CASHBACK_PARCEIRO)
                    .setScale(2, RoundingMode.HALF_UP);
            BigDecimal saldoAtual = parceiro.getSaldoCashback() != null ? parceiro.getSaldoCashback() : BigDecimal.ZERO;
            parceiro.setSaldoCashback(saldoAtual.add(credito));
            return credito;
        }
        return zero;
    }

    public void estornarUsoECashback(String codigoCupom, BigDecimal comissaoCreditada) {
        if (codigoCupom == null || codigoCupom.isBlank()) {
            return;
        }
        Cupom cupom = cupomRepository.findByCodigo(codigoCupom);
        if (cupom == null) {
            return;
        }
        int usos = cupom.getUsosAtuais() != null ? cupom.getUsosAtuais() : 0;
        cupom.setUsosAtuais(Math.max(0, usos - 1));

        Parceiro parceiro = cupom.getParceiro();
        if (parceiro != null && comissaoCreditada != null && comissaoCreditada.signum() > 0) {
            BigDecimal saldoAtual = parceiro.getSaldoCashback() != null ? parceiro.getSaldoCashback() : BigDecimal.ZERO;
            parceiro.setSaldoCashback(saldoAtual.subtract(comissaoCreditada).max(BigDecimal.ZERO));
        }
    }

    public Cupom validarCupomAtivoEVigente(String codigoBruto) {
        String codigo = normalizarCodigo(codigoBruto);
        if (codigo == null || codigo.length() > 20) {
            throw ValidationException.of("codigoCupom", "Código de cupom inválido (máximo de 20 caracteres).");
        }
        Cupom cupom = cupomRepository.findByCodigo(codigo);
        if (cupom == null || !cupom.isAtivo()) {
            throw ValidationException.of("codigoCupom", "Cupom não encontrado ou inativo.");
        }
        LocalDateTime agora = LocalDateTime.now();
        if (agora.isBefore(cupom.getDataInicio())) {
            throw ValidationException.of("codigoCupom", "Este cupom ainda não entrou em vigência.");
        }
        if (agora.isAfter(cupom.getDataFim())) {
            throw ValidationException.of("codigoCupom", "Este cupom expirou.");
        }
        if (cupom.getLimiteUsosTotal() != null
                && cupom.getUsosAtuais() != null
                && cupom.getUsosAtuais() >= cupom.getLimiteUsosTotal()) {
            throw ValidationException.of("codigoCupom", "Este cupom atingiu o limite máximo de utilizações.");
        }
        return cupom;
    }

    private void validarValorMinimo(Cupom cupom, BigDecimal subtotal) {
        if (cupom.getValorMinimoPedido() != null
                && cupom.getValorMinimoPedido().compareTo(BigDecimal.ZERO) > 0
                && subtotal.compareTo(cupom.getValorMinimoPedido()) < 0) {
            throw ValidationException.of("codigoCupom",
                    "Este cupom exige pedido mínimo de R$ "
                            + cupom.getValorMinimoPedido().setScale(2, RoundingMode.HALF_UP).toPlainString() + ".");
        }
    }

    private static BigDecimal precoComPercentual(BigDecimal precoBase, BigDecimal percentual) {
        if (precoBase == null) {
            return BigDecimal.ZERO;
        }
        if (percentual == null || percentual.compareTo(BigDecimal.ZERO) <= 0) {
            return precoBase.setScale(2, RoundingMode.HALF_UP);
        }
        BigDecimal fator = BigDecimal.ONE.subtract(percentual.divide(CEM, 4, RoundingMode.HALF_UP));
        return precoBase.multiply(fator).setScale(2, RoundingMode.HALF_UP);
    }

    private void aplicarDados(Cupom cupom, CupomRequestDTO dto, Long idAtual) {
        String codigo = normalizarCodigo(dto.codigo());
        if (codigo == null || codigo.length() < 3 || codigo.length() > 20 || !codigo.matches("^[A-Z0-9_-]+$")) {
            throw ValidationException.of("codigo",
                    "Use de 3 a 20 caracteres alfanuméricos sem espaços (ex.: DANIELFAG15).");
        }
        if (cupomRepository.existeCodigoExcetoId(codigo, idAtual)) {
            throw ValidationException.conflict("codigo", "Já existe um cupom cadastrado com o código " + codigo + ".");
        }
        if (!dto.dataFim().isAfter(dto.dataInicio())) {
            throw ValidationException.of("dataFim", "A data de término deve ser posterior à data de início.");
        }

        Parceiro parceiro = null;
        if (dto.idParceiro() != null) {
            parceiro = parceiroRepository.findById(dto.idParceiro());
            if (parceiro == null) {
                throw ValidationException.of("idParceiro", "Parceiro informado não encontrado.");
            }
        }

        cupom.setCodigo(codigo);
        cupom.setDescricao(Textos.limparOuNulo(dto.descricao()));
        cupom.setPercentualDesconto(dto.percentualDesconto().setScale(2, RoundingMode.HALF_UP));
        cupom.setDataInicio(dto.dataInicio());
        cupom.setDataFim(dto.dataFim());
        cupom.setLimiteUsosTotal(dto.limiteUsosTotal());
        cupom.setValorMinimoPedido(dto.valorMinimoPedido());
        cupom.setAtivo(Boolean.TRUE.equals(dto.ativo()));
        cupom.setParceiro(parceiro);
        if (cupom.getUsosAtuais() == null) {
            cupom.setUsosAtuais(0);
        }
    }

    private Cupom buscarOuFalhar(Long id) {
        Cupom cupom = cupomRepository.findById(id);
        if (cupom == null) {
            throw new ResourceNotFoundException("Cupom não encontrado.");
        }
        return cupom;
    }
}
