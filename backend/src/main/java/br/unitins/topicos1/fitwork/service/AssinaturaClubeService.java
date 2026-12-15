package br.unitins.topicos1.fitwork.service;

import java.util.List;

import br.unitins.topicos1.fitwork.dto.AssinarClubeRequestDTO;
import br.unitins.topicos1.fitwork.dto.AssinaturaClubeResponseDTO;
import br.unitins.topicos1.fitwork.dto.PlanoClubeDTO;
import br.unitins.topicos1.fitwork.model.PlanoClube;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public interface AssinaturaClubeService {

    List<PlanoClubeDTO> listarPlanos();

    /** Assinatura ATIVA do cliente ou null. */
    AssinaturaClubeResponseDTO buscarAtiva(long idCliente);

    AssinaturaClubeResponseDTO assinar(long idCliente,
            @NotNull(message = "Informe os dados da assinatura.") @Valid AssinarClubeRequestDTO dto);

    void cancelar(long idCliente);

    /** Plano ATIVO do cliente, usado para aplicar os benefícios nas compras da loja; null se não assinante. */
    PlanoClube planoAtivo(long idCliente);
}
