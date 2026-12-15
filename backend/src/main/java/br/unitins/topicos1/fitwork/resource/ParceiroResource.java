package br.unitins.topicos1.fitwork.resource;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.hibernate.validator.constraints.Length;

import br.unitins.topicos1.fitwork.dto.CupomRequestDTO;
import br.unitins.topicos1.fitwork.dto.ParceiroAdminDTO;
import br.unitins.topicos1.fitwork.dto.ParceiroPublicoDTO;
import br.unitins.topicos1.fitwork.dto.SolicitacaoParceriaRequestDTO;
import br.unitins.topicos1.fitwork.dto.UsuarioAutenticadoDTO;
import br.unitins.topicos1.fitwork.exception.ResourceNotFoundException;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.model.Cliente;
import br.unitins.topicos1.fitwork.model.Cupom;
import br.unitins.topicos1.fitwork.model.Parceiro;
import br.unitins.topicos1.fitwork.repository.ClienteRepository;
import br.unitins.topicos1.fitwork.repository.CupomRepository;
import br.unitins.topicos1.fitwork.repository.ParceiroRepository;
import br.unitins.topicos1.fitwork.service.AuthService;
import br.unitins.topicos1.fitwork.service.CupomService;
import br.unitins.topicos1.fitwork.service.Textos;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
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

