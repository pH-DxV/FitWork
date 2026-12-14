package br.unitins.topicos1.fitwork.resource;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import br.unitins.topicos1.fitwork.dto.EnderecoRequestDTO;
import br.unitins.topicos1.fitwork.dto.UsuarioAutenticadoDTO;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.model.AssinaturaClube;
import br.unitins.topicos1.fitwork.model.Cliente;
import br.unitins.topicos1.fitwork.model.Endereco;
import br.unitins.topicos1.fitwork.model.FormaPagamento;
import br.unitins.topicos1.fitwork.repository.AssinaturaClubeRepository;
import br.unitins.topicos1.fitwork.repository.ClienteRepository;
import br.unitins.topicos1.fitwork.service.AuthService;
import br.unitins.topicos1.fitwork.service.MunicipioService;
import br.unitins.topicos1.fitwork.service.Textos;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("clube")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AssinaturaClubeResource {

    public record PlanoClubeDTO(
        String id,
        String nome,
        String subtitulo,
        BigDecimal valorMensal,
        boolean destaque,
        List<String> beneficios
    ) {
    }

    public record AssinarClubeRequestDTO(
        @NotBlank(message = "Selecione o plano desejado.")
        @Pattern(regexp = "START|PLUS|PRO|ELITE", message = "Plano inválido.")
        String plano,

        @NotNull(message = "Selecione a forma de pagamento.")
        Long idFormaPagamento,

        @NotNull(message = "Informe o endereço de entrega dos benefícios mensais.")
        @Valid
        EnderecoRequestDTO enderecoEntrega
    ) {
    }

    public record AssinaturaClubeResponseDTO(
        Long id,
        String plano,
        String nomePlano,
        BigDecimal valorMensal,
        String status,
        FormaPagamento formaPagamento,
        LocalDateTime dataInicio,
        LocalDate proximaCobranca,
        String entregaCep,
        String entregaLogradouro,
        String entregaNumero,
        String entregaComplemento,
        String entregaPontoReferencia,
        String entregaBairro,
        String entregaCidade,
        String entregaUf
    ) {
        public static AssinaturaClubeResponseDTO valueOf(AssinaturaClube a) {
            return new AssinaturaClubeResponseDTO(
                    a.getId(),
                    a.getPlano(),
                    rotuloPlano(a.getPlano()),
                    a.getValorMensal(),
                    a.getStatus(),
                    a.getFormaPagamento(),
                    a.getDataInicio(),
                    a.getProximaCobranca(),
                    a.getEntregaCep(),
                    a.getEntregaLogradouro(),
                    a.getEntregaNumero(),
                    a.getEntregaComplemento(),
                    a.getEntregaPontoReferencia(),
                    a.getEntregaBairro(),
                    a.getEntregaCidade(),
                    a.getEntregaUf());
        }
    }

    private static final List<PlanoClubeDTO> PLANOS = List.of(
            new PlanoClubeDTO(
                    "START",
                    "Start",
                    "Essencial para começar sua rotina proteica",
                    new BigDecimal("59.90"),
                    false,
                    List.of(
                            "2 barras proteicas artesanais todo mês",
                            "5% OFF fixo em compras avulsas na loja",
                            "Acesso antecipado às promoções sazonais",
                            "Guia digital mensal de receitas proteicas")),
            new PlanoClubeDTO(
                    "PLUS",
                    "Plus",
                    "Equilíbrio ideal entre snacks e economia",
                    new BigDecimal("99.90"),
                    false,
                    List.of(
                            "4 barras proteicas + 2 sachês de Whey Isolado todo mês",
                            "10% OFF fixo em compras avulsas na loja",
                            "Frete reduzido em pedidos acima de R$ 120,00",
                            "Acesso antecipado a lançamentos e sabores limitados",
                            "Guia digital mensal de receitas e periodização")),
            new PlanoClubeDTO(
                    "PRO",
                    "Pro",
                    "O preferido dos atletas de alta frequência",
                    new BigDecimal("119.90"),
                    true,
                    List.of(
                            "6 barras proteicas + Creatina 150g ou pack de doses todo mês",
                            "15% OFF fixo em compras avulsas na loja",
                            "Frete grátis garantido na caixa mensal do Clube",
                            "Brinde exclusivo trimestral (coqueteleira/acessório)",
                            "Acesso prioritário a pré-vendas e edições especiais")),
            new PlanoClubeDTO(
                    "ELITE",
                    "Elite",
                    "Performance completa e benefícios máximos",
                    new BigDecimal("169.90"),
                    false,
                    List.of(
                            "Box completa: Whey 900g ou Vegano + 6 snacks + sachês pré-treino",
                            "20% OFF fixo em compras avulsas na loja",
                            "Frete grátis ilimitado em todos os pedidos da loja",
                            "Brinde premium mensal colecionável FitWork",
                            "Atendimento prioritário e curadoria nutricional personalizada")));

    private static final Map<String, BigDecimal> VALORES = Map.of(
            "START", new BigDecimal("59.90"),
            "PLUS", new BigDecimal("99.90"),
            "PRO", new BigDecimal("119.90"),
            "ELITE", new BigDecimal("169.90"));

    @Inject
    AssinaturaClubeRepository repository;

    @Inject
    ClienteRepository clienteRepository;

    @Inject
    MunicipioService municipioService;

    @Inject
    AuthService authService;

    @Inject
    SecurityIdentity securityIdentity;

    @GET
    @Path("/planos")
    @PermitAll
    public List<PlanoClubeDTO> listarPlanos() {
        return PLANOS;
    }

    @GET
    @Path("/minha-assinatura")
    @RolesAllowed({ "CLIENTE", "ADMIN" })
    @Transactional
    public Response minhaAssinatura() {
        UsuarioAutenticadoDTO usuario = authService.obterUsuarioAtual(securityIdentity);
        if (usuario.cliente() == null) {
            return Response.noContent().build();
        }
        AssinaturaClube assinatura = repository.findAtivaOuRecentePorCliente(usuario.cliente().id());
        if (assinatura == null || !"ATIVA".equalsIgnoreCase(assinatura.getStatus())) {
            return Response.noContent().build();
        }
        return Response.ok(AssinaturaClubeResponseDTO.valueOf(assinatura)).build();
    }

    @POST
    @Path("/assinar")
    @RolesAllowed({ "CLIENTE", "ADMIN" })
    @Transactional
    public Response assinar(@NotNull @Valid AssinarClubeRequestDTO dto) {
        UsuarioAutenticadoDTO usuario = authService.obterUsuarioAtual(securityIdentity);
        if (usuario.cliente() == null) {
            throw ValidationException.of("cliente",
                    "É necessário estar autenticado com uma conta de cliente para assinar o Clube FitWork.");
        }
        Cliente cliente = clienteRepository.findById(usuario.cliente().id());
        if (cliente == null || !cliente.isAtivo()) {
            throw ValidationException.of("cliente", "Conta de cliente indisponível para assinatura.");
        }

        String codigoPlano = dto.plano().trim().toUpperCase();
        BigDecimal valor = VALORES.get(codigoPlano);
        if (valor == null) {
            throw ValidationException.of("plano", "Plano do Clube inválido.");
        }

        FormaPagamento forma = FormaPagamento.valueOf(dto.idFormaPagamento());
        if (forma == null) {
            throw ValidationException.of("idFormaPagamento", "Forma de pagamento inválida.");
        }

        for (AssinaturaClube anterior : repository.listarAtivasPorCliente(cliente.getId())) {
            anterior.setStatus("CANCELADA");
        }

        EnderecoRequestDTO end = dto.enderecoEntrega();
        AssinaturaClube nova = new AssinaturaClube();
        nova.setCliente(cliente);
        nova.setPlano(codigoPlano);
        nova.setValorMensal(valor);
        nova.setStatus("ATIVA");
        nova.setFormaPagamento(forma);
        nova.setDataInicio(LocalDateTime.now());
        nova.setProximaCobranca(LocalDate.now().plusMonths(1));
        nova.setEntregaCep(Textos.somenteDigitos(end.cep()));
        nova.setEntregaLogradouro(end.logradouro().trim());
        nova.setEntregaNumero(end.numero().trim());
        nova.setEntregaComplemento(Textos.limparOuNulo(end.complemento()));
        nova.setEntregaPontoReferencia(Textos.limparOuNulo(end.pontoReferencia()));
        nova.setEntregaBairro(end.bairro().trim());
        nova.setEntregaCidade(end.cidade().trim());
        nova.setEntregaUf(end.uf().trim().toUpperCase());

        if (cliente.getPessoa() != null && cliente.getPessoa().getEndereco() == null && municipioService != null) {
            Endereco novoEnd = new Endereco();
            novoEnd.setCep(Textos.somenteDigitos(end.cep()));
            novoEnd.setLogradouro(end.logradouro().trim());
            novoEnd.setNumero(end.numero().trim());
            novoEnd.setComplemento(Textos.limparOuNulo(end.complemento()));
            novoEnd.setPontoReferencia(Textos.limparOuNulo(end.pontoReferencia()));
            novoEnd.setBairro(end.bairro().trim());
            novoEnd.setMunicipio(municipioService.buscarOuCriar(
                    end.cidade().trim(), end.uf().trim().toUpperCase(), end.codigoIbge()));
            cliente.getPessoa().setEndereco(novoEnd);
        }

        repository.persist(nova);
        return Response.status(Response.Status.CREATED)
                .entity(AssinaturaClubeResponseDTO.valueOf(nova))
                .build();
    }

    @DELETE
    @Path("/minha-assinatura")
    @RolesAllowed({ "CLIENTE", "ADMIN" })
    @Transactional
    public Response cancelarMinhaAssinatura() {
        UsuarioAutenticadoDTO usuario = authService.obterUsuarioAtual(securityIdentity);
        if (usuario.cliente() != null) {
            for (AssinaturaClube ativa : repository.listarAtivasPorCliente(usuario.cliente().id())) {
                ativa.setStatus("CANCELADA");
            }
        }
        return Response.noContent().build();
    }

    private static String rotuloPlano(String codigo) {
        return switch (codigo == null ? "" : codigo.toUpperCase()) {
            case "START" -> "FitWork Start";
            case "PLUS" -> "FitWork Plus";
            case "PRO" -> "FitWork Pro";
            case "ELITE" -> "FitWork Elite";
            default -> "Clube FitWork";
        };
    }
}
