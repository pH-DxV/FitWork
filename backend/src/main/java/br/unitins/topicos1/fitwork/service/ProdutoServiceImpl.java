package br.unitins.topicos1.fitwork.service;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;

import br.unitins.topicos1.fitwork.dto.PageResponse;
import br.unitins.topicos1.fitwork.dto.ProdutoRequestDTO;
import br.unitins.topicos1.fitwork.dto.ProdutoResponseDTO;
import br.unitins.topicos1.fitwork.dto.PromocaoLoteRequestDTO;
import br.unitins.topicos1.fitwork.exception.ResourceNotFoundException;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.mapper.ProdutoMapper;
import br.unitins.topicos1.fitwork.model.Categoria;
import br.unitins.topicos1.fitwork.model.Fornecedor;
import br.unitins.topicos1.fitwork.model.Marca;
import br.unitins.topicos1.fitwork.model.Produto;
import br.unitins.topicos1.fitwork.model.Sabor;
import br.unitins.topicos1.fitwork.model.TipoProteina;
import br.unitins.topicos1.fitwork.repository.CategoriaRepository;
import br.unitins.topicos1.fitwork.repository.FornecedorRepository;
import br.unitins.topicos1.fitwork.repository.MarcaRepository;
import br.unitins.topicos1.fitwork.repository.PedidoRepository;
import br.unitins.topicos1.fitwork.repository.ProdutoRepository;
import br.unitins.topicos1.fitwork.repository.SaborRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;

@ApplicationScoped
public class ProdutoServiceImpl implements ProdutoService {

    @Inject
    ProdutoRepository produtoRepository;

    @Inject
    CategoriaRepository categoriaRepository;

    @Inject
    MarcaRepository marcaRepository;

    @Inject
    FornecedorRepository fornecedorRepository;

    @Inject
    SaborRepository saborRepository;

    @Inject
    PedidoRepository pedidoRepository;

    @Inject
    StorageService storageService;

    @Override
    @Transactional
    public PageResponse<ProdutoResponseDTO> findAll(int page, int pageSize) {
        return Paginacao.executar(() -> produtoRepository.findAll(), page, pageSize, ProdutoMapper::toResponse);
    }

    @Override
    @Transactional
    public PageResponse<ProdutoResponseDTO> findByNome(String nome, int page, int pageSize) {
        return Paginacao.executar(() -> produtoRepository.findByNome(nome), page, pageSize,
                ProdutoMapper::toResponse);
    }

    @Override
    @Transactional
    public PageResponse<ProdutoResponseDTO> buscar(String nome, Long idTipoProteina, Long idCategoria, Long idMarca,
            int page, int pageSize) {
        return buscar(nome, idTipoProteina, idCategoria, idMarca, null, page, pageSize);
    }

    @Override
    @Transactional
    public PageResponse<ProdutoResponseDTO> buscar(String nome, Long idTipoProteina, Long idCategoria, Long idMarca,
            Boolean ativo, int page, int pageSize) {
        return buscar(nome, idTipoProteina, idCategoria, idMarca, ativo, false, page, pageSize);
    }

    @Override
    @Transactional
    public PageResponse<ProdutoResponseDTO> buscar(String nome, Long idTipoProteina, Long idCategoria, Long idMarca,
            Boolean ativo, boolean vitrine, int page, int pageSize) {
        TipoProteina tipo = null;
        if (idTipoProteina != null) {
            tipo = TipoProteina.valueOf(idTipoProteina);
            if (tipo == null) {
                throw ValidationException.of("idTipoProteina", "Tipo de proteína inválido.");
            }
        }
        TipoProteina filtroTipo = tipo;
        return Paginacao.executar(
                () -> produtoRepository.buscar(nome, filtroTipo, idCategoria, idMarca, ativo, vitrine),
                page, pageSize, ProdutoMapper::toResponse);
    }

    @Override
    @Transactional
    public ProdutoResponseDTO findById(long id) {
        return ProdutoMapper.toResponse(buscarProdutoOuFalhar(id));
    }

    @Override
    @Transactional
    public ProdutoResponseDTO create(ProdutoRequestDTO dto) {
        Produto produto = new Produto();
        aplicarDados(produto, dto);
        produtoRepository.persist(produto);
        return ProdutoMapper.toResponse(produto);
    }

    @Override
    @Transactional
    public ProdutoResponseDTO update(long id, ProdutoRequestDTO dto) {
        Produto produto = buscarProdutoOuFalhar(id);
        aplicarDados(produto, dto);
        return ProdutoMapper.toResponse(produto);
    }

    @Override
    @Transactional
    public void delete(long id) {
        Produto produto = buscarProdutoOuFalhar(id);
        if (pedidoRepository != null && pedidoRepository.existeComProduto(id)) {
            throw ValidationException.conflict("id",
                    "Não é possível excluir este produto pois há pedidos vinculados. Inative-o em vez de excluí-lo.");
        }
        String chaveImagem = produto.getImagemKey();
        produtoRepository.delete(produto);
        if (chaveImagem != null && storageService != null) {
            storageService.remover(chaveImagem);
        }
    }

    @Override
    @Transactional
    public ProdutoResponseDTO salvarImagem(long id, String nomeArquivo, String contentType, byte[] dados) {
        Produto produto = buscarProdutoOuFalhar(id);
        ArquivoArmazenado salvo = storageService.salvarImagem("produtos/" + id, nomeArquivo, contentType, dados);
        String chaveAntiga = produto.getImagemKey();

        produto.setImagemKey(salvo.chave());
        produto.setImagemNome(salvo.nomeArquivo());
        produto.setImagemContentType(salvo.contentType());

        if (chaveAntiga != null && !chaveAntiga.equals(salvo.chave())) {
            storageService.remover(chaveAntiga);
        }
        return ProdutoMapper.toResponse(produto);
    }

