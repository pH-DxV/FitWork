package br.unitins.topicos1.fitwork.dto;

import org.hibernate.validator.constraints.Length;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record SolicitacaoParceriaRequestDTO(
    @NotBlank(message = "Informe seu nome completo ou artístico.")
    @Length(min = 2, max = 120, message = "O nome deve ter entre 2 e 120 caracteres.")
    String nome,

    @NotBlank(message = "Informe seu @usuario do Instagram.")
    @Length(min = 2, max = 60, message = "O usuário do Instagram deve ter até 60 caracteres.")
    String instagram,

    @NotBlank(message = "Selecione a categoria pretendida.")
    @Pattern(regexp = "ATLETA|INFLUENCIADOR", message = "A categoria deve ser ATLETA ou INFLUENCIADOR.")
    String categoria,

    @NotBlank(message = "Selecione a faixa aproximada de seguidores.")
    @Length(max = 40)
    String faixaSeguidores,

    @NotBlank(message = "Informe um e-mail para contato.")
    @Email(message = "Informe um e-mail válido.")
    @Length(max = 120)
    String email,

    @NotBlank(message = "Informe seu WhatsApp para contato.")
    @Length(max = 20)
    String whatsapp,

    @NotBlank(message = "Conte por que deseja ser parceiro FitWork.")
    @Length(min = 10, max = 1000, message = "Sua apresentação deve ter entre 10 e 1000 caracteres.")
    String motivacao,

    @Length(max = 20, message = "A sugestão de cupom deve ter no máximo 20 caracteres.")
    String sugestaoCupom,

    @Length(max = 500)
    String fotoUrl
) {
}
