package br.unitins.topicos1.fitwork.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import br.unitins.topicos1.fitwork.dto.AssinarClubeRequestDTO;
import br.unitins.topicos1.fitwork.dto.AssinaturaClubeResponseDTO;
import br.unitins.topicos1.fitwork.dto.EnderecoRequestDTO;
import br.unitins.topicos1.fitwork.dto.ItemPedidoRequestDTO;
import br.unitins.topicos1.fitwork.dto.PedidoCancelamentoRequestDTO;
import br.unitins.topicos1.fitwork.dto.PedidoRequestDTO;
import br.unitins.topicos1.fitwork.dto.PedidoResponseDTO;
import br.unitins.topicos1.fitwork.dto.PedidoStatusRequestDTO;
import br.unitins.topicos1.fitwork.dto.PlanoClubeDTO;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.model.Cliente;
import br.unitins.topicos1.fitwork.model.Cupom;
import br.unitins.topicos1.fitwork.model.Entidades;
import br.unitins.topicos1.fitwork.model.Parceiro;
import br.unitins.topicos1.fitwork.model.Pedido;
import br.unitins.topicos1.fitwork.model.Pessoa;
import br.unitins.topicos1.fitwork.model.PlanoClube;
import br.unitins.topicos1.fitwork.model.Produto;
import br.unitins.topicos1.fitwork.model.StatusPedido;
import br.unitins.topicos1.fitwork.repository.ClienteRepository;
import br.unitins.topicos1.fitwork.repository.CupomRepository;
import br.unitins.topicos1.fitwork.repository.PedidoRepository;
import br.unitins.topicos1.fitwork.repository.ProdutoRepository;

class PedidoServiceTest {

    private final PedidoServiceImpl service = new PedidoServiceImpl();
    private final PedidosEmMemoria pedidos = new PedidosEmMemoria();
    private final ClientesEmMemoria clientes = new ClientesEmMemoria();
    private final ProdutosEmMemoria produtos = new ProdutosEmMemoria();
    private final CuponsEmMemoria cupons = new CuponsEmMemoria();
    private final CupomService cupomService = new CupomService();

    private Cliente clienteAtivo;
    private Produto wheyIsolado;
    private PlanoClube planoClubeAtivo;

    @BeforeEach
    void preparar() {
        pedidos.mapa.clear();
        clientes.mapa.clear();
        produtos.mapa.clear();
        cupons.mapa.clear();
        planoClubeAtivo = null;

        cupomService.cupomRepository = cupons;
        cupomService.produtoRepository = produtos;

        service.pedidoRepository = pedidos;
        service.clienteRepository = clientes;
        service.produtoRepository = produtos;
        service.cupomService = cupomService;
        service.assinaturaClubeService = new AssinaturaClubeService() {
            @Override
            public List<PlanoClubeDTO> listarPlanos() {
                return List.of();
            }

            @Override
            public AssinaturaClubeResponseDTO buscarAtiva(long idCliente) {
                return null;
            }

            @Override
            public AssinaturaClubeResponseDTO assinar(long idCliente, AssinarClubeRequestDTO dto) {
                return null;
            }

            @Override
            public void cancelar(long idCliente) {
            }

            @Override
            public PlanoClube planoAtivo(long idCliente) {
                return planoClubeAtivo;
            }
        };

        Pessoa pessoa = Entidades.comId(new Pessoa(), 1L);
        pessoa.setNome("Ana Martins");
        clienteAtivo = Entidades.comId(new Cliente(), 10L);
        clienteAtivo.setPessoa(pessoa);
        clienteAtivo.setAtivo(true);
        clientes.mapa.put(10L, clienteAtivo);

        wheyIsolado = Entidades.comId(new Produto(), 100L);
        wheyIsolado.setNome("Whey Isolado 900g");
        wheyIsolado.setPreco(new BigDecimal("150.00"));
        wheyIsolado.setEstoque(10);
        wheyIsolado.setAtivo(true);
        produtos.mapa.put(100L, wheyIsolado);
    }

    @Test
    void deveCriarPedidoComPixDescontoEFreteGratisEDeduzirEstoque() {
        var req = new PedidoRequestDTO(
                List.of(new ItemPedidoRequestDTO(100L, "Chocolate", 2)),
                enderecoPadrao(),
                1L, // PIX
                1L, // RODONAVES
                1);

        var resp = service.criar(10L, req);

        assertNotNull(resp.numero());
        assertEquals(StatusPedido.AGUARDANDO_PAGAMENTO, resp.status());
        assertEquals(new BigDecimal("300.00"), resp.subtotal());
        assertEquals(new BigDecimal("15.00"), resp.desconto());
        assertEquals(new BigDecimal("0.00"), resp.valorFrete());
        assertEquals(new BigDecimal("285.00"), resp.valorTotal());
        assertEquals(8, wheyIsolado.getEstoque());
    }

