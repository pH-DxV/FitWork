package br.unitins.topicos1.fitwork.service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

import br.unitins.topicos1.fitwork.dto.LoteRequestDTO;
import br.unitins.topicos1.fitwork.dto.LoteResponseDTO;
import br.unitins.topicos1.fitwork.dto.LoteStatusRequestDTO;
import br.unitins.topicos1.fitwork.dto.PageResponse;
import br.unitins.topicos1.fitwork.exception.ResourceNotFoundException;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.mapper.LoteMapper;
import br.unitins.topicos1.fitwork.model.Fornecedor;
import br.unitins.topicos1.fitwork.model.Lote;
import br.unitins.topicos1.fitwork.model.Produto;
import br.unitins.topicos1.fitwork.model.Sabor;
import br.unitins.topicos1.fitwork.model.StatusQualidadeLote;
import br.unitins.topicos1.fitwork.repository.FornecedorRepository;
import br.unitins.topicos1.fitwork.repository.LoteRepository;
import br.unitins.topicos1.fitwork.repository.ProdutoRepository;
import br.unitins.topicos1.fitwork.repository.SaborRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;

@ApplicationScoped
public class LoteServiceImpl implements LoteService {

    static final int DIAS_ALERTA_FEFO = 90;

    @Inject
    LoteRepository loteRepository;

    @Inject
    ProdutoRepository produtoRepository;

    @Inject
    FornecedorRepository fornecedorRepository;

    @Inject
    SaborRepository saborRepository;

    @Override
    @Transactional
    public PageResponse<LoteResponseDTO> buscar(String termo, Long idStatusQualidade, Long idFornecedor, int page,
            int pageSize) {
        StatusQualidadeLote status = null;
        if (idStatusQualidade != null) {
            status = StatusQualidadeLote.valueOf(idStatusQualidade);
            if (status == null) {
                throw ValidationException.of("idStatusQualidade", "Status de qualidade inválido.");
            }
        }
        StatusQualidadeLote filtroStatus = status;
        return Paginacao.executar(() -> loteRepository.buscar(termo, filtroStatus, idFornecedor),
                page, pageSize, LoteMapper::toResponse);
    }

    @Override
    @Transactional
    public LoteResponseDTO buscarPorId(long id) {
        Lote lote = loteRepository.findById(id);
        if (lote == null) {
            throw new ResourceNotFoundException("Lote não encontrado.");
        }
        return LoteMapper.toResponse(lote);
    }

    @Override
    @Transactional
    public LoteResponseDTO registrarEntrada(LoteRequestDTO dto) {
        String codigoLimpo = dto.codigoLote().trim().toUpperCase();
        Textos.validarTamanhoUtil(codigoLimpo, "codigoLote", 3, 40,
                "O código do lote deve conter entre 3 e 40 caracteres.");

        if (loteRepository.findByCodigoLote(codigoLimpo) != null) {
            throw ValidationException.conflict("codigoLote", "Já existe um lote cadastrado com este código.");
        }
        if (!dto.dataValidade().isAfter(dto.dataFabricacao())) {
            throw ValidationException.of("dataValidade",
                    "A data de validade deve ser posterior à data de fabricação.");
        }

        Produto produto = produtoRepository.findById(dto.idProduto());
        if (produto == null) {
            throw ValidationException.of("idProduto", "Produto não encontrado.");
        }

        Fornecedor fornecedor = null;
        if (dto.idFornecedor() != null) {
            fornecedor = fornecedorRepository.findById(dto.idFornecedor());
            if (fornecedor == null) {
                throw ValidationException.of("idFornecedor", "Fornecedor não encontrado.");
            }
        }

        Sabor sabor = null;
        if (dto.idSabor() != null) {
            sabor = saborRepository.findById(dto.idSabor());
            if (sabor == null) {
                throw ValidationException.of("idSabor", "Sabor não encontrado.");
            }
        }

        Lote lote = new Lote();
        lote.setProduto(produto);
        lote.setFornecedor(fornecedor);
        lote.setSabor(sabor);
        lote.setCodigoLote(codigoLimpo);
        lote.setNotaFiscal(dto.notaFiscal().trim());
        lote.setDataFabricacao(dto.dataFabricacao());
        lote.setDataValidade(dto.dataValidade());
        lote.setQuantidadeInicial(dto.quantidadeEntrada());
        lote.setQuantidadeAtual(dto.quantidadeEntrada());
        lote.setCustoUnitario(dto.custoUnitario());
        lote.setLaudoHplcAprovado(dto.laudoHplcAprovado());
        lote.setStatusQualidade(definirStatusInicial(dto));

        loteRepository.persist(lote);

        // Incrementa o estoque do produto apenas se o lote não entrar em quarentena
        if (lote.getStatusQualidade() != StatusQualidadeLote.QUARENTENA) {
            produto.setEstoque(produto.getEstoque() + dto.quantidadeEntrada());
        }

        return LoteMapper.toResponse(lote);
    }

    @Override
    @Transactional
    public LoteResponseDTO atualizarStatus(long id, LoteStatusRequestDTO dto) {
        Lote lote = loteRepository.findById(id);
        if (lote == null) {
            throw new ResourceNotFoundException("Lote não encontrado.");
        }
        StatusQualidadeLote novoStatus = StatusQualidadeLote.valueOf(dto.idStatusQualidade());
        if (novoStatus == null) {
            throw ValidationException.of("idStatusQualidade", "Status de qualidade inválido.");
        }

        StatusQualidadeLote statusAnterior = lote.getStatusQualidade();
        if (statusAnterior == StatusQualidadeLote.QUARENTENA && novoStatus != StatusQualidadeLote.QUARENTENA) {
            lote.getProduto().setEstoque(lote.getProduto().getEstoque() + lote.getQuantidadeAtual());
        } else if (statusAnterior != StatusQualidadeLote.QUARENTENA && novoStatus == StatusQualidadeLote.QUARENTENA) {
            int novoEstoque = Math.max(0, lote.getProduto().getEstoque() - lote.getQuantidadeAtual());
            lote.getProduto().setEstoque(novoEstoque);
        }

        lote.setStatusQualidade(novoStatus);
        return LoteMapper.toResponse(lote);
    }

    private StatusQualidadeLote definirStatusInicial(LoteRequestDTO dto) {
        if (!dto.laudoHplcAprovado()) {
            return StatusQualidadeLote.QUARENTENA;
        }
        long diasParaVencer = ChronoUnit.DAYS.between(LocalDate.now(), dto.dataValidade());
        if (diasParaVencer <= DIAS_ALERTA_FEFO) {
            return StatusQualidadeLote.ALERTA_FEFO;
        }
        return StatusQualidadeLote.LIBERADO;
    }
}
