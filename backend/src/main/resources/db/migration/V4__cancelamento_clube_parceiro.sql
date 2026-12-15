-- =====================================================================
-- FitWork V4 - Cancelamento de pedido pelo cliente, beneficios do Clube
-- nas compras e comissao do parceiro rastreada por pedido
-- =====================================================================

ALTER TABLE pedido ADD COLUMN IF NOT EXISTS planoClube VARCHAR(20);
ALTER TABLE pedido ADD COLUMN IF NOT EXISTS percentualClube NUMERIC(5, 2);
ALTER TABLE pedido ADD COLUMN IF NOT EXISTS descontoClube NUMERIC(10, 2);
ALTER TABLE pedido ADD COLUMN IF NOT EXISTS comissaoParceiro NUMERIC(10, 2);
ALTER TABLE pedido ADD COLUMN IF NOT EXISTS motivoCancelamento VARCHAR(255);
ALTER TABLE pedido ADD COLUMN IF NOT EXISTS dataCancelamento TIMESTAMP(6);
ALTER TABLE pedido ADD COLUMN IF NOT EXISTS canceladoPor VARCHAR(20);
