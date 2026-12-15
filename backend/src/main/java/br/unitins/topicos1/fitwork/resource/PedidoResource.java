package br.unitins.topicos1.fitwork.resource;

import br.unitins.topicos1.fitwork.dto.PageResponse;
import br.unitins.topicos1.fitwork.dto.PedidoCancelamentoRequestDTO;
import br.unitins.topicos1.fitwork.dto.PedidoRequestDTO;
import br.unitins.topicos1.fitwork.dto.PedidoResponseDTO;
import br.unitins.topicos1.fitwork.dto.PedidoStatusRequestDTO;
import br.unitins.topicos1.fitwork.dto.UsuarioAutenticadoDTO;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.service.AuthService;
import br.unitins.topicos1.fitwork.service.PedidoService;
import io.quarkus.security.ForbiddenException;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DefaultValue;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PATCH;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;

@Path("pedidos")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class PedidoResource {

    @Inject
    PedidoService service;

    @Inject
    AuthService authService;

    @Inject
    SecurityIdentity securityIdentity;

    @GET
    @RolesAllowed("ADMIN")
    public PageResponse<PedidoResponseDTO> listarTodos(
            @QueryParam("page") @DefaultValue("0") int page,
            @QueryParam("pageSize") @DefaultValue("10") int pageSize) {
        return service.listarTodos(page, pageSize);
    }

    @GET
    @Path("/me")
    @RolesAllowed({ "CLIENTE", "ADMIN" })
    public PageResponse<PedidoResponseDTO> meusPedidos(
            @QueryParam("page") @DefaultValue("0") int page,
            @QueryParam("pageSize") @DefaultValue("20") int pageSize) {
        UsuarioAutenticadoDTO usuario = authService.obterUsuarioAtual(securityIdentity);
        if (usuario.cliente() == null) {
            return new PageResponse<>(java.util.List.of(), page, pageSize, 0L, 0);
        }
        return service.listarPorCliente(usuario.cliente().id(), page, pageSize);
    }

    @GET
    @Path("/{id}")
    @RolesAllowed({ "CLIENTE", "ADMIN" })
    public PedidoResponseDTO buscarPorId(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id) {
        PedidoResponseDTO pedido = service.buscarPorId(id);
        if (!securityIdentity.hasRole("ADMIN")) {
            UsuarioAutenticadoDTO usuario = authService.obterUsuarioAtual(securityIdentity);
            if (usuario.cliente() == null || !pedido.idCliente().equals(usuario.cliente().id())) {
                throw new ForbiddenException("Você só tem permissão para acessar os seus próprios pedidos.");
            }
        }
        return pedido;
    }

    @POST
    @RolesAllowed({ "CLIENTE", "ADMIN" })
    public Response criar(
            @NotNull(message = "Os dados do pedido devem ser informados.") @Valid PedidoRequestDTO dto,
            @Context UriInfo uriInfo) {
        UsuarioAutenticadoDTO usuario = authService.obterUsuarioAtual(securityIdentity);
        if (usuario.cliente() == null) {
            throw ValidationException.of("cliente",
                    "É necessário possuir um cadastro de cliente vinculado para finalizar pedidos.");
        }
        PedidoResponseDTO criado = service.criar(usuario.cliente().id(), dto);
        return Response.created(uriInfo.getAbsolutePathBuilder().path(String.valueOf(criado.id())).build())
                .entity(criado)
                .build();
    }

    @PATCH
    @Path("/{id}/cancelar")
    @RolesAllowed({ "CLIENTE", "ADMIN" })
    public PedidoResponseDTO cancelar(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id,
            @NotNull(message = "Informe o motivo do cancelamento.") @Valid PedidoCancelamentoRequestDTO dto) {
        UsuarioAutenticadoDTO usuario = authService.obterUsuarioAtual(securityIdentity);
        if (usuario.cliente() == null) {
            throw new ForbiddenException("Somente o cliente dono do pedido pode cancelá-lo por aqui.");
        }
        return service.cancelarPorCliente(id, usuario.cliente().id(), dto);
    }

    @PATCH
    @Path("/{id}/status")
    @RolesAllowed("ADMIN")
    public PedidoResponseDTO atualizarStatus(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id,
            @NotNull(message = "O status deve ser informado.") @Valid PedidoStatusRequestDTO dto) {
        return service.atualizarStatus(id, dto);
    }
}
