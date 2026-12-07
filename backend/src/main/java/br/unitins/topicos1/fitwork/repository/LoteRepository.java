package br.unitins.topicos1.fitwork.repository;

import java.util.HashMap;
import java.util.Map;

import br.unitins.topicos1.fitwork.model.Lote;
import br.unitins.topicos1.fitwork.model.StatusQualidadeLote;
import io.quarkus.hibernate.orm.panache.PanacheQuery;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class LoteRepository implements PanacheRepository<Lote> {

    public Lote findByCodigoLote(String codigoLote) {
        if (codigoLote == null || codigoLote.isBlank()) {
            return null;
        }
        return find("lower(codigoLote) = lower(?1)", codigoLote.trim()).firstResult();
    }

    public PanacheQuery<Lote> buscar(String termo, StatusQualidadeLote status, Long idFornecedor) {
        StringBuilder consulta = new StringBuilder("1 = 1");
        Map<String, Object> parametros = new HashMap<>();

        if (termo != null && !termo.isBlank()) {
            consulta.append(
                    " and (lower(codigoLote) like lower(:termo) or lower(notaFiscal) like lower(:termo) or lower(produto.nome) like lower(:termo))");
            parametros.put("termo", "%" + termo.trim() + "%");
        }
        if (status != null) {
            consulta.append(" and statusQualidade = :status");
            parametros.put("status", status);
        }
        if (idFornecedor != null) {
            consulta.append(" and fornecedor.id = :idFornecedor");
            parametros.put("idFornecedor", idFornecedor);
        }

        consulta.append(" order by dataValidade asc, id desc");
        return find(consulta.toString(), parametros);
    }
}
