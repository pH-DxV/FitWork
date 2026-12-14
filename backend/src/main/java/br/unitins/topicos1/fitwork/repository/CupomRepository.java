package br.unitins.topicos1.fitwork.repository;

import java.util.List;

import br.unitins.topicos1.fitwork.model.Cupom;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class CupomRepository implements PanacheRepository<Cupom> {

    public Cupom findByCodigo(String codigo) {
        if (codigo == null || codigo.isBlank()) {
            return null;
        }
        return find("upper(codigo) = upper(?1)", codigo.trim()).firstResult();
    }

    public boolean existeCodigoExcetoId(String codigo, Long excetoId) {
        if (codigo == null || codigo.isBlank()) {
            return false;
        }
        if (excetoId != null) {
            return count("upper(codigo) = upper(?1) and id <> ?2", codigo.trim(), excetoId) > 0;
        }
        return count("upper(codigo) = upper(?1)", codigo.trim()) > 0;
    }

    public Cupom findPrincipalPorParceiro(Long idParceiro) {
        if (idParceiro == null) {
            return null;
        }
        return find("parceiro.id = ?1 order by ativo desc, id desc", idParceiro).firstResult();
    }

    public List<Cupom> listarOrdenados() {
        return list("order by ativo desc, dataFim desc, codigo asc");
    }
}
