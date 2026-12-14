package br.unitins.topicos1.fitwork.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import br.unitins.topicos1.fitwork.dto.EnderecoRequestDTO;
import br.unitins.topicos1.fitwork.dto.ItemPedidoRequestDTO;
import br.unitins.topicos1.fitwork.dto.PedidoRequestDTO;
import br.unitins.topicos1.fitwork.dto.PedidoStatusRequestDTO;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.model.Cliente;
import br.unitins.topicos1.fitwork.model.Entidades;
import br.unitins.topicos1.fitwork.model.Pedido;
import br.unitins.topicos1.fitwork.model.Pessoa;
import br.unitins.topicos1.fitwork.model.Produto;
import br.unitins.topicos1.fitwork.model.StatusPedido;
import br.unitins.topicos1.fitwork.repository.ClienteRepository;
import br.unitins.topicos1.fitwork.repository.PedidoRepository;
import br.unitins.topicos1.fitwork.repository.ProdutoRepository;

class PedidoServiceTest {

    private final PedidoServiceImpl service = new PedidoServiceImpl();
    private final PedidosEmMemoria pedidos = new PedidosEmMemoria();
    private final ClientesEmMemoria clientes = new ClientesEmMemoria();
    private final ProdutosEmMemoria produtos = new ProdutosEmMemoria();

    private Cliente clienteAtivo;
    private Produto wheyIsolado;

    @BeforeEach
    void preparar() {
        pedidos.mapa.clear();
        clientes.mapa.clear();
        produtos.mapa.clear();

        service.pedidoRepository = pedidos;
        service.clienteRepository = clientes;
        service.produtoRepository = produtos;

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
}
