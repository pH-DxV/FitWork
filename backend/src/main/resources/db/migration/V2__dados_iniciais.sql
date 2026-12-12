-- =====================================================================
-- FitWork - Carga inicial idempotente para ambiente de producao / VPS
-- =====================================================================

-- ---------- Estados (26 + DF) ----------
INSERT INTO estado (nome, sigla, regiao, dataCadastro) VALUES
('Acre', 'AC', 2, now()),
('Alagoas', 'AL', 3, now()),
('Amapá', 'AP', 2, now()),
('Amazonas', 'AM', 2, now()),
('Bahia', 'BA', 3, now()),
('Ceará', 'CE', 3, now()),
('Distrito Federal', 'DF', 1, now()),
('Espírito Santo', 'ES', 4, now()),
('Goiás', 'GO', 1, now()),
('Maranhão', 'MA', 3, now()),
('Mato Grosso', 'MT', 1, now()),
('Mato Grosso do Sul', 'MS', 1, now()),
('Minas Gerais', 'MG', 4, now()),
('Pará', 'PA', 2, now()),
('Paraíba', 'PB', 3, now()),
('Paraná', 'PR', 5, now()),
('Pernambuco', 'PE', 3, now()),
('Piauí', 'PI', 3, now()),
('Rio de Janeiro', 'RJ', 4, now()),
('Rio Grande do Norte', 'RN', 3, now()),
('Rio Grande do Sul', 'RS', 5, now()),
('Rondônia', 'RO', 2, now()),
('Roraima', 'RR', 2, now()),
('Santa Catarina', 'SC', 5, now()),
('São Paulo', 'SP', 4, now()),
('Sergipe', 'SE', 3, now()),
('Tocantins', 'TO', 2, now())
ON CONFLICT (sigla) DO NOTHING;

-- ---------- Municípios ----------
INSERT INTO municipio (nome, codigoIbge, id_estado, dataCadastro)
SELECT v.nome, v.codigoIbge, e.id, now()
FROM (VALUES
    ('Palmas', '1721000', 'TO'),
    ('Araguaína', '1702109', 'TO'),
    ('Gurupi', '1709500', 'TO'),
    ('Goiânia', '5208707', 'GO'),
    ('Brasília', '5300108', 'DF'),
    ('São Paulo', '3550308', 'SP'),
    ('Rio de Janeiro', '3304557', 'RJ'),
    ('Belo Horizonte', '3106200', 'MG'),
    ('Curitiba', '4106902', 'PR'),
    ('Porto Alegre', '4314902', 'RS')
) AS v(nome, codigoIbge, uf)
JOIN estado e ON e.sigla = v.uf
ON CONFLICT (codigoIbge) DO NOTHING;

-- ---------- Categorias ----------
INSERT INTO categoria (nome, descricao, dataCadastro) VALUES
('Whey Protein', 'Proteínas do soro do leite para recuperação e ganho de massa.', now()),
('Proteína Vegetal', 'Fontes proteicas 100% vegetais (ervilha, arroz, soja).', now()),
('Barra de Proteína', 'Snacks práticos com alto teor proteico.', now()),
('Pré-Treino', 'Suplementos para energia e foco antes do treino.', now()),
('Creatina', 'Creatina monohidratada para força e desempenho.', now()),
('Albumina', 'Proteína da clara do ovo de lenta absorção.', now()),
('Caseína', 'Proteína micelar de absorção gradual para uso noturno.', now()),
('Aminoácidos', 'BCAA, glutamina e aminoácidos essenciais.', now()),
('Hipercalórico', 'Fórmulas energéticas para ganho de peso e massa muscular.', now()),
('Colágeno', 'Peptídeos bioativos para articulações, pele e tendões.', now()),
('Termogênicos', 'Fórmulas termogênicas e cafeína para energia e emagrecimento.', now()),
('Multivitamínicos e Minerais', 'Complexos vitamínicos, Vitamina D, C, Zinco e Magnésio.', now()),
('Ômega-3 e Ácidos Graxos', 'Ácidos graxos essenciais EPA e DHA para saúde cardiovascular.', now()),
('Carboidratos', 'Palatinose, maltodextrina e waxy maize para suporte energético.', now()),
('Gummies e Doces Proteicos', 'Gummies funcionais, cookies, pastas e misturas proteicas.', now()),
('Bebidas Proteicas (RTD)', 'Shakes e bebidas proteicas prontas para o consumo.', now()),
('Probióticos e Saúde Intestinal', 'Fibras prebióticas e probióticos para imunidade e digestão.', now()),
('Eletrólitos e Isotônicos', 'Reposição hidroeletrolítica para treinos de resistência.', now()),
('Kits Promocionais', 'Combos completos de suplementação com desconto especial.', now())
ON CONFLICT (nome) DO NOTHING;

