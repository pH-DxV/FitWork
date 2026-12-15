package br.unitins.topicos1.fitwork.resource;

import java.util.List;

import br.unitins.topicos1.fitwork.dto.AssinarClubeRequestDTO;
import br.unitins.topicos1.fitwork.dto.AssinaturaClubeResponseDTO;
import br.unitins.topicos1.fitwork.dto.PlanoClubeDTO;
import br.unitins.topicos1.fitwork.dto.UsuarioAutenticadoDTO;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.service.AssinaturaClubeService;
import br.unitins.topicos1.fitwork.service.AuthService;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

/**
 * Clube FitWork (assinatura mensal). As regras ficam no AssinaturaClubeService;
 * este recurso apenas identifica o cliente autenticado e delega.
 */
@Path("clube")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AssinaturaClubeResource {

    @Inject
    AssinaturaClubeService service;

    @Inject
    AuthService authService;

    @Inject
    SecurityIdentity securityIdentity;

    @GET
    @Path("/planos")
    @PermitAll
    public List<PlanoClubeDTO> listarPlanos() {
        return service.listarPlanos();
    }

    @GET
    @Path("/minha-assinatura")
    @RolesAllowed({ "CLIENTE", "ADMIN" })
    public Response minhaAssinatura() {
        Long idCliente = idClienteAtualOuNulo();
        AssinaturaClubeResponseDTO ativa = idCliente != null ? service.buscarAtiva(idCliente) : null;
        if (ativa == null) {
            return Response.noContent().build();
        }
        return Response.ok(ativa).build();
    }

    @POST
    @Path("/assinar")
    @RolesAllowed({ "CLIENTE", "ADMIN" })
    public Response assinar(@NotNull(message = "Informe os dados da assinatura.") @Valid AssinarClubeRequestDTO dto) {
        Long idCliente = idClienteAtualOuNulo();
        if (idCliente == null) {
            throw ValidationException.of("cliente",
                    "É necessário estar autenticado com uma conta de cliente para assinar o Clube FitWork.");
        }
        return Response.status(Response.Status.CREATED)
                .entity(service.assinar(idCliente, dto))
                .build();
    }

    @DELETE
    @Path("/minha-assinatura")
    @RolesAllowed({ "CLIENTE", "ADMIN" })
    public Response cancelarMinhaAssinatura() {
        Long idCliente = idClienteAtualOuNulo();
        if (idCliente == null) {
            throw ValidationException.of("cliente", "Somente clientes possuem assinatura do Clube FitWork.");
        }
        service.cancelar(idCliente);
        return Response.noContent().build();
    }

    private Long idClienteAtualOuNulo() {
        UsuarioAutenticadoDTO usuario = authService.obterUsuarioAtual(securityIdentity);
        return usuario.cliente() != null ? usuario.cliente().id() : null;
    }
}
