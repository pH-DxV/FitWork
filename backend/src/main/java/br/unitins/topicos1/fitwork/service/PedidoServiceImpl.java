package br.unitins.topicos1.fitwork.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Year;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import br.unitins.topicos1.fitwork.dto.EnderecoRequestDTO;
import br.unitins.topicos1.fitwork.dto.ItemPedidoRequestDTO;
import br.unitins.topicos1.fitwork.dto.PageResponse;
import br.unitins.topicos1.fitwork.dto.PedidoRequestDTO;
import br.unitins.topicos1.fitwork.dto.PedidoResponseDTO;
import br.unitins.topicos1.fitwork.dto.PedidoStatusRequestDTO;
import br.unitins.topicos1.fitwork.exception.ResourceNotFoundException;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.mapper.PedidoMapper;
import br.unitins.topicos1.fitwork.model.Cliente;
import br.unitins.topicos1.fitwork.model.Endereco;
import br.unitins.topicos1.fitwork.model.FormaPagamento;
import br.unitins.topicos1.fitwork.model.ItemPedido;
import br.unitins.topicos1.fitwork.model.ModalidadeFrete;
import br.unitins.topicos1.fitwork.model.Pedido;
import br.unitins.topicos1.fitwork.model.Produto;
import br.unitins.topicos1.fitwork.model.StatusPedido;
import br.unitins.topicos1.fitwork.repository.ClienteRepository;
import br.unitins.topicos1.fitwork.repository.PedidoRepository;
import br.unitins.topicos1.fitwork.repository.ProdutoRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;

@ApplicationScoped
public class PedidoServiceImpl implements PedidoService {

    static final BigDecimal FRETE_GRATIS_A_PARTIR = new BigDecimal("199.00");
    static final BigDecimal VALOR_FRETE_PADRAO = new BigDecimal("19.90");
    static final BigDecimal VALOR_FRETE_EXPRESSO = new BigDecimal("64.90");
    static final BigDecimal TAXA_DESCONTO_PIX = new BigDecimal("0.05");

    @Inject
    PedidoRepository pedidoRepository;

    @Inject
    ClienteRepository clienteRepository;

    @Inject
    ProdutoRepository produtoRepository;

    @Inject
    MunicipioService municipioService;

    @Inject
    CupomService cupomService;