-- ---------- Marcas ----------
INSERT INTO marca (nome, cnpj, emailContato, ativa, dataCadastro) VALUES
('Growth Supplements', '11222333000181', 'contato@growth.com.br', true, now()),
('Max Titanium', '45678912000155', 'sac@maxtitanium.com.br', true, now()),
('Integralmedica', '24681357000140', 'atendimento@integralmedica.com.br', true, now()),
('Dux Nutrition', '13579246000101', 'contato@duxnutrition.com', true, now()),
('Probiótica', '99887766000105', 'sac@probiotica.com.br', false, now()),
('Essential Nutrition', '21000000000161', 'contato@essentialnutrition.com.br', true, now()),
('Vitafor', '22000000000124', 'sac@vitafor.com.br', true, now()),
('Atlhetica Nutrition', '23000000000197', 'atendimento@atlhetica.com.br', true, now()),
('Black Skull', '24000000000150', 'contato@blackskull.com.br', true, now()),
('Darkness', '25000000000112', 'sac@darkness.com.br', true, now())
ON CONFLICT (cnpj) DO NOTHING;

-- ---------- Fornecedores ----------
INSERT INTO fornecedor (razaoSocial, cnpj, telefone, email, dataCadastro) VALUES
('Distribuidora Fit Norte LTDA', '55443322000105', '63999990001', 'compras@fitnorte.com.br', now()),
('Nutri Atacado Brasil S.A.', '77123456000173', '1133330002', 'vendas@nutriatacado.com.br', now()),
('Suplementos Centro-Oeste ME', '33112244000115', '62988880003', 'contato@supco.com.br', now()),
('BioSul Distribuição Esportiva LTDA', '31000000000115', '5132221100', 'comercial@biosulfit.com.br', now()),
('Paulista Logística Nutricional S.A.', '32000000000188', '1140028922', 'pedidos@paulistanutri.com.br', now()),
('Cerrado Suplementos Atacado LTDA', '33000000000140', '61991112233', 'atacado@cerradosup.com.br', now()),
('Minas Proteínas Comércio LTDA', '34000000000103', '3133445566', 'vendas@minasproteinas.com.br', now()),
('Atlântico Nutrição Importadora S.A.', '35000000000176', '2135557788', 'importacao@atlanticonutri.com.br', now()),
('Paraná Saúde & Performance LTDA', '36000000000139', '4130102030', 'contato@paranaperformance.com.br', now()),
('Nordeste Fit Distribuidora LTDA', '37000000000100', '7132456789', 'vendas@nordestefit.com.br', now())
ON CONFLICT (cnpj) DO NOTHING;

-- ---------- Sabores ----------
INSERT INTO sabor (nome, descricao, dataCadastro) VALUES
('Chocolate', 'Cacau intenso.', now()),
('Baunilha', 'Baunilha cremosa.', now()),
('Morango', 'Morango com toque de iogurte.', now()),
('Cookies and Cream', 'Biscoito com creme.', now()),
('Natural', 'Sem sabor adicionado.', now()),
('Doce de Leite', 'Doce de leite mineiro cremoso.', now()),
('Banana com Canela', 'Banana madura com toque de canela.', now()),
('Capuccino', 'Café espresso com chocolate e leite.', now()),
('Frutas Vermelhas', 'Mix refrescante de frutas vermelhas.', now()),
('Coco', 'Coco cremoso tropical.', now())
ON CONFLICT (nome) DO NOTHING;

