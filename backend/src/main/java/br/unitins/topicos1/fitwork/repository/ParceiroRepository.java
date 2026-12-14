package br.unitins.topicos1.fitwork.repository;

import java.util.List;

import br.unitins.topicos1.fitwork.model.Parceiro;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class ParceiroRepository implements PanacheRepository<Parceiro> {

    public List<Parceiro> listarPublicos(String categoria) {
        if (categoria != null && !categoria.isBlank()) {
            return list("status = 'APROVADO' and upper(categoria) = upper(?1) order by nome", categoria.trim());
        }
        return list("status = 'APROVADO' order by nome");
    }

    public List<Parceiro> listarTodos(String status) {
        if (status != null && !status.isBlank()) {
            return list("upper(status) = upper(?1) order by dataCadastro desc, id desc", status.trim());
        }
        return list("order by dataCadastro desc, id desc");
    }

    public Parceiro buscarPorClienteOuEmail(Long idCliente, String email) {
        if (idCliente != null) {
            Parceiro porCliente = find("cliente.id = ?1 order by id desc", idCliente).firstResult();
            if (porCliente != null) {
                return porCliente;
            }
        }
        if (email != null && !email.isBlank()) {
            return find("lower(email) = lower(?1) order by id desc", email.trim()).firstResult();
        }
        return null;
    }

    public boolean existeInstagramAprovadoOuPendente(String instagram, Long excetoId) {
        if (instagram == null || instagram.isBlank()) {
            return false;
        }
        if (excetoId != null) {
            return count("lower(instagram) = lower(?1) and status <> 'REJEITADO' and id <> ?2",
                    instagram.trim(), excetoId) > 0;
        }
        return count("lower(instagram) = lower(?1) and status <> 'REJEITADO'", instagram.trim()) > 0;
    }
}
