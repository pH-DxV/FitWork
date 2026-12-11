package br.unitins.topicos1.fitwork.repository;

import java.util.List;

import br.unitins.topicos1.fitwork.model.BannerDestaque;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class BannerDestaqueRepository implements PanacheRepository<BannerDestaque> {

    public List<BannerDestaque> listarAtivosOrdenados() {
        return find("ativo = true order by ordem asc, id asc").list();
    }

    public List<BannerDestaque> listarTodosOrdenados() {
        return find("order by ordem asc, id asc").list();
    }
}
