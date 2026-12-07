package br.unitins.topicos1.fitwork.service;

import br.unitins.topicos1.fitwork.dto.LoteRequestDTO;
import br.unitins.topicos1.fitwork.dto.LoteResponseDTO;
import br.unitins.topicos1.fitwork.dto.LoteStatusRequestDTO;
import br.unitins.topicos1.fitwork.dto.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public interface LoteService {

    PageResponse<LoteResponseDTO> buscar(String termo, Long idStatusQualidade, Long idFornecedor, int page, int pageSize);

    LoteResponseDTO buscarPorId(long id);

    LoteResponseDTO registrarEntrada(@NotNull(message = "Os dados do lote devem ser informados.") @Valid LoteRequestDTO dto);

    LoteResponseDTO atualizarStatus(long id, @NotNull(message = "O status deve ser informado.") @Valid LoteStatusRequestDTO dto);
}
