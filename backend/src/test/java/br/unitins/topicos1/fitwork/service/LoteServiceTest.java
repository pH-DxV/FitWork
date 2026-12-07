package br.unitins.topicos1.fitwork.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import br.unitins.topicos1.fitwork.dto.LoteRequestDTO;
import br.unitins.topicos1.fitwork.dto.LoteStatusRequestDTO;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.model.Entidades;
import br.unitins.topicos1.fitwork.model.Lote;
import br.unitins.topicos1.fitwork.model.Produto;
import br.unitins.topicos1.fitwork.model.StatusQualidadeLote;
import br.unitins.topicos1.fitwork.repository.LoteRepository;
import br.unitins.topicos1.fitwork.repository.ProdutoRepository;

class LoteServiceTest {

    private final LoteServiceImpl service = new LoteServiceImpl();
    private final LotesEmMemoria lotes = new LotesEmMemoria();
    private final ProdutosEmMemoria produtos = new ProdutosEmMemoria();

    private Produto produto;

    @BeforeEach
    void preparar() {
        lotes.mapa.clear();
        produtos.mapa.clear();
        service.loteRepository = lotes;
        service.produtoRepository = produtos;

        produto = Entidades.comId(new Produto(), 1L);
        produto.setNome("Whey Concentrado 900g");
        produto.setEstoque(20);
        produtos.mapa.put(1L, produto);
    }

    @Test
    void deveRegistrarLoteLiberadoEIncrementarEstoque() {
        var req = new LoteRequestDTO(
                1L,
                null,
                null,
                "lt-2026-001",
                "000.123.456",
                LocalDate.now().minusDays(10),
                LocalDate.now().plusDays(365),
                50,
                new BigDecimal("110.00"),
                true);

        var resp = service.registrarEntrada(req);

        assertEquals("LT-2026-001", resp.codigoLote());
        assertEquals(StatusQualidadeLote.LIBERADO, resp.statusQualidade());
        assertEquals(70, produto.getEstoque());
    }

    @Test
    void deveRegistrarLoteEmQuarentenaSemIncrementarEstoqueELiberarDepois() {
        var req = new LoteRequestDTO(
                1L,
                null,
                null,
                "LT-2026-002",
                "000.123.457",
                LocalDate.now().minusDays(5),
                LocalDate.now().plusDays(200),
                30,
                new BigDecimal("110.00"),
                false);

        var criado = service.registrarEntrada(req);

        assertEquals(StatusQualidadeLote.QUARENTENA, criado.statusQualidade());
        assertEquals(20, produto.getEstoque());

        var liberado = service.atualizarStatus(criado.id(), new LoteStatusRequestDTO(1L));
        assertEquals(StatusQualidadeLote.LIBERADO, liberado.statusQualidade());
        assertEquals(50, produto.getEstoque());
    }

    @Test
    void deveRejeitarCodigoLoteDuplicado() {
        Lote existente = Entidades.comId(new Lote(), 9L);
        existente.setCodigoLote("LT-DUP");
        lotes.mapa.put(9L, existente);

        var req = new LoteRequestDTO(
                1L,
                null,
                null,
                "lt-dup",
                "000.111.222",
                LocalDate.now().minusDays(1),
                LocalDate.now().plusDays(180),
                10,
                new BigDecimal("95.00"),
                true);

        var erro = assertThrows(ValidationException.class, () -> service.registrarEntrada(req));
        assertEquals("codigoLote", erro.getFieldErrors().get(0).field);
    }

    static class LotesEmMemoria extends LoteRepository {
        final Map<Long, Lote> mapa = new HashMap<>();
        long seq = 1L;

        @Override
        public void persist(Lote lote) {
            if (lote.getId() == null) {
                Entidades.comId(lote, seq++);
            }
            mapa.put(lote.getId(), lote);
        }

        @Override
        public Lote findById(Long id) {
            return mapa.get(id);
        }

        @Override
        public Lote findByCodigoLote(String codigoLote) {
            return mapa.values().stream()
                    .filter(l -> l.getCodigoLote().equalsIgnoreCase(codigoLote.trim()))
                    .findFirst()
                    .orElse(null);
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
