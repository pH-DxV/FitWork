package br.unitins.topicos1.fitwork.resource;

import java.util.List;
import java.util.Map;

import br.unitins.topicos1.fitwork.dto.CupomRequestDTO;
import br.unitins.topicos1.fitwork.dto.CupomResponseDTO;
import br.unitins.topicos1.fitwork.dto.CupomValidacaoRequestDTO;
import br.unitins.topicos1.fitwork.dto.CupomValidacaoResponseDTO;
import br.unitins.topicos1.fitwork.service.CupomService;
import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.DefaultValue;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;

@Path("cupons")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class CupomResource {

    @Inject
    CupomService service;

    @POST
    @Path("/validar")
    @PermitAll
    public CupomValidacaoResponseDTO validar(
            @NotNull(message = "Os dados para validação do cupom devem ser informados.") @Valid CupomValidacaoRequestDTO dto) {
        return service.validarParaCarrinho(dto);
    }

    @GET
    @Path("/sugerir-codigo")
    @RolesAllowed("ADMIN")
    public Map<String, String> sugerirCodigo(
            @QueryParam("nome") @DefaultValue("FITWORK") String nome,
            @QueryParam("percentual") @DefaultValue("10") int percentual,
            @QueryParam("excetoId") Long excetoId) {
        return Map.of("codigo", service.sugerirCodigoUnico(nome, percentual, excetoId));
    }

    @GET
    @RolesAllowed("ADMIN")
    public List<CupomResponseDTO> listarTodos() {
        return service.listarTodos();
    }

    @GET
    @Path("/{id}")
    @RolesAllowed("ADMIN")
    public CupomResponseDTO buscarPorId(@PathParam("id") @Positive Long id) {
        return service.buscarPorId(id);
    }

    @POST
    @RolesAllowed("ADMIN")
    public Response criar(@NotNull @Valid CupomRequestDTO dto, @Context UriInfo uriInfo) {
        CupomResponseDTO criado = service.criar(dto);
        return Response.created(uriInfo.getAbsolutePathBuilder().path(String.valueOf(criado.id())).build())
                .entity(criado)
                .build();
    }

    @PUT
    @Path("/{id}")
    @RolesAllowed("ADMIN")
    public CupomResponseDTO atualizar(@PathParam("id") @Positive Long id, @NotNull @Valid CupomRequestDTO dto) {
        return service.atualizar(id, dto);
    }

    @DELETE
    @Path("/{id}")
    @RolesAllowed("ADMIN")
    public Response excluir(@PathParam("id") @Positive Long id) {
        service.excluir(id);
        return Response.noContent().build();
    }
}
