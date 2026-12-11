package br.unitins.topicos1.fitwork.resource;

import java.util.List;

import br.unitins.topicos1.fitwork.dto.BannerDestaqueRequestDTO;
import br.unitins.topicos1.fitwork.dto.BannerDestaqueResponseDTO;
import br.unitins.topicos1.fitwork.exception.ResourceNotFoundException;
import br.unitins.topicos1.fitwork.model.BannerDestaque;
import br.unitins.topicos1.fitwork.repository.BannerDestaqueRepository;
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

@Path("banners")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class BannerDestaqueResource {

    @Inject
    BannerDestaqueRepository repository;

    @GET
    @Path("/ativos")
    @PermitAll
    public List<BannerDestaqueResponseDTO> listarAtivos() {
        return repository.listarAtivosOrdenados().stream()
                .map(BannerDestaqueResponseDTO::valueOf)
                .toList();
    }

    @GET
    @RolesAllowed("ADMIN")
    public List<BannerDestaqueResponseDTO> listarTodos() {
        return repository.listarTodosOrdenados().stream()
                .map(BannerDestaqueResponseDTO::valueOf)
                .toList();
    }

    @GET
    @Path("/{id}")
    @RolesAllowed("ADMIN")
    public BannerDestaqueResponseDTO buscarPorId(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id) {
        return BannerDestaqueResponseDTO.valueOf(buscarOuFalhar(id));
    }

    @POST
    @RolesAllowed("ADMIN")
    @Transactional
    public Response incluir(
            @NotNull(message = "Os dados devem ser informados.") @Valid BannerDestaqueRequestDTO dto,
            @Context UriInfo uriInfo) {
        BannerDestaque banner = new BannerDestaque();
        aplicarDados(banner, dto);
        repository.persist(banner);
        BannerDestaqueResponseDTO resposta = BannerDestaqueResponseDTO.valueOf(banner);
        return Response.created(uriInfo.getAbsolutePathBuilder().path(String.valueOf(resposta.id())).build())
                .entity(resposta)
                .build();
    }

    @PUT
    @Path("/{id}")
    @RolesAllowed("ADMIN")
    @Transactional
    public BannerDestaqueResponseDTO alterar(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id,
            @NotNull(message = "Os dados devem ser informados.") @Valid BannerDestaqueRequestDTO dto) {
        BannerDestaque banner = buscarOuFalhar(id);
        aplicarDados(banner, dto);
        return BannerDestaqueResponseDTO.valueOf(banner);
    }

    @DELETE
    @Path("/{id}")
    @RolesAllowed("ADMIN")
    @Transactional
    public Response apagar(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id) {
        BannerDestaque banner = buscarOuFalhar(id);
        repository.delete(banner);
        return Response.noContent().build();
    }

    private BannerDestaque buscarOuFalhar(Long id) {
        return repository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Banner não encontrado."));
    }

    private static void aplicarDados(BannerDestaque banner, BannerDestaqueRequestDTO dto) {
        banner.setEtiqueta(dto.etiqueta().trim());
        banner.setTitulo(dto.titulo().trim());
        banner.setSubtitulo(dto.subtitulo() != null ? dto.subtitulo().trim() : null);
        banner.setCtaTexto(dto.ctaTexto().trim());
        banner.setTipoDestino(dto.tipoDestino().trim());
        banner.setParametroDestino(dto.parametroDestino() != null ? dto.parametroDestino().trim() : null);
        banner.setImagemUrl(dto.imagemUrl() != null && !dto.imagemUrl().isBlank() ? dto.imagemUrl().trim() : null);
        banner.setOrdem(dto.ordem());
        banner.setAtivo(Boolean.TRUE.equals(dto.ativo()));
    }
}