-- ---------- Produtos (carga inicial apenas se a tabela estiver vazia) ----------
INSERT INTO produto (nome, descricao, preco, pesoGramas, estoque, tipoProteina, ativo, id_categoria, id_marca, id_fornecedor, percentualDesconto, nomePromocao, dataCadastro)
SELECT v.nome, v.descricao, v.preco, v.pesoGramas, v.estoque, v.tipoProteina, v.ativo, v.id_categoria, v.id_marca, v.id_fornecedor, v.percentualDesconto, v.nomePromocao, now()
FROM (VALUES
    ('Whey Protein Concentrado 1kg', 'Whey concentrado com 24g de proteína por dose.', 129.90, 1000, 40, 1, true, 1, 1, 1, NULL::NUMERIC, NULL::VARCHAR),
    ('Whey Isolado 900g', 'Isolado de alta pureza, baixo teor de lactose.', 219.90, 900, 25, 2, true, 1, 4, 2, NULL::NUMERIC, NULL::VARCHAR),
    ('100% Whey Max 2kg', 'Blend de concentrado e isolado.', 239.00, 2000, 18, 4, true, 1, 2, 2, NULL::NUMERIC, NULL::VARCHAR),
    ('Whey Hidrolisado 1kg', 'Absorção rápida para o pós-treino.', 289.90, 1000, 8, 3, true, 1, 3, 3, NULL::NUMERIC, NULL::VARCHAR),
    ('Proteína Vegana de Ervilha 600g', 'Blend de ervilha e arroz.', 149.90, 600, 15, 5, true, 2, 1, 1, NULL::NUMERIC, NULL::VARCHAR),
    ('Barra Protein Crisp 12un', 'Caixa com 12 barras de 45g.', 99.90, 540, 30, 4, true, 3, 3, 3, NULL::NUMERIC, NULL::VARCHAR),
    ('Whey Isolado Zero Lactose 450g', 'Versão compacta do isolado.', 129.00, 450, 0, 2, false, 1, 4, 2, NULL::NUMERIC, NULL::VARCHAR),
    ('Proteína de Soja 900g', 'Isolado proteico de soja.', 119.90, 900, 12, 5, true, 2, 2, 1, NULL::NUMERIC, NULL::VARCHAR),
    ('Isofort Whey Isolado 900g', 'Proteína isolada com alta concentração de BCAA.', 249.90, 900, 22, 2, true, 1, 7, 4, NULL::NUMERIC, NULL::VARCHAR),
    ('Cacao Whey Essential 450g', 'Whey hidrolisado e isolado com cacau puro.', 189.00, 450, 14, 3, true, 1, 6, 5, NULL::NUMERIC, NULL::VARCHAR),
    ('Caseína Micelar 900g', 'Liberação prolongada de aminoácidos durante o sono.', 209.90, 900, 10, 4, true, 7, 8, 6, NULL::NUMERIC, NULL::VARCHAR),
    ('Mass Monster 3kg', 'Hipercalórico com blend proteico e carboidratos complexos.', 159.90, 3000, 20, 4, true, 9, 10, 7, NULL::NUMERIC, NULL::VARCHAR),
    ('Creatina Monohidratada 250g', 'Creatina pura micronizada para força e explosão muscular.', 89.90, 250, 50, 1, true, 5, 1, 1, 15.00, 'Oferta Semana'),
    ('Thermo Fire Hardcore 60 caps', 'Termogênico com cafeína anidra e L-carnitina para definição.', 109.90, 120, 32, 1, true, 11, 9, 2, 20.00, 'Promoção de Natal'),
    ('Multivitamínico Ultra A-Z 90 caps', 'Complexo completo de vitaminas e minerais essenciais.', 69.90, 150, 45, 5, true, 12, 7, 4, NULL::NUMERIC, NULL::VARCHAR),
    ('Palatinose Pura 300g', 'Carboidrato de baixo índice glicêmico para energia contínua.', 79.90, 300, 28, 5, true, 14, 6, 5, NULL::NUMERIC, NULL::VARCHAR),
    ('Gummies Creatina + Vitamina C 60un', 'Gomas funcionais sabor frutas vermelhas sem adição de açúcar.', 74.90, 180, 35, 5, true, 15, 4, 2, NULL::NUMERIC, NULL::VARCHAR),
    ('Kit Hipertrofia Whey + Creatina', 'Combo completo com Whey Concentrado 1kg + Creatina 250g.', 219.80, 1250, 16, 1, true, 19, 1, 1, 18.00, 'Kit Promocional'),
    ('Pré-Treino Évora PW 300g', 'Fórmula com beta-alanina, taurina e cafeína para foco máximo.', 114.90, 300, 35, 1, true, 4, 3, 8, NULL::NUMERIC, NULL::VARCHAR),
    ('Pré-Treino Horus 300g', 'Estímulo energético intenso com arginina e vitaminas do complexo B.', 119.90, 300, 28, 1, true, 4, 2, 7, 10.00, 'Oferta Energia'),
    ('Creatina Creapure 200g', 'Selo alemão de pureza com absorção superior.', 134.90, 200, 30, 1, true, 5, 4, 5, NULL::NUMERIC, NULL::VARCHAR),
    ('Creatina Hardcore 300g', 'Creatina monohidratada para ganho de força e resistência.', 79.90, 300, 45, 1, true, 5, 9, 9, 12.00, 'Promoção de Natal'),
    ('Albumina Pura 500g', 'Proteína da clara do ovo com alto valor biológico e lenta absorção.', 69.90, 500, 24, 4, true, 6, 1, 1, NULL::NUMERIC, NULL::VARCHAR),
    ('L-Glutamina Pura 300g', 'Suporte imunológico e recuperação muscular pós-exercício.', 84.90, 300, 33, 5, true, 8, 7, 4, NULL::NUMERIC, NULL::VARCHAR),
    ('BCAA 2:1:1 em Pó 250g', 'Aminoácidos de cadeia ramificada para redução da fadiga.', 74.90, 250, 26, 5, true, 8, 8, 6, NULL::NUMERIC, NULL::VARCHAR),
    ('Colágeno Verisol Hidrolisado 300g', 'Peptídeos bioativos de colágeno com vitamina C e ácido hialurônico.', 159.90, 300, 19, 3, true, 10, 6, 5, NULL::NUMERIC, NULL::VARCHAR),
    ('Colágeno Articular Tipo II 60 caps', 'Proteção avançada para articulações, cartilagens e tendões.', 119.00, 90, 22, 3, true, 10, 7, 10, NULL::NUMERIC, NULL::VARCHAR),
    ('Ômega-3 Ultra EPA/DHA 120 caps', 'Óleo de peixe ultrapurificado com certificação IFOS.', 129.90, 180, 38, 5, true, 13, 6, 4, NULL::NUMERIC, NULL::VARCHAR),
    ('Ômega-3 Concentrado 60 caps', 'Ácidos graxos essenciais para saúde cardiovascular e cognitiva.', 59.90, 90, 50, 5, true, 13, 1, 1, 10.00, 'Saúde Diária'),
    ('Waxy Maize 1kg', 'Carboidrato complexo de rápida reposição de glicogênio.', 64.90, 1000, 27, 5, true, 14, 2, 3, NULL::NUMERIC, NULL::VARCHAR),
    ('Maltodextrina Pura 1kg', 'Fonte prática de energia para treinos prolongados.', 34.90, 1000, 60, 5, true, 14, 8, 6, NULL::NUMERIC, NULL::VARCHAR),
    ('Pasta de Amendoim Proteica 500g', 'Creme integral de amendoim enriquecido com whey protein.', 44.90, 500, 40, 4, true, 15, 4, 2, NULL::NUMERIC, NULL::VARCHAR),
    ('Cookie Proteico Caixa 8un', 'Cookies assados com 12g de proteína e zero adição de açúcar.', 68.90, 480, 29, 4, true, 15, 3, 8, 15.00, 'Snack Fit'),
    ('Shake Proteico RTD 250ml Pack 6un', 'Bebida proteica pronta para beber com 20g de proteína por unidade.', 89.90, 1500, 25, 1, true, 16, 4, 5, NULL::NUMERIC, NULL::VARCHAR),
    ('Protein Drink Zero Lactose Pack 6un', 'Bebida láctea proteica prática e cremosa para o dia a dia.', 79.90, 1500, 31, 2, true, 16, 6, 9, NULL::NUMERIC, NULL::VARCHAR),
    ('Probiótico Flora Balance 30 caps', 'Blend de lactobacilos e fibras prebióticas para saúde intestinal.', 94.90, 60, 20, 5, true, 17, 7, 10, NULL::NUMERIC, NULL::VARCHAR),
    ('Isotônico Eletrólitos Hydro 450g', 'Reposição rápida de sódio, potássio e magnésio durante o treino.', 62.90, 450, 34, 5, true, 18, 10, 7, NULL::NUMERIC, NULL::VARCHAR),
    ('Kit Definição Termo + Whey Isolado', 'Combo estratégico com Whey Isolado 900g + Termogênico 60 caps.', 269.90, 1020, 14, 2, true, 19, 9, 9, 22.00, 'Promoção de Natal')
) AS v(nome, descricao, preco, pesoGramas, estoque, tipoProteina, ativo, id_categoria, id_marca, id_fornecedor, percentualDesconto, nomePromocao)
WHERE NOT EXISTS (SELECT 1 FROM produto LIMIT 1);