@Path("parceiros")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ParceiroResource {

    public record AtualizacaoStatusParceiroDTO(
        @NotBlank
        @Pattern(regexp = "PENDENTE|APROVADO|REJEITADO", message = "Status inválido.")
        String status,
        @Length(max = 255)
        String observacaoAdmin,
        @Length(max = 500)
        String fotoUrl
    ) {
    }

    public record GerarCupomParceiroDTO(
        @Length(max = 20)
        String codigoPersonalizado,
        @NotNull
        @DecimalMin("1.00")
        @DecimalMax("50.00")
        BigDecimal percentualDesconto,
        LocalDateTime dataInicio,
        LocalDateTime dataFim,
        @Min(1)
        Integer limiteUsosTotal,
        @DecimalMin("0.00")
        BigDecimal valorMinimoPedido
    ) {
    }

    public record AtualizarBrindesDTO(
        @NotNull @Min(0) Integer brindesEntregues
    ) {
    }

    @Inject
    ParceiroRepository repository;

    @Inject
    CupomRepository cupomRepository;

    @Inject
    CupomService cupomService;

    @Inject
    ClienteRepository clienteRepository;

    @Inject
    AuthService authService;

    @Inject
    SecurityIdentity securityIdentity;

    @GET
    @Path("/publicos")
    @PermitAll
    @Transactional
    public List<ParceiroPublicoDTO> listarPublicos(@QueryParam("categoria") String categoria) {
        return repository.listarPublicos(categoria).stream()
                .map(p -> ParceiroPublicoDTO.valueOf(p, cupomRepository.findPrincipalPorParceiro(p.getId())))
                .toList();
    }

    @POST
    @Path("/solicitacoes")
    @PermitAll
    @Transactional
    public Response solicitarParceria(
            @NotNull(message = "Informe os dados da solicitação.") @Valid SolicitacaoParceriaRequestDTO dto,
            @Context UriInfo uriInfo) {
        String handle = normalizarInstagram(dto.instagram());
        if (repository.existeInstagramAprovadoOuPendente(handle, null)) {
            throw ValidationException.conflict("instagram",
                    "Já existe uma parceria ativa ou solicitação em análise para @" + handle + ".");
        }

        Parceiro p = new Parceiro();
        p.setNome(dto.nome().trim());
        p.setInstagram(handle);
        p.setCategoria(dto.categoria().trim().toUpperCase());
        p.setFaixaSeguidores(dto.faixaSeguidores().trim());
        p.setEmail(dto.email().trim().toLowerCase());
        p.setWhatsapp(Textos.somenteDigitos(dto.whatsapp()));
        p.setMotivacao(dto.motivacao().trim());
        p.setSugestaoCupom(CupomService.normalizarCodigo(dto.sugestaoCupom()));
        p.setFotoUrl(Textos.limparOuNulo(dto.fotoUrl()));
        p.setStatus("PENDENTE");
        p.setSaldoCashback(BigDecimal.ZERO);
        p.setBrindesEntregues(0);

        if (securityIdentity != null && !securityIdentity.isAnonymous()) {
            try {
                UsuarioAutenticadoDTO usuario = authService.obterUsuarioAtual(securityIdentity);
                if (usuario.cliente() != null) {
                    Cliente cli = clienteRepository.findById(usuario.cliente().id());
                    p.setCliente(cli);
                }
            } catch (RuntimeException ignored) {
                // solicitação pública continua normalmente
            }
        }

        repository.persist(p);
        ParceiroPublicoDTO resumo = ParceiroPublicoDTO.valueOf(p);
        return Response.created(uriInfo.getAbsolutePathBuilder().path(String.valueOf(p.getId())).build())
                .entity(resumo)
                .build();
    }

    @GET
    @Path("/me")
    @RolesAllowed({ "CLIENTE", "ADMIN" })
    @Transactional
    public Response minhaParceria() {
        UsuarioAutenticadoDTO usuario = authService.obterUsuarioAtual(securityIdentity);
        Long idCliente = usuario.cliente() != null ? usuario.cliente().id() : null;
        Parceiro p = repository.buscarPorClienteOuEmail(idCliente, usuario.email());
        if (p == null) {
            return Response.noContent().build();
        }
        Cupom cupom = cupomRepository.findPrincipalPorParceiro(p.getId());
        return Response.ok(ParceiroAdminDTO.valueOf(p, cupom)).build();
    }

    @GET
    @RolesAllowed("ADMIN")
    @Transactional
    public List<ParceiroAdminDTO> listarAdmin(@QueryParam("status") String status) {
        return repository.listarTodos(status).stream()
                .map(p -> ParceiroAdminDTO.valueOf(p, cupomRepository.findPrincipalPorParceiro(p.getId())))
                .toList();
    }

    @PATCH
    @Path("/{id}/status")
    @RolesAllowed("ADMIN")
    @Transactional
    public ParceiroAdminDTO atualizarStatus(
            @PathParam("id") @Positive Long id,
            @NotNull @Valid AtualizacaoStatusParceiroDTO dto) {
        Parceiro p = buscarOuFalhar(id);
        p.setStatus(dto.status().trim().toUpperCase());
        p.setObservacaoAdmin(Textos.limparOuNulo(dto.observacaoAdmin()));
        if (dto.fotoUrl() != null) {
            p.setFotoUrl(Textos.limparOuNulo(dto.fotoUrl()));
        }
        Cupom cupom = cupomRepository.findPrincipalPorParceiro(p.getId());
        if ("REJEITADO".equals(p.getStatus()) && cupom != null) {
            cupom.setAtivo(false);
        }
        return ParceiroAdminDTO.valueOf(p, cupom);
    }

    @POST
    @Path("/{id}/gerar-cupom")
    @RolesAllowed("ADMIN")
    @Transactional
    public ParceiroAdminDTO gerarOuAtualizarCupom(
            @PathParam("id") @Positive Long id,
            @NotNull @Valid GerarCupomParceiroDTO dto) {
        Parceiro p = buscarOuFalhar(id);
        if (!"APROVADO".equalsIgnoreCase(p.getStatus())) {
            p.setStatus("APROVADO");
        }
        Cupom existente = cupomRepository.findPrincipalPorParceiro(p.getId());
        Long excetoId = existente != null ? existente.getId() : null;

        int pctInt = dto.percentualDesconto().intValue();
        String baseNome = (p.getSugestaoCupom() != null && !p.getSugestaoCupom().isBlank())
                ? p.getSugestaoCupom().replaceAll("\\d+$", "")
                : p.getInstagram();

        String codigoEscolhido = (dto.codigoPersonalizado() != null && !dto.codigoPersonalizado().isBlank())
                ? CupomService.normalizarCodigo(dto.codigoPersonalizado())
                : cupomService.sugerirCodigoUnico(baseNome, pctInt, excetoId);

        LocalDateTime inicio = dto.dataInicio() != null ? dto.dataInicio() : LocalDateTime.now().minusMinutes(5);
        LocalDateTime fim = dto.dataFim() != null ? dto.dataFim() : inicio.plusMonths(3);

        CupomRequestDTO req = new CupomRequestDTO(
                codigoEscolhido,
                "Cupom oficial do parceiro @" + p.getInstagram(),
                dto.percentualDesconto(),
                inicio,
                fim,
                dto.limiteUsosTotal(),
                dto.valorMinimoPedido(),
                true,
                p.getId());

        if (existente != null) {
            cupomService.atualizar(existente.getId(), req);
        } else {
            cupomService.criar(req);
        }
        return ParceiroAdminDTO.valueOf(p, cupomRepository.findPrincipalPorParceiro(p.getId()));
    }

    @PATCH
    @Path("/{id}/brindes")
    @RolesAllowed("ADMIN")
    @Transactional
    public ParceiroAdminDTO atualizarBrindes(
            @PathParam("id") @Positive Long id,
            @NotNull @Valid AtualizarBrindesDTO dto) {
        Parceiro p = buscarOuFalhar(id);
        p.setBrindesEntregues(dto.brindesEntregues());
        return ParceiroAdminDTO.valueOf(p, cupomRepository.findPrincipalPorParceiro(p.getId()));
    }

    @PATCH
    @Path("/{id}/comissao/pagar")
    @RolesAllowed("ADMIN")
    @Transactional
    public ParceiroAdminDTO registrarPagamentoComissao(@PathParam("id") @Positive Long id) {
        Parceiro p = buscarOuFalhar(id);
        BigDecimal saldo = p.getSaldoCashback() != null ? p.getSaldoCashback() : BigDecimal.ZERO;
        if (saldo.signum() <= 0) {
            throw ValidationException.conflict("saldoCashback", "Este parceiro não tem comissão a receber.");
        }
        p.setSaldoCashback(BigDecimal.ZERO);
        return ParceiroAdminDTO.valueOf(p, cupomRepository.findPrincipalPorParceiro(p.getId()));
    }

    @DELETE
    @Path("/{id}")
    @RolesAllowed("ADMIN")
    @Transactional
    public Response excluir(@PathParam("id") @Positive Long id) {
        Parceiro p = buscarOuFalhar(id);
        Cupom cupom = cupomRepository.findPrincipalPorParceiro(p.getId());
        if (cupom != null) {
            cupom.setParceiro(null);
            cupom.setAtivo(false);
        }
        repository.delete(p);
        return Response.noContent().build();
    }

    private Parceiro buscarOuFalhar(Long id) {
        Parceiro p = repository.findById(id);
        if (p == null) {
            throw new ResourceNotFoundException("Parceiro não encontrado.");
        }
        return p;
    }

    private static String normalizarInstagram(String bruto) {
        if (bruto == null) {
            throw ValidationException.of("instagram", "Informe o usuário do Instagram.");
        }
        String limpo = bruto.trim()
                .replaceAll("^https?://(www\\.)?instagram\\.com/", "")
                .replaceAll("/.*$", "")
                .replace("@", "")
                .trim();
        if (!limpo.matches("^[A-Za-z0-9._]{2,60}$")) {
            throw ValidationException.of("instagram",
                    "Usuário do Instagram inválido. Use apenas letras, números, ponto ou sublinhado (ex.: @seu.perfil).");
        }
        return limpo.toLowerCase();
    }
}
