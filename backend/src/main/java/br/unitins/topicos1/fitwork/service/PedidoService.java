package br.unitins.topicos1.fitwork.service;

import br.unitins.topicos1.fitwork.dto.PageResponse;
import br.unitins.topicos1.fitwork.dto.PedidoCancelamentoRequestDTO;
import br.unitins.topicos1.fitwork.dto.PedidoRequestDTO;
import br.unitins.topicos1.fitwork.dto.PedidoResponseDTO;
import br.unitins.topicos1.fitwork.dto.PedidoStatusRequestDTO;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public interface PedidoService {

    PedidoResponseDTO criar(long idCliente, @NotNull(message = "Os dados do pedido devem ser informados.") @Valid PedidoRequestDTO dto);

    PageResponse<PedidoResponseDTO> listarTodos(int page, int pageSize);

    PageResponse<PedidoResponseDTO> listarPorCliente(long idCliente, int page, int pageSize);

    PedidoResponseDTO buscarPorId(long id);

    PedidoResponseDTO cancelarPorCliente(long idPedido, long idCliente,
            @NotNull(message = "Informe o motivo do cancelamento.") @Valid PedidoCancelamentoRequestDTO dto);

    PedidoResponseDTO atualizarStatus(long id, @NotNull(message = "O status deve ser informado.") @Valid PedidoStatusRequestDTO dto);
}
