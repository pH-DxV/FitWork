package br.unitins.topicos1.fitwork.repository;

import br.unitins.topicos1.fitwork.model.Pedido;
import io.quarkus.hibernate.orm.panache.PanacheQuery;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class PedidoRepository implements PanacheRepository<Pedido> {

    public PanacheQuery<Pedido> findAllOrdered() {
        return find("order by dataCadastro desc, id desc");
    }

    public PanacheQuery<Pedido> findByCliente(Long idCliente) {
        return find("cliente.id = ?1 order by dataCadastro desc, id desc", idCliente);
    }

    public boolean existeComCliente(Long idCliente) {
        return count("cliente.id = ?1", idCliente) > 0;
    }

    public boolean existeComProduto(Long idProduto) {
        return count("select count(i) from ItemPedido i where i.produto.id = ?1", idProduto) > 0;
    }
}
