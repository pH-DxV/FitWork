package br.unitins.topicos1.fitwork.dto;

import java.math.BigDecimal;
import java.util.List;

import br.unitins.topicos1.fitwork.model.TipoProteina;

public record ProdutoResponseDTO(
    Long id,
    String nome,
    String descricao,
    BigDecimal preco,
    Integer pesoGramas,
    Integer estoque,
    TipoProteina tipoProteina,
    Boolean ativo,
    CategoriaResponseDTO categoria,
    MarcaResponseDTO marca,
    FornecedorResponseDTO fornecedor,
    List<SaborResponseDTO> sabores,
    String nomeImagem,
    String imagemUrl,
    BigDecimal percentualDesconto,
    BigDecimal precoPromocional,
    String nomePromocao
) {
}
