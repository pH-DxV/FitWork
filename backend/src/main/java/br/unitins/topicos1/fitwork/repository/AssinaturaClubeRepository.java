package br.unitins.topicos1.fitwork.repository;

import java.util.List;

import br.unitins.topicos1.fitwork.model.AssinaturaClube;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class AssinaturaClubeRepository implements PanacheRepository<AssinaturaClube> {

    public AssinaturaClube findAtivaOuRecentePorCliente(Long idCliente) {
        if (idCliente == null) {
            return null;
        }
        AssinaturaClube ativa = find("cliente.id = ?1 and status = 'ATIVA' order by id desc", idCliente).firstResult();
        if (ativa != null) {
            return ativa;
        }
        return find("cliente.id = ?1 order by id desc", idCliente).firstResult();
    }

    public AssinaturaClube findAtivaPorCliente(Long idCliente) {
        if (idCliente == null) {
            return null;
        }
        return find("cliente.id = ?1 and status = 'ATIVA' order by id desc", idCliente).firstResult();
    }

    public List<AssinaturaClube> listarAtivasPorCliente(Long idCliente) {
        return list("cliente.id = ?1 and status = 'ATIVA'", idCliente);
    }
}