-- ---------- Sabores dos produtos ----------
INSERT INTO produto_sabor (id_produto, id_sabor)
SELECT p.id, s.id
FROM (VALUES
    ('Whey Protein Concentrado 1kg', 'Chocolate'),
    ('Whey Protein Concentrado 1kg', 'Baunilha'),
    ('Whey Protein Concentrado 1kg', 'Morango'),
    ('Whey Isolado 900g', 'Chocolate'),
    ('Whey Isolado 900g', 'Cookies and Cream'),
    ('100% Whey Max 2kg', 'Chocolate'),
    ('100% Whey Max 2kg', 'Baunilha'),
    ('Whey Hidrolisado 1kg', 'Natural'),
    ('Proteína Vegana de Ervilha 600g', 'Chocolate'),
    ('Proteína Vegana de Ervilha 600g', 'Natural'),
    ('Barra Protein Crisp 12un', 'Cookies and Cream'),
    ('Whey Isolado Zero Lactose 450g', 'Baunilha'),
    ('Proteína de Soja 900g', 'Natural'),
    ('Isofort Whey Isolado 900g', 'Doce de Leite'),
    ('Isofort Whey Isolado 900g', 'Frutas Vermelhas'),
    ('Cacao Whey Essential 450g', 'Chocolate'),
    ('Cacao Whey Essential 450g', 'Capuccino'),
    ('Caseína Micelar 900g', 'Baunilha'),
    ('Caseína Micelar 900g', 'Coco'),
    ('Mass Monster 3kg', 'Chocolate'),
    ('Mass Monster 3kg', 'Banana com Canela'),
    ('Creatina Monohidratada 250g', 'Natural'),
    ('Thermo Fire Hardcore 60 caps', 'Natural'),
    ('Multivitamínico Ultra A-Z 90 caps', 'Natural'),
    ('Palatinose Pura 300g', 'Natural'),
    ('Gummies Creatina + Vitamina C 60un', 'Frutas Vermelhas'),
    ('Kit Hipertrofia Whey + Creatina', 'Chocolate'),
    ('Kit Hipertrofia Whey + Creatina', 'Baunilha'),
    ('Pré-Treino Évora PW 300g', 'Frutas Vermelhas'),
    ('Pré-Treino Horus 300g', 'Frutas Vermelhas'),
    ('Creatina Creapure 200g', 'Natural'),
    ('Creatina Hardcore 300g', 'Natural'),
    ('Albumina Pura 500g', 'Natural'),
    ('Albumina Pura 500g', 'Chocolate'),
    ('L-Glutamina Pura 300g', 'Natural'),
    ('BCAA 2:1:1 em Pó 250g', 'Frutas Vermelhas'),
    ('Colágeno Verisol Hidrolisado 300g', 'Frutas Vermelhas'),
    ('Colágeno Verisol Hidrolisado 300g', 'Natural'),
    ('Colágeno Articular Tipo II 60 caps', 'Natural'),
    ('Ômega-3 Ultra EPA/DHA 120 caps', 'Natural'),
    ('Ômega-3 Concentrado 60 caps', 'Natural'),
    ('Waxy Maize 1kg', 'Natural'),
    ('Maltodextrina Pura 1kg', 'Natural'),
    ('Pasta de Amendoim Proteica 500g', 'Doce de Leite'),
    ('Pasta de Amendoim Proteica 500g', 'Chocolate'),
    ('Cookie Proteico Caixa 8un', 'Cookies and Cream'),
    ('Cookie Proteico Caixa 8un', 'Chocolate'),
    ('Shake Proteico RTD 250ml Pack 6un', 'Chocolate'),
    ('Shake Proteico RTD 250ml Pack 6un', 'Morango'),
    ('Protein Drink Zero Lactose Pack 6un', 'Baunilha'),
    ('Protein Drink Zero Lactose Pack 6un', 'Coco'),
    ('Probiótico Flora Balance 30 caps', 'Natural'),
    ('Isotônico Eletrólitos Hydro 450g', 'Frutas Vermelhas'),
    ('Kit Definição Termo + Whey Isolado', 'Chocolate'),
    ('Kit Definição Termo + Whey Isolado', 'Baunilha')
) AS ps(nome_produto, nome_sabor)
JOIN produto p ON p.nome = ps.nome_produto
JOIN sabor s ON s.nome = ps.nome_sabor
ON CONFLICT DO NOTHING;

