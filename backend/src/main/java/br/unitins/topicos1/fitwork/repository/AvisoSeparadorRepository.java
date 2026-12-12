package br.unitins.topicos1.fitwork.repository;

import java.util.List;

import br.unitins.topicos1.fitwork.model.AvisoSeparador;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class AvisoSeparadorRepository implements PanacheRepository<AvisoSeparador> {

    public List<AvisoSeparador> listarAtivosOrdenados() {
        return find("ativo = true order by ordem asc, id asc").list();
    }

    public List<AvisoSeparador> listarTodosOrdenados() {
        return find("order by ordem asc, id asc").list();
    }
}
