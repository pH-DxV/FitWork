package br.unitins.topicos1.fitwork.resource;

import java.util.List;

import br.unitins.topicos1.fitwork.dto.AvisoSeparadorRequestDTO;
import br.unitins.topicos1.fitwork.dto.AvisoSeparadorResponseDTO;
import br.unitins.topicos1.fitwork.exception.ResourceNotFoundException;
import br.unitins.topicos1.fitwork.model.AvisoSeparador;
import br.unitins.topicos1.fitwork.repository.AvisoSeparadorRepository;
import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;

@Path("avisos")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AvisoSeparadorResource {

    @Inject
    AvisoSeparadorRepository repository;

    @GET
    @Path("/ativos")
    @PermitAll
    public List<AvisoSeparadorResponseDTO> listarAtivos() {
        return repository.listarAtivosOrdenados().stream()
                .map(AvisoSeparadorResponseDTO::valueOf)
                .toList();
    }

    @GET
    @RolesAllowed("ADMIN")
    public List<AvisoSeparadorResponseDTO> listarTodos() {
        return repository.listarTodosOrdenados().stream()
                .map(AvisoSeparadorResponseDTO::valueOf)
                .toList();
    }

    @GET
    @Path("/{id}")
    @RolesAllowed("ADMIN")
    public AvisoSeparadorResponseDTO buscarPorId(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id) {
        return AvisoSeparadorResponseDTO.valueOf(buscarOuFalhar(id));
    }

    @POST
    @RolesAllowed("ADMIN")
    @Transactional
    public Response incluir(
            @NotNull(message = "Os dados devem ser informados.") @Valid AvisoSeparadorRequestDTO dto,
            @Context UriInfo uriInfo) {
        AvisoSeparador aviso = new AvisoSeparador();
        aplicarDados(aviso, dto);
        repository.persist(aviso);
        AvisoSeparadorResponseDTO resposta = AvisoSeparadorResponseDTO.valueOf(aviso);
        return Response.created(uriInfo.getAbsolutePathBuilder().path(String.valueOf(resposta.id())).build())
                .entity(resposta)
                .build();
    }

    @PUT
    @Path("/{id}")
    @RolesAllowed("ADMIN")
    @Transactional
    public AvisoSeparadorResponseDTO alterar(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id,
            @NotNull(message = "Os dados devem ser informados.") @Valid AvisoSeparadorRequestDTO dto) {
        AvisoSeparador aviso = buscarOuFalhar(id);
        aplicarDados(aviso, dto);
        return AvisoSeparadorResponseDTO.valueOf(aviso);
    }

    @DELETE
    @Path("/{id}")
    @RolesAllowed("ADMIN")
    @Transactional
    public Response apagar(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id) {
        AvisoSeparador aviso = buscarOuFalhar(id);
        repository.delete(aviso);
        return Response.noContent().build();
    }

    private AvisoSeparador buscarOuFalhar(Long id) {
        return repository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Aviso não encontrado."));
    }

    private static void aplicarDados(AvisoSeparador aviso, AvisoSeparadorRequestDTO dto) {
        aviso.setTexto(dto.texto().trim());
        aviso.setLinkDestino(dto.linkDestino() != null && !dto.linkDestino().isBlank() ? dto.linkDestino().trim() : null);
        aviso.setOrdem(dto.ordem());
        aviso.setAtivo(Boolean.TRUE.equals(dto.ativo()));
    }
}
