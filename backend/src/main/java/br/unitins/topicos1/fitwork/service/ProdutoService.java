package br.unitins.topicos1.fitwork.service;

import br.unitins.topicos1.fitwork.dto.PageResponse;
import br.unitins.topicos1.fitwork.dto.ProdutoRequestDTO;
import br.unitins.topicos1.fitwork.dto.ProdutoResponseDTO;
import br.unitins.topicos1.fitwork.dto.PromocaoLoteRequestDTO;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public interface ProdutoService {

    PageResponse<ProdutoResponseDTO> findAll(int page, int pageSize);

    PageResponse<ProdutoResponseDTO> findByNome(String nome, int page, int pageSize);

    /**
     * Listagem com filtros opcionais: nome, tipo de proteína, categoria e marca.
     */
    PageResponse<ProdutoResponseDTO> buscar(String nome, Long idTipoProteina, Long idCategoria, Long idMarca,
            int page, int pageSize);

    /**
     * Listagem com filtros opcionais: nome, tipo de proteína, categoria, marca e status ativo.
     */
    PageResponse<ProdutoResponseDTO> buscar(String nome, Long idTipoProteina, Long idCategoria, Long idMarca,
            Boolean ativo, int page, int pageSize);

    default PageResponse<ProdutoResponseDTO> buscar(String nome, Long idTipoProteina, Long idCategoria, Long idMarca,
            Boolean ativo, boolean vitrine, int page, int pageSize) {
        return buscar(nome, idTipoProteina, idCategoria, idMarca, ativo, page, pageSize);
    }

    ProdutoResponseDTO findById(long id);

    ProdutoResponseDTO create(@NotNull(message = "Os dados devem ser informados.") @Valid ProdutoRequestDTO dto);

    ProdutoResponseDTO update(long id, @NotNull(message = "Os dados devem ser informados.") @Valid ProdutoRequestDTO dto);

    void aplicarPromocaoEmLote(@NotNull(message = "Os dados da promoção devem ser informados.") @Valid PromocaoLoteRequestDTO dto);

    void delete(long id);

    ProdutoResponseDTO salvarImagem(long id, String nomeArquivo, String contentType, byte[] dados);

    ArquivoArmazenado obterImagem(long id);

    void removerImagem(long id);
}
