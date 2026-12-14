package br.unitins.topicos1.fitwork.resource;

import java.io.IOException;
import java.nio.file.Files;
import java.util.List;

import org.jboss.resteasy.reactive.RestForm;
import org.jboss.resteasy.reactive.multipart.FileUpload;

import br.unitins.topicos1.fitwork.dto.BannerDestaqueRequestDTO;
import br.unitins.topicos1.fitwork.dto.BannerDestaqueResponseDTO;
import br.unitins.topicos1.fitwork.exception.ResourceNotFoundException;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.model.BannerDestaque;
import br.unitins.topicos1.fitwork.repository.BannerDestaqueRepository;
import br.unitins.topicos1.fitwork.service.ArquivoArmazenado;
import br.unitins.topicos1.fitwork.service.StorageService;
import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.DefaultValue;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PATCH;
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

@Path("banners")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class BannerDestaqueResource {

    @Inject
    BannerDestaqueRepository repository;

    @Inject
    StorageService storageService;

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
        String chave = banner.getImagemKey();
        repository.delete(banner);
        if (chave != null && storageService != null) {
            storageService.remover(chave);
        }
        return Response.noContent().build();
    }

    @PATCH
    @Path("/{id}/imagem")
    @RolesAllowed("ADMIN")
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    @Transactional
    public BannerDestaqueResponseDTO uploadImagem(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id,
            @RestForm("arquivo") FileUpload arquivo) {
        if (arquivo == null || arquivo.uploadedFile() == null || arquivo.size() <= 0) {
            throw ValidationException.of("arquivo", "O arquivo de imagem do banner deve ser enviado.");
        }
        if (arquivo.size() > StorageService.TAMANHO_MAXIMO_BYTES) {
            throw ValidationException.of("arquivo", "A imagem deve ter no máximo 5 MB.");
        }
        try {
            byte[] dados = Files.readAllBytes(arquivo.uploadedFile());
            BannerDestaque banner = buscarOuFalhar(id);
            ArquivoArmazenado salvo = storageService.salvarImagem("banners/" + id, arquivo.fileName(),
                    arquivo.contentType(), dados);
            String chaveAntiga = banner.getImagemKey();
            banner.setImagemKey(salvo.chave());
            banner.setImagemNome(salvo.nomeArquivo());
            banner.setImagemContentType(salvo.contentType());
            if (chaveAntiga != null && !chaveAntiga.equals(salvo.chave())) {
                storageService.remover(chaveAntiga);
            }
            return BannerDestaqueResponseDTO.valueOf(banner);
        } catch (IOException e) {
            throw ValidationException.of("arquivo", "Não foi possível ler a imagem enviada.");
        }
    }

    @GET
    @Path("/{id}/imagem")
    @PermitAll
    @Produces({ "image/jpeg", "image/png", "image/webp", MediaType.APPLICATION_OCTET_STREAM })
    public Response obterImagem(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id,
            @QueryParam("download") @DefaultValue("false") boolean download) {
        BannerDestaque banner = buscarOuFalhar(id);
        if (banner.getImagemKey() == null || banner.getImagemKey().isBlank()) {
            throw new ResourceNotFoundException("Este banner não possui imagem enviada.");
        }
        ArquivoArmazenado imagem = storageService.obter(banner.getImagemKey());
        String disposicao = (download ? "attachment" : "inline")
                + "; filename=\"" + imagem.nomeArquivo().replace("\"", "") + "\"";
        return Response.ok(imagem.conteudo(), imagem.contentType())
                .header("Content-Disposition", disposicao)
                .header("Cache-Control", "no-cache")
                .build();
    }

    @DELETE
    @Path("/{id}/imagem")
    @RolesAllowed("ADMIN")
    @Transactional
    public Response removerImagem(
            @PathParam("id") @Positive(message = "O id deve ser positivo.") Long id) {
        BannerDestaque banner = buscarOuFalhar(id);
        String chave = banner.getImagemKey();
        banner.setImagemKey(null);
        banner.setImagemNome(null);
        banner.setImagemContentType(null);
        if (chave != null && storageService != null) {
            storageService.remover(chave);
        }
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
