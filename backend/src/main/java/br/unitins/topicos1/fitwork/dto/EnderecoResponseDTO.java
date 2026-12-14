package br.unitins.topicos1.fitwork.dto;

public record EnderecoResponseDTO(
    String cep,
    String logradouro,
    String numero,
    String complemento,
    String pontoReferencia,
    String bairro,
    MunicipioResponseDTO municipio
) {
}
