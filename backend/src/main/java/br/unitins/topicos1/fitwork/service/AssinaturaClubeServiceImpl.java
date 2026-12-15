package br.unitins.topicos1.fitwork.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import br.unitins.topicos1.fitwork.dto.AssinarClubeRequestDTO;
import br.unitins.topicos1.fitwork.dto.AssinaturaClubeResponseDTO;
import br.unitins.topicos1.fitwork.dto.EnderecoRequestDTO;
import br.unitins.topicos1.fitwork.dto.PlanoClubeDTO;
import br.unitins.topicos1.fitwork.exception.ResourceNotFoundException;
import br.unitins.topicos1.fitwork.exception.ValidationException;
import br.unitins.topicos1.fitwork.model.AssinaturaClube;
import br.unitins.topicos1.fitwork.model.Cliente;
import br.unitins.topicos1.fitwork.model.Endereco;
import br.unitins.topicos1.fitwork.model.FormaPagamento;
import br.unitins.topicos1.fitwork.model.PlanoClube;
import br.unitins.topicos1.fitwork.repository.AssinaturaClubeRepository;
import br.unitins.topicos1.fitwork.repository.ClienteRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;

@ApplicationScoped
public class AssinaturaClubeServiceImpl implements AssinaturaClubeService {

    static final String ATIVA = "ATIVA";
    static final String CANCELADA = "CANCELADA";

    @Inject
    AssinaturaClubeRepository repository;

    @Inject
    ClienteRepository clienteRepository;

    @Inject
    MunicipioService municipioService;

    @Override
    public List<PlanoClubeDTO> listarPlanos() {
        return Arrays.stream(PlanoClube.values()).map(PlanoClubeDTO::valueOf).toList();
    }

    @Override
    @Transactional
    public AssinaturaClubeResponseDTO buscarAtiva(long idCliente) {
        AssinaturaClube ativa = repository.findAtivaPorCliente(idCliente);
        return ativa != null ? AssinaturaClubeResponseDTO.valueOf(ativa) : null;
    }

    @Override
    @Transactional
    public AssinaturaClubeResponseDTO assinar(long idCliente, AssinarClubeRequestDTO dto) {
        Cliente cliente = clienteRepository.findById(idCliente);
        if (cliente == null) {
            throw new ResourceNotFoundException("Cliente não encontrado.");
        }
        if (!cliente.isAtivo()) {
            throw ValidationException.of("cliente", "Conta de cliente indisponível para assinatura.");
        }
        PlanoClube plano = PlanoClube.porCodigo(dto.plano());
        if (plano == null) {
            throw ValidationException.of("plano", "Plano do Clube inválido.");
        }
        FormaPagamento forma = FormaPagamento.valueOf(dto.idFormaPagamento());
        if (forma == null) {
            throw ValidationException.of("idFormaPagamento", "Forma de pagamento inválida.");
        }

        AssinaturaClube atual = repository.findAtivaPorCliente(idCliente);
        if (atual != null && plano.name().equalsIgnoreCase(atual.getPlano())) {
            throw ValidationException.conflict("plano", "Você já é assinante do plano " + plano.getNome() + ".");
        }
        // troca de plano: a assinatura anterior é encerrada e a nova começa hoje
        for (AssinaturaClube anterior : repository.listarAtivasPorCliente(idCliente)) {
            anterior.setStatus(CANCELADA);
        }

        EnderecoRequestDTO end = dto.enderecoEntrega();
        AssinaturaClube nova = new AssinaturaClube();
        nova.setCliente(cliente);
        nova.setPlano(plano.name());
        nova.setValorMensal(plano.getValorMensal());
        nova.setStatus(ATIVA);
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
        return AssinaturaClubeResponseDTO.valueOf(nova);
    }

    @Override
    @Transactional
    public void cancelar(long idCliente) {
        List<AssinaturaClube> ativas = repository.listarAtivasPorCliente(idCliente);
        if (ativas.isEmpty()) {
            throw new ResourceNotFoundException("Você não possui assinatura ativa no Clube FitWork.");
        }
        for (AssinaturaClube ativa : ativas) {
            ativa.setStatus(CANCELADA);
            ativa.setProximaCobranca(null);
        }
    }

    @Override
    @Transactional
    public PlanoClube planoAtivo(long idCliente) {
        AssinaturaClube ativa = repository.findAtivaPorCliente(idCliente);
        return ativa != null ? PlanoClube.porCodigo(ativa.getPlano()) : null;
    }
}