    @Test
    void deveRejeitarPedidoQuandoEstoqueForInsuficiente() {
        var req = new PedidoRequestDTO(
                List.of(new ItemPedidoRequestDTO(100L, "Baunilha", 15)),
                enderecoPadrao(),
                2L, // CARTAO_CREDITO
                2L, // GOLLOG
                3);

        var erro = assertThrows(ValidationException.class, () -> service.criar(10L, req));
        assertEquals("itens", erro.getFieldErrors().get(0).field);
        assertEquals(10, wheyIsolado.getEstoque());
    }

    @Test
    void deveEstornarEstoqueAoCancelarPedido() {
        var req = new PedidoRequestDTO(
                List.of(new ItemPedidoRequestDTO(100L, "Morango", 3)),
                enderecoPadrao(),
                2L, // CARTAO_CREDITO
                1L, // RODONAVES
                2);

        var criado = service.criar(10L, req);
        assertEquals(7, wheyIsolado.getEstoque());
        assertEquals(StatusPedido.PAGO, criado.status());

        var cancelado = service.atualizarStatus(criado.id(), new PedidoStatusRequestDTO(6L));
        assertEquals(StatusPedido.CANCELADO, cancelado.status());
        assertEquals(10, wheyIsolado.getEstoque());
    }

    @Test
    void deveVincularEnderecoPrincipalAoClienteQuandoAindaNaoPossuirEndereco() {
        var municipioPalmas = Entidades.comId(new br.unitins.topicos1.fitwork.model.Municipio(), 1L);
        municipioPalmas.setNome("Palmas");
        service.municipioService = new MunicipioService() {
            @Override
            public br.unitins.topicos1.fitwork.dto.PageResponse<br.unitins.topicos1.fitwork.dto.MunicipioResponseDTO> findAll(int page, int pageSize) {
                return null;
            }

            @Override
            public br.unitins.topicos1.fitwork.dto.PageResponse<br.unitins.topicos1.fitwork.dto.MunicipioResponseDTO> findByNome(String nome, int page, int pageSize) {
                return null;
            }

            @Override
            public br.unitins.topicos1.fitwork.dto.MunicipioResponseDTO findById(long id) {
                return null;
            }

            @Override
            public br.unitins.topicos1.fitwork.model.Municipio buscarOuCriar(String nome, String uf, String codigoIbge) {
                return municipioPalmas;
            }
        };

        var req = new PedidoRequestDTO(
                List.of(new ItemPedidoRequestDTO(100L, "Chocolate", 1)),
                enderecoPadrao(),
                1L,
                1L,
                1);

        service.criar(10L, req);
        assertNotNull(clienteAtivo.getPessoa().getEndereco());
        assertEquals("77001002", clienteAtivo.getPessoa().getEndereco().getCep());
        assertEquals("Palmas", clienteAtivo.getPessoa().getEndereco().getMunicipio().getNome());
    }

    @Test
    void deveEstornarEstoqueCupomEComissaoAoCancelarPeloClienteERegistrarMotivo() {
        Parceiro parceiro = Entidades.comId(new Parceiro(), 50L);
        parceiro.setNome("Daniel Fagundes");
        parceiro.setStatus("APROVADO");
        parceiro.setSaldoCashback(new BigDecimal("10.00"));

        Cupom cupom = Entidades.comId(new Cupom(), 70L);
        cupom.setCodigo("DANIEL10");
        cupom.setPercentualDesconto(new BigDecimal("10.00"));
        cupom.setDataInicio(LocalDateTime.now().minusDays(2));
        cupom.setDataFim(LocalDateTime.now().plusDays(10));
        cupom.setAtivo(true);
        cupom.setUsosAtuais(0);
        cupom.setParceiro(parceiro);
        cupons.mapa.put("DANIEL10", cupom);

        var req = new PedidoRequestDTO(
                List.of(new ItemPedidoRequestDTO(100L, "Chocolate", 2)),
                enderecoPadrao(),
                2L, // CARTAO_CREDITO -> PAGO
                1L, // RODONAVES
                1,
                "DANIEL10");

        var criado = service.criar(10L, req);
        assertEquals(8, wheyIsolado.getEstoque());
        assertEquals(1, cupom.getUsosAtuais());
        // subtotal 300 - 30 (10%) = 270 -> comissao 5% de 270 = 13.50 -> saldo 23.50
        assertEquals(new BigDecimal("23.50"), parceiro.getSaldoCashback());

        var cancelado = service.cancelarPorCliente(criado.id(), 10L,
                new PedidoCancelamentoRequestDTO("Comprei o sabor errado"));
        assertEquals(StatusPedido.CANCELADO, cancelado.status());
        assertEquals("Comprei o sabor errado", cancelado.motivoCancelamento());
        assertEquals("CLIENTE", cancelado.canceladoPor());
        assertNotNull(cancelado.dataCancelamento());
        assertEquals(10, wheyIsolado.getEstoque());
        assertEquals(0, cupom.getUsosAtuais());
        assertEquals(new BigDecimal("10.00"), parceiro.getSaldoCashback());
    }