-- ---------- Clientes iniciais ----------
DO $$
DECLARE
    v_end_id BIGINT;
    v_pes_id BIGINT;
    r RECORD;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM cliente LIMIT 1) THEN
        FOR r IN (
            SELECT * FROM (VALUES
                ('77001002', 'Quadra 101 Sul Avenida LO 1', '10', 'Sala 2', 'Plano Diretor Sul', '1721000', 'Ana Martins', 'ana.martins@fitwork.com', '52998224725', DATE '1994-03-12', 'Feminino', '63', '999991111', true, true, true),
                ('01310100', 'Avenida Paulista', '1578', NULL, 'Bela Vista', '3550308', 'Bruno Costa', 'bruno.costa@fitwork.com', '12345678909', DATE '1988-07-25', 'Masculino', '11', '988882222', true, false, true),
                ('74115030', 'Rua 9', '250', 'Apto 1201', 'Setor Oeste', '5208707', 'Carla Nunes', 'carla.nunes@fitwork.com', '11144477735', DATE '1999-11-08', 'Feminino', '62', '977773333', false, true, true),
                ('77804010', 'Avenida Cônego João Lima', '1450', 'Loja 1', 'Centro', '1702109', 'Diego Almeida', 'diego.almeida@fitwork.com', '20123456703', DATE '1991-02-18', 'Masculino', '63', '991114444', true, true, true),
                ('77402010', 'Avenida Goiás', '880', NULL, 'Centro', '1709500', 'Eduarda Ferreira', 'eduarda.ferreira@fitwork.com', '20246913401', DATE '1996-06-30', 'Feminino', '63', '992225555', true, false, true),
                ('70040010', 'SCS Quadra 4 Bloco A', '120', 'Sala 304', 'Asa Sul', '5300108', 'Felipe Rocha', 'felipe.rocha@fitwork.com', '20370370155', DATE '1985-09-14', 'Masculino', '61', '983336666', true, true, true),
                ('22041001', 'Avenida Atlântica', '2100', 'Apto 502', 'Copacabana', '3304557', 'Gabriela Lima', 'gabriela.lima@fitwork.com', '20493826858', DATE '1993-12-03', 'Feminino', '21', '984447777', false, true, false),
                ('30130170', 'Avenida Afonso Pena', '1900', NULL, 'Centro', '3106200', 'Henrique Souza', 'henrique.souza@fitwork.com', '20617283591', DATE '1990-04-22', 'Masculino', '31', '985558888', true, false, true),
                ('80010000', 'Rua XV de Novembro', '650', 'Conj. 801', 'Centro', '4106902', 'Isabela Oliveira', 'isabela.oliveira@fitwork.com', '20740740261', DATE '1997-08-19', 'Feminino', '41', '986669999', true, true, true),
                ('90010150', 'Rua dos Andradas', '1100', 'Sala 45', 'Centro Histórico', '4314902', 'João Pereira', 'joao.pereira@fitwork.com', '20864196946', DATE '1987-01-27', 'Masculino', '51', '987770000', true, true, true)
            ) AS t(cep, logradouro, numero, complemento, bairro, ibge, nome, email, cpf, nasc, genero, ddd, tel, wpp, nov, ativo)
        ) LOOP
            INSERT INTO endereco (cep, logradouro, numero, complemento, bairro, id_municipio, dataCadastro)
            VALUES (r.cep, r.logradouro, r.numero, r.complemento, r.bairro, (SELECT id FROM municipio WHERE codigoIbge = r.ibge), now())
            RETURNING id INTO v_end_id;

            INSERT INTO pessoa (nome, email, cpf, dataNascimento, genero, id_endereco, dataCadastro)
            VALUES (r.nome, r.email, r.cpf, r.nasc, r.genero, v_end_id, now())
            RETURNING id INTO v_pes_id;

            INSERT INTO telefone (codigoArea, numero, whatsapp, id_pessoa, dataCadastro)
            VALUES (r.ddd, r.tel, r.wpp, v_pes_id, now());

            INSERT INTO cliente (id_pessoa, aceitaNovidades, ativo, dataCadastro)
            VALUES (v_pes_id, r.nov, r.ativo, now());
        END LOOP;
    END IF;
