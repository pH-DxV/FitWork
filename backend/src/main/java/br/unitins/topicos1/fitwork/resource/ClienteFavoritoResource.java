package br.unitins.topicos1.fitwork.resource;

import java.util.List;

import br.unitins.topicos1.fitwork.dto.ProdutoResponseDTO;
import br.unitins.topicos1.fitwork.dto.UsuarioAutenticadoDTO;
import br.unitins.topicos1.fitwork.exception.ResourceNotFoundException;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.mapper.ProdutoMapper;
import br.unitins.topicos1.fitwork.model.Cliente;
import br.unitins.topicos1.fitwork.model.ClienteFavorito;
import br.unitins.topicos1.fitwork.model.Produto;
import br.unitins.topicos1.fitwork.repository.ClienteFavoritoRepository;
import br.unitins.topicos1.fitwork.repository.ClienteRepository;
import br.unitins.topicos1.fitwork.repository.ProdutoRepository;
import br.unitins.topicos1.fitwork.service.AuthService;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.validation.constraints.Positive;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("clientes/me/favoritos")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@RolesAllowed({ "CLIENTE", "ADMIN" })
public class ClienteFavoritoResource {

    @Inject
    ClienteFavoritoRepository favoritoRepository;

    @Inject
    ClienteRepository clienteRepository;

    @Inject
    ProdutoRepository produtoRepository;

    @Inject
    AuthService authService;

    @Inject
    SecurityIdentity securityIdentity;

    @GET
    @Transactional
    public List<ProdutoResponseDTO> listarMeusFavoritos() {
        UsuarioAutenticadoDTO usuario = authService.obterUsuarioAtual(securityIdentity);
        if (usuario.cliente() == null) {
            return List.of();
        }
        return favoritoRepository.listarPorCliente(usuario.cliente().id()).stream()
                .map(fav -> ProdutoMapper.toResponse(fav.getProduto()))
                .toList();
    }

    @POST
    @Path("/{idProduto}")
    @Transactional
    public Response favoritar(@PathParam("idProduto") @Positive Long idProduto) {
        Cliente cliente = resolverClienteAutenticado();
        Produto produto = produtoRepository.findById(idProduto);
        if (produto == null || !produto.isAtivo()) {
            throw new ResourceNotFoundException("Produto não encontrado.");
        }
        ClienteFavorito existente = favoritoRepository.findByClienteEProduto(cliente.getId(), idProduto);
        if (existente == null) {
            ClienteFavorito novo = new ClienteFavorito();
            novo.setCliente(cliente);
            novo.setProduto(produto);
            favoritoRepository.persist(novo);
        }
        return Response.noContent().build();
    }

    @DELETE
    @Path("/{idProduto}")
    @Transactional
    public Response desfavoritar(@PathParam("idProduto") @Positive Long idProduto) {
        UsuarioAutenticadoDTO usuario = authService.obterUsuarioAtual(securityIdentity);
        if (usuario.cliente() != null) {
            ClienteFavorito existente = favoritoRepository.findByClienteEProduto(usuario.cliente().id(), idProduto);
            if (existente != null) {
                favoritoRepository.delete(existente);
            }
        }
        return Response.noContent().build();
    }

    private Cliente resolverClienteAutenticado() {
        UsuarioAutenticadoDTO usuario = authService.obterUsuarioAtual(securityIdentity);
        if (usuario.cliente() == null) {
            throw ValidationException.of("cliente",
                    "Faça login com uma conta de cliente para salvar produtos nos favoritos.");
        }
        Cliente cliente = clienteRepository.findById(usuario.cliente().id());
        if (cliente == null) {
            throw new ResourceNotFoundException("Cadastro de cliente não encontrado.");
        }
        return cliente;
    }
}