    @Test
    void deveEstornarCupomEComissaoNoCancelamentoPeloAdmin() {
        Parceiro parceiro = Entidades.comId(new Parceiro(), 51L);
        parceiro.setNome("Camila Rocha");
        parceiro.setStatus("APROVADO");
        parceiro.setSaldoCashback(BigDecimal.ZERO);

        Cupom cupom = Entidades.comId(new Cupom(), 71L);
        cupom.setCodigo("CAMILA10");
        cupom.setPercentualDesconto(new BigDecimal("10.00"));
        cupom.setDataInicio(LocalDateTime.now().minusDays(1));
        cupom.setDataFim(LocalDateTime.now().plusDays(5));
        cupom.setAtivo(true);
        cupom.setUsosAtuais(2);
        cupom.setParceiro(parceiro);
        cupons.mapa.put("CAMILA10", cupom);

        var req = new PedidoRequestDTO(
                List.of(new ItemPedidoRequestDTO(100L, "Baunilha", 2)),
                enderecoPadrao(),
                2L,
                1L,
                1,
                "CAMILA10");

        var criado = service.criar(10L, req);
        assertEquals(3, cupom.getUsosAtuais());
        assertEquals(new BigDecimal("13.50"), parceiro.getSaldoCashback());

        var cancelado = service.atualizarStatus(criado.id(), new PedidoStatusRequestDTO(6L));
        assertEquals(StatusPedido.CANCELADO, cancelado.status());
        assertEquals("ADMIN", cancelado.canceladoPor());
        assertEquals(2, cupom.getUsosAtuais());
        assertEquals(new BigDecimal("0.00"), parceiro.getSaldoCashback());
    }

    @Test
    void deveImpedirCancelamentoPeloClienteAposEmSeparacao() {
        var req = new PedidoRequestDTO(
                List.of(new ItemPedidoRequestDTO(100L, "Chocolate", 1)),
                enderecoPadrao(),
                2L,
                1L,
                1);

        var criado = service.criar(10L, req);
        service.atualizarStatus(criado.id(), new PedidoStatusRequestDTO(3L)); // EM_SEPARACAO

        var erro = assertThrows(ValidationException.class,
                () -> service.cancelarPorCliente(criado.id(), 10L,
                        new PedidoCancelamentoRequestDTO("Desisti da compra")));
        assertEquals("status", erro.getFieldErrors().get(0).field);
    }

    @Test
    void deveAplicarDescontoDoClubeEFreteGratisConformePlano() {
        // Produto de R$ 150.00 (abaixo de R$ 199 de frete gratis geral, mas >= R$ 120)
        planoClubeAtivo = PlanoClube.PLUS; // 10% desconto + frete padrao gratis >= 120
        var reqPlus = new PedidoRequestDTO(
                List.of(new ItemPedidoRequestDTO(100L, "Chocolate", 1)),
                enderecoPadrao(),
                2L, // CARTAO_CREDITO (sem desconto PIX)
                1L, // RODONAVES (padrao)
                1);
        var respPlus = service.criar(10L, reqPlus);
        assertEquals("PLUS", respPlus.planoClube());
        assertEquals(new BigDecimal("15.00"), respPlus.descontoClube());
        assertEquals(new BigDecimal("0.00"), respPlus.valorFrete());
        assertEquals(new BigDecimal("135.00"), respPlus.valorTotal());

        // ELITE: 20% desconto + frete expresso (GOLLOG) tambem gratis
        planoClubeAtivo = PlanoClube.ELITE;
        var reqElite = new PedidoRequestDTO(
                List.of(new ItemPedidoRequestDTO(100L, "Chocolate", 1)),
                enderecoPadrao(),
                2L,
                2L, // GOLLOG (expresso)
                1);
        var respElite = service.criar(10L, reqElite);
        assertEquals("ELITE", respElite.planoClube());
        assertEquals(new BigDecimal("30.00"), respElite.descontoClube());
        assertEquals(new BigDecimal("0.00"), respElite.valorFrete());
        assertEquals(new BigDecimal("120.00"), respElite.valorTotal());
    }

    private EnderecoRequestDTO enderecoPadrao() {
        return new EnderecoRequestDTO("77001002", "Av. JK", "100", null, "Centro", "Palmas", "TO", "1721000");
    }

    static class PedidosEmMemoria extends PedidoRepository {
        final Map<Long, Pedido> mapa = new HashMap<>();
        long seq = 1L;

        @Override
        public void persist(Pedido pedido) {
            if (pedido.getId() == null) {
                Entidades.comId(pedido, seq++);
            }
            mapa.put(pedido.getId(), pedido);
        }

        @Override
        public Pedido findById(Long id) {
            return mapa.get(id);
        }
    }

    static class ClientesEmMemoria extends ClienteRepository {
        final Map<Long, Cliente> mapa = new HashMap<>();

        @Override
        public Cliente findById(Long id) {
            return mapa.get(id);
        }
    }

    static class ProdutosEmMemoria extends ProdutoRepository {
        final Map<Long, Produto> mapa = new HashMap<>();

        @Override
        public Produto findById(Long id) {
            return mapa.get(id);
        }
    }

    static class CuponsEmMemoria extends CupomRepository {
        final Map<String, Cupom> mapa = new HashMap<>();

        @Override
        public Cupom findByCodigo(String codigo) {
            return codigo == null ? null : mapa.get(codigo.trim().toUpperCase());
        }
    }
}