END $$;

-- ---------- Banners de Destaque ----------
INSERT INTO banner_destaque (etiqueta, titulo, subtitulo, ctaTexto, tipoDestino, parametroDestino, imagemUrl, ordem, ativo, dataCadastro)
SELECT v.etiqueta, v.titulo, v.subtitulo, v.ctaTexto, v.tipoDestino, v.parametroDestino, v.imagemUrl, v.ordem, v.ativo, now()
FROM (VALUES
    ('Mais Vendidos', 'Performance Máxima em Cada Dose', 'Os suplementos mais procurados pelos nossos atletas com entrega rápida para todo o Brasil.', 'Ver Mais Vendidos', 'MAIS_VENDIDOS', '', NULL::VARCHAR, 1, true),
    ('Ofertas & Kits', 'Kits Promocionais com até 20% OFF', 'Combine Whey, Creatina e Snacks Proteicos com descontos exclusivos na vitrine.', 'Conferir Ofertas', 'PROMOCAO', '', NULL::VARCHAR, 2, true),
    ('Linha 100% Vegetal', 'Proteínas Veganas & Nutrição Limpa', 'Suplementação plant-based com alta digestibilidade e zero lactose.', 'Explorar Veganos', 'OBJETIVO', 'vegano', NULL::VARCHAR, 3, true)
) AS v(etiqueta, titulo, subtitulo, ctaTexto, tipoDestino, parametroDestino, imagemUrl, ordem, ativo)
WHERE NOT EXISTS (SELECT 1 FROM banner_destaque LIMIT 1);

