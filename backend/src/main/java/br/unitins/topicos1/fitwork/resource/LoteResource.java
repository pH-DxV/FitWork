package br.unitins.topicos1.fitwork.resource;

import br.unitins.topicos1.fitwork.dto.LoteRequestDTO;
import br.unitins.topicos1.fitwork.dto.LoteResponseDTO;
import br.unitins.topicos1.fitwork.dto.LoteStatusRequestDTO;
import br.unitins.topicos1.fitwork.dto.PageResponse;
import br.unitins.topicos1.fitwork.service.LoteService;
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

@Path("lotes")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@RolesAllowed("ADMIN")
public class LoteResource {

    @Inject
    LoteService service;

    @GET
    public PageResponse<LoteResponseDTO> buscar(
            @QueryParam("termo") String termo,
            @QueryParam("idStatusQualidade") Long idStatusQualidade,
            @QueryParam("idFornecedor") Long idFornecedor,
            @QueryParam("page") @DefaultValue("0") int page,
            @QueryParam("pageSize") @DefaultValue("50") int pageSize) {
        return service.buscar(termo, idStatusQualidade, idFornecedor, page, pageSize);
    }

    @GET
    @Path("/{id}")
    public LoteResponseDTO buscarPorId(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id) {
        return service.buscarPorId(id);
    }

    @POST
    public Response registrarEntrada(
            @NotNull(message = "Os dados do lote devem ser informados.") @Valid LoteRequestDTO dto,
            @Context UriInfo uriInfo) {
        LoteResponseDTO criado = service.registrarEntrada(dto);
        return Response.created(uriInfo.getAbsolutePathBuilder().path(String.valueOf(criado.id())).build())
                .entity(criado)
                .build();
    }

    @PATCH
    @Path("/{id}/status")
    public LoteResponseDTO atualizarStatus(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id,
            @NotNull(message = "O status deve ser informado.") @Valid LoteStatusRequestDTO dto) {
        return service.atualizarStatus(id, dto);
    }
}