    @Override
    @Transactional
    public ArquivoArmazenado obterImagem(long id) {
        Produto produto = buscarProdutoOuFalhar(id);
        if (produto.getImagemKey() == null || produto.getImagemKey().isBlank()) {
            throw new ResourceNotFoundException("Este produto não possui imagem cadastrada.");
        }
        ArquivoArmazenado arquivo = storageService.obter(produto.getImagemKey());
        String nome = (produto.getImagemNome() != null && !produto.getImagemNome().isBlank())
                ? produto.getImagemNome()
                : arquivo.nomeArquivo();
        String tipo = (produto.getImagemContentType() != null && !produto.getImagemContentType().isBlank())
                ? produto.getImagemContentType()
                : arquivo.contentType();
        return new ArquivoArmazenado(arquivo.chave(), nome, tipo, arquivo.conteudo());
    }

    @Override
    @Transactional
    public void removerImagem(long id) {
        Produto produto = buscarProdutoOuFalhar(id);
        String chaveAntiga = produto.getImagemKey();
        produto.setImagemKey(null);
        produto.setImagemNome(null);
        produto.setImagemContentType(null);
        if (chaveAntiga != null && storageService != null) {
            storageService.remover(chaveAntiga);
        }
    }

    private void aplicarDados(Produto produto, ProdutoRequestDTO dto) {
        Textos.validarTamanhoUtil(dto.nome(), "nome", 2, 120, "O nome deve conter entre 2 e 120 caracteres.");

        Marca marca = buscarMarca(dto.idMarca());
        boolean trocouDeMarca = produto.getMarca() == null || !produto.getMarca().getId().equals(marca.getId());
        if (trocouDeMarca && !marca.isAtiva()) {
            throw ValidationException.of("idMarca", "Esta marca está inativa e não pode receber novos produtos.");
        }

        produto.setNome(dto.nome().trim());
        produto.setDescricao(Textos.limparOuNulo(dto.descricao()));
        produto.setPreco(dto.preco());
        produto.setPesoGramas(dto.pesoGramas());
        produto.setEstoque(dto.estoque());
        produto.setTipoProteina(buscarTipoProteina(dto.idTipoProteina()));
        produto.setAtivo(dto.ativo());
        produto.setCategoria(buscarCategoria(dto.idCategoria()));
        produto.setMarca(marca);
        produto.setFornecedor(buscarFornecedor(dto.idFornecedor()));
        produto.setSabores(buscarSabores(dto.idsSabores()));

        BigDecimal desconto = dto.percentualDesconto();
        if (desconto != null && desconto.compareTo(BigDecimal.ZERO) > 0) {
            produto.setPercentualDesconto(desconto);
            produto.setNomePromocao(Textos.limparOuNulo(dto.nomePromocao()));
        } else {
            produto.setPercentualDesconto(null);
            produto.setNomePromocao(null);
        }
    }

    @Override
    @Transactional
    public void aplicarPromocaoEmLote(PromocaoLoteRequestDTO dto) {
        BigDecimal desconto = dto.percentualDesconto();
        boolean temDesconto = desconto != null && desconto.compareTo(BigDecimal.ZERO) > 0;
        String nomeCampanha = temDesconto ? Textos.limparOuNulo(dto.nomePromocao()) : null;

        for (Long idProduto : dto.idsProdutos()) {
            Produto produto = buscarProdutoOuFalhar(idProduto);
            produto.setPercentualDesconto(temDesconto ? desconto : null);
            produto.setNomePromocao(nomeCampanha);
        }
    }

    private TipoProteina buscarTipoProteina(Long id) {
        TipoProteina tipo = TipoProteina.valueOf(id);
        if (tipo == null) {
            throw ValidationException.of("idTipoProteina", "Tipo de proteína inválido.");
        }
        return tipo;
    }

    private Categoria buscarCategoria(Long id) {
        Categoria categoria = categoriaRepository.findById(id);
        if (categoria == null) {
            throw ValidationException.of("idCategoria", "Categoria não encontrada.");
        }
        return categoria;
    }

    private Marca buscarMarca(Long id) {
        Marca marca = marcaRepository.findById(id);
        if (marca == null) {
            throw ValidationException.of("idMarca", "Marca não encontrada.");
        }
        return marca;
    }

    private Fornecedor buscarFornecedor(Long id) {
        Fornecedor fornecedor = fornecedorRepository.findById(id);
        if (fornecedor == null) {
            throw ValidationException.of("idFornecedor", "Fornecedor não encontrado.");
        }
        return fornecedor;
    }

    private Set<Sabor> buscarSabores(Set<Long> ids) {
        Set<Sabor> sabores = new HashSet<>();
        if (ids == null || ids.isEmpty()) {
            return sabores;
        }
        for (Long id : ids) {
            if (id == null) {
                throw ValidationException.of("idsSabores", "Sabor não encontrado: null.");
            }
        }
        for (Sabor sabor : saborRepository.findByIds(ids)) {
            if (sabor != null) {
                sabores.add(sabor);
            }
        }
        if (sabores.size() != ids.size()) {
            Set<Long> encontrados = new HashSet<>();
            for (Sabor s : sabores) {
                encontrados.add(s.getId());
            }
            for (Long id : ids) {
                if (!encontrados.contains(id)) {
                    throw ValidationException.of("idsSabores", "Sabor não encontrado: " + id + ".");
                }
            }
        }
        return sabores;
    }

    private Produto buscarProdutoOuFalhar(long id) {
        Produto produto = produtoRepository.findById(id);
        if (produto == null) {
            throw new ResourceNotFoundException("Produto não encontrado.");
        }
        return produto;
    }
}