    @Override
    @Transactional
    public PedidoResponseDTO criar(long idCliente, PedidoRequestDTO dto) {
        Cliente cliente = clienteRepository.findById(idCliente);
        if (cliente == null) {
            throw new ResourceNotFoundException("Cliente não encontrado.");
        }
        if (!cliente.isAtivo()) {
            throw ValidationException.of("cliente", "Cliente inativo não pode realizar pedidos.");
        }

        FormaPagamento formaPagamento = FormaPagamento.valueOf(dto.idFormaPagamento());
        if (formaPagamento == null) {
            throw ValidationException.of("idFormaPagamento", "Forma de pagamento inválida.");
        }

        ModalidadeFrete modalidadeFrete = ModalidadeFrete.valueOf(dto.idModalidadeFrete());
        if (modalidadeFrete == null) {
            throw ValidationException.of("idModalidadeFrete", "Modalidade de frete inválida.");
        }

        int parcelas = dto.parcelas() != null ? dto.parcelas() : 1;
        if (formaPagamento != FormaPagamento.CARTAO_CREDITO) {
            parcelas = 1;
        }

        Map<Long, Integer> quantidadePorProduto = new HashMap<>();
        Map<Long, Produto> produtosPorId = new HashMap<>();

        for (int i = 0; i < dto.itens().size(); i++) {
            ItemPedidoRequestDTO itemDto = dto.itens().get(i);
            Produto produto = produtosPorId.computeIfAbsent(itemDto.idProduto(), id -> {
                Produto encontrado = produtoRepository.findById(id);
                if (encontrado == null) {
                    throw ValidationException.of("itens", "Produto não encontrado: " + id);
                }
                if (!encontrado.isAtivo()) {
                    throw ValidationException.of("itens",
                            "O produto '" + encontrado.getNome() + "' está inativo e não pode ser comprado.");
                }
                return encontrado;
            });
            quantidadePorProduto.merge(produto.getId(), itemDto.quantidade(), Integer::sum);
        }

        for (Map.Entry<Long, Integer> entry : quantidadePorProduto.entrySet()) {
            Produto produto = produtosPorId.get(entry.getKey());
            if (produto.getEstoque() < entry.getValue()) {
                throw ValidationException.of("itens",
                        "Estoque insuficiente para o produto '" + produto.getNome() + "'. Disponível: "
                                + produto.getEstoque() + ".");
            }
        }

        Pedido pedido = new Pedido();
        pedido.setNumero(gerarNumeroPedido());
        pedido.setCliente(cliente);
        pedido.setFormaPagamento(formaPagamento);
        pedido.setModalidadeFrete(modalidadeFrete);
        pedido.setParcelas(parcelas);
        pedido.setStatus(formaPagamento == FormaPagamento.CARTAO_CREDITO
                ? StatusPedido.PAGO
                : StatusPedido.AGUARDANDO_PAGAMENTO);

        aplicarEnderecoEntrega(pedido, dto.enderecoEntrega());
        vincularEnderecoPrincipalSeAusente(cliente, dto.enderecoEntrega());

        List<ItemPedido> itens = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (ItemPedidoRequestDTO itemDto : dto.itens()) {
            Produto produto = produtosPorId.get(itemDto.idProduto());
            BigDecimal precoPromocional = produto.getPrecoPromocional();
            BigDecimal precoUnitario = precoPromocional != null ? precoPromocional : produto.getPreco();
            BigDecimal itemSubtotal = precoUnitario.multiply(BigDecimal.valueOf(itemDto.quantidade()))
                    .setScale(2, RoundingMode.HALF_UP);

            ItemPedido item = new ItemPedido();
            item.setProduto(produto);
            item.setSabor(Textos.limparOuNulo(itemDto.sabor()));
            item.setQuantidade(itemDto.quantidade());
            item.setPrecoUnitario(precoUnitario);
            item.setSubtotal(itemSubtotal);
            itens.add(item);

            subtotal = subtotal.add(itemSubtotal);
            produto.setEstoque(produto.getEstoque() - itemDto.quantidade());
        }

        BigDecimal descontoCupom = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        CupomService.CalculoCupom calculoCupom = null;
        if (dto.codigoCupom() != null && !dto.codigoCupom().isBlank() && cupomService != null) {
            calculoCupom = cupomService.calcularParaPedido(
                    dto.codigoCupom(),
                    produtosPorId,
                    quantidadePorProduto,
                    subtotal.setScale(2, RoundingMode.HALF_UP));
            if (calculoCupom != null) {
                descontoCupom = calculoCupom.descontoAdicionalCupom();
                pedido.setCodigoCupom(calculoCupom.cupom().getCodigo());
                pedido.setPercentualCupom(calculoCupom.cupom().getPercentualDesconto());
                pedido.setDescontoCupom(descontoCupom);
            }
        }

        BigDecimal basePosCupom = subtotal.subtract(descontoCupom).max(BigDecimal.ZERO);
        BigDecimal descontoPix = formaPagamento == FormaPagamento.PIX
                ? basePosCupom.multiply(TAXA_DESCONTO_PIX).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal desconto = descontoCupom.add(descontoPix).setScale(2, RoundingMode.HALF_UP);

        BigDecimal valorFrete;
        if (modalidadeFrete == ModalidadeFrete.GOLLOG) {
            valorFrete = VALOR_FRETE_EXPRESSO;
        } else {
            valorFrete = subtotal.compareTo(FRETE_GRATIS_A_PARTIR) >= 0
                    ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                    : VALOR_FRETE_PADRAO;
        }

        BigDecimal valorTotal = subtotal.subtract(desconto).max(BigDecimal.ZERO).add(valorFrete)
                .setScale(2, RoundingMode.HALF_UP);

        if (calculoCupom != null && cupomService != null) {
            cupomService.registrarUsoECashback(calculoCupom.cupom(), subtotal.subtract(desconto).max(BigDecimal.ZERO));
        }

        pedido.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        pedido.setDesconto(desconto);
        pedido.setValorFrete(valorFrete);
        pedido.setValorTotal(valorTotal);
        pedido.setItens(itens);

        pedidoRepository.persist(pedido);
        return PedidoMapper.toResponse(pedido);
    }

