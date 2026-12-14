package br.unitins.topicos1.fitwork.repository;

import java.util.List;

import br.unitins.topicos1.fitwork.model.ClienteFavorito;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class ClienteFavoritoRepository implements PanacheRepository<ClienteFavorito> {

    public List<ClienteFavorito> listarPorCliente(Long idCliente) {
        return list("cliente.id = ?1 and produto.ativo = true order by id desc", idCliente);
    }

    public ClienteFavorito findByClienteEProduto(Long idCliente, Long idProduto) {
        return find("cliente.id = ?1 and produto.id = ?2", idCliente, idProduto).firstResult();
    }
}