-- ---------- Avisos do Separador Superior ----------
INSERT INTO aviso_separador (texto, linkDestino, ordem, ativo, dataCadastro)
SELECT v.texto, v.linkDestino, v.ordem, v.ativo, now()
FROM (VALUES
    ('15% OFF no seu primeiro pedido — aproveite ofertas selecionadas na vitrine', '/produtos?filtro=ofertas', 1, true),
    ('Clube FitWork: receba brindes proteicos todo mês a partir de R$ 59,90', '#planos-assinatura', 2, true),
    ('Frete grátis para todo o Brasil em compras acima de R$ 199,00', '/produtos', 3, true)
) AS v(texto, linkDestino, ordem, ativo)
WHERE NOT EXISTS (SELECT 1 FROM aviso_separador LIMIT 1);

-- ---------- Ajuste das sequences ----------
SELECT setval(pg_get_serial_sequence('estado', 'id'), COALESCE((SELECT MAX(id) FROM estado), 1), true);
SELECT setval(pg_get_serial_sequence('municipio', 'id'), COALESCE((SELECT MAX(id) FROM municipio), 1), true);
SELECT setval(pg_get_serial_sequence('categoria', 'id'), COALESCE((SELECT MAX(id) FROM categoria), 1), true);
SELECT setval(pg_get_serial_sequence('marca', 'id'), COALESCE((SELECT MAX(id) FROM marca), 1), true);
SELECT setval(pg_get_serial_sequence('fornecedor', 'id'), COALESCE((SELECT MAX(id) FROM fornecedor), 1), true);
SELECT setval(pg_get_serial_sequence('sabor', 'id'), COALESCE((SELECT MAX(id) FROM sabor), 1), true);
SELECT setval(pg_get_serial_sequence('endereco', 'id'), COALESCE((SELECT MAX(id) FROM endereco), 1), true);
SELECT setval(pg_get_serial_sequence('pessoa', 'id'), COALESCE((SELECT MAX(id) FROM pessoa), 1), true);
SELECT setval(pg_get_serial_sequence('telefone', 'id'), COALESCE((SELECT MAX(id) FROM telefone), 1), true);
SELECT setval(pg_get_serial_sequence('cliente', 'id'), COALESCE((SELECT MAX(id) FROM cliente), 1), true);
SELECT setval(pg_get_serial_sequence('produto', 'id'), COALESCE((SELECT MAX(id) FROM produto), 1), true);
SELECT setval(pg_get_serial_sequence('banner_destaque', 'id'), COALESCE((SELECT MAX(id) FROM banner_destaque), 1), true);
SELECT setval(pg_get_serial_sequence('aviso_separador', 'id'), COALESCE((SELECT MAX(id) FROM aviso_separador), 1), true);