    @Override
    @Transactional
    public PageResponse<PedidoResponseDTO> listarTodos(int page, int pageSize) {
        return Paginacao.executar(() -> pedidoRepository.findAllOrdered(), page, pageSize, PedidoMapper::toResponse);
    }

    @Override
    @Transactional
    public PageResponse<PedidoResponseDTO> listarPorCliente(long idCliente, int page, int pageSize) {
        return Paginacao.executar(() -> pedidoRepository.findByCliente(idCliente), page, pageSize,
                PedidoMapper::toResponse);
    }

    @Override
    @Transactional
    public PedidoResponseDTO buscarPorId(long id) {
        Pedido pedido = pedidoRepository.findById(id);
        if (pedido == null) {
            throw new ResourceNotFoundException("Pedido não encontrado.");
        }
        return PedidoMapper.toResponse(pedido);
    }

    @Override
    @Transactional
    public PedidoResponseDTO atualizarStatus(long id, PedidoStatusRequestDTO dto) {
        Pedido pedido = pedidoRepository.findById(id);
        if (pedido == null) {
            throw new ResourceNotFoundException("Pedido não encontrado.");
        }
        StatusPedido novoStatus = StatusPedido.valueOf(dto.idStatus());
        if (novoStatus == null) {
            throw ValidationException.of("idStatus", "Status de pedido inválido.");
        }
        if (pedido.getStatus() == StatusPedido.CANCELADO && novoStatus != StatusPedido.CANCELADO) {
            throw ValidationException.of("idStatus", "Um pedido cancelado não pode ser reativado.");
        }
        if (pedido.getStatus() != StatusPedido.CANCELADO && novoStatus == StatusPedido.CANCELADO) {
            for (ItemPedido item : pedido.getItens()) {
                Produto produto = item.getProduto();
                produto.setEstoque(produto.getEstoque() + item.getQuantidade());
            }
        }
        pedido.setStatus(novoStatus);
        return PedidoMapper.toResponse(pedido);
    }

    private void aplicarEnderecoEntrega(Pedido pedido, EnderecoRequestDTO endereco) {
        pedido.setEntregaCep(Textos.somenteDigitos(endereco.cep()));
        pedido.setEntregaLogradouro(endereco.logradouro().trim());
        pedido.setEntregaNumero(endereco.numero().trim());
        pedido.setEntregaComplemento(Textos.limparOuNulo(endereco.complemento()));
        pedido.setEntregaPontoReferencia(Textos.limparOuNulo(endereco.pontoReferencia()));
        pedido.setEntregaBairro(endereco.bairro().trim());
        pedido.setEntregaCidade(endereco.cidade().trim());
        pedido.setEntregaUf(endereco.uf().trim().toUpperCase());
    }

    private void vincularEnderecoPrincipalSeAusente(Cliente cliente, EnderecoRequestDTO dto) {
        if (cliente == null || cliente.getPessoa() == null || dto == null || municipioService == null) {
            return;
        }
        if (cliente.getPessoa().getEndereco() != null) {
            return;
        }
        Endereco endereco = new Endereco();
        endereco.setCep(Textos.somenteDigitos(dto.cep()));
        endereco.setLogradouro(dto.logradouro().trim());
        endereco.setNumero(dto.numero().trim());
        endereco.setComplemento(Textos.limparOuNulo(dto.complemento()));
        endereco.setPontoReferencia(Textos.limparOuNulo(dto.pontoReferencia()));
        endereco.setBairro(dto.bairro().trim());
        endereco.setMunicipio(municipioService.buscarOuCriar(
                dto.cidade().trim(),
                dto.uf().trim().toUpperCase(),
                dto.codigoIbge()));
        cliente.getPessoa().setEndereco(endereco);
    }

    private String gerarNumeroPedido() {
        String sufixo = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return "FW-" + Year.now().getValue() + "-" + sufixo;
    }
}
