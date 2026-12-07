package br.unitins.topicos1.fitwork.mapper;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

import br.unitins.topicos1.fitwork.dto.LoteResponseDTO;
import br.unitins.topicos1.fitwork.model.Lote;

public final class LoteMapper {

    private LoteMapper() {
    }

    public static LoteResponseDTO toResponse(Lote lote) {
        if (lote == null) {
            return null;
        }
        long diasParaVencer = ChronoUnit.DAYS.between(LocalDate.now(), lote.getDataValidade());

        return new LoteResponseDTO(
                lote.getId(),
                lote.getProduto().getId(),
                lote.getProduto().getNome(),
                lote.getProduto().getEstoque(),
                lote.getFornecedor() != null ? lote.getFornecedor().getId() : null,
                lote.getFornecedor() != null ? lote.getFornecedor().getRazaoSocial() : null,
                lote.getSabor() != null ? lote.getSabor().getId() : null,
                lote.getSabor() != null ? lote.getSabor().getNome() : null,
                lote.getCodigoLote(),
                lote.getNotaFiscal(),
                lote.getDataFabricacao(),
                lote.getDataValidade(),
                diasParaVencer,
                lote.getQuantidadeInicial(),
                lote.getQuantidadeAtual(),
                lote.getCustoUnitario(),
                lote.isLaudoHplcAprovado(),
                lote.getStatusQualidade());
    }
}
