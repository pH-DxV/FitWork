import { Routes } from '@angular/router';
import { AdminLayout } from './components/admin/admin-layout/admin-layout';
import { AvisoList } from './components/admin/avisos/aviso-list/aviso-list';
import { BannerList } from './components/admin/banners/banner-list/banner-list';
import { CategoriaForm } from './components/admin/categorias/categoria-form/categoria-form';
import { CategoriaList } from './components/admin/categorias/categoria-list/categoria-list';
import { ClienteForm } from './components/admin/clientes/cliente-form/cliente-form';
import { ClienteList } from './components/admin/clientes/cliente-list/cliente-list';
import { CupomList } from './components/admin/cupons/cupom-list/cupom-list';
import { EstoqueLotes } from './components/admin/estoque/estoque-lotes/estoque-lotes';
import { FornecedorDetalhe } from './components/admin/fornecedores/fornecedor-detalhe/fornecedor-detalhe';
import { FornecedorForm } from './components/admin/fornecedores/fornecedor-form/fornecedor-form';
import { FornecedorList } from './components/admin/fornecedores/fornecedor-list/fornecedor-list';
import { MarcaForm } from './components/admin/marcas/marca-form/marca-form';
import { MarcaList } from './components/admin/marcas/marca-list/marca-list';
import { Painel } from './components/admin/painel/painel';
import { ParceiroList } from './components/admin/parceiros/parceiro-list/parceiro-list';
import { ProdutoForm } from './components/admin/produtos/produto-form/produto-form';
import { ProdutoList } from './components/admin/produtos/produto-list/produto-list';
import { PromocaoList } from './components/admin/promocoes/promocao-list/promocao-list';
import { SaborForm } from './components/admin/sabores/sabor-form/sabor-form';
import { SaborList } from './components/admin/sabores/sabor-list/sabor-list';
import { Carrinho } from './components/loja/carrinho/carrinho';
import { Catalogo } from './components/loja/catalogo/catalogo';
import { Clube } from './components/loja/clube/clube';
import { HistoricoPedidos } from './components/loja/historico-pedidos/historico-pedidos';
import { LojaHome } from './components/loja/loja-home/loja-home';
import { LojaLayout } from './components/loja/loja-layout/loja-layout';
import { Login } from './components/loja/login/login';
import { Pagamento } from './components/loja/pagamento/pagamento';
import { Perfil } from './components/loja/perfil/perfil';
import { ProdutoDetalhe } from './components/loja/produto-detalhe/produto-detalhe';
import { TorneSeParceiro } from './components/loja/torne-se-parceiro/torne-se-parceiro';
import { adminGuard, authGuard } from './guards/auth.guard';

export const routes: Routes = [
  // ---------- loja (rotas limpas e específicas por entidade) ----------
  {
    path: '',
    component: LojaLayout,
    children: [
      { path: '', component: LojaHome, title: 'FitWork | Suplementos Nutricionais' },
      { path: 'produtos', component: Catalogo, title: 'FitWork | Vitrine de Suplementos' },
      { path: 'produtos/:id', component: ProdutoDetalhe, title: 'FitWork | Detalhes do Produto' },
      { path: 'marcas', component: Catalogo, title: 'FitWork | Marcas Parceiras' },
      { path: 'marcas/:id', component: Catalogo, data: { tipoFiltroRota: 'marca' }, title: 'FitWork | Produtos por Marca' },
      { path: 'categorias/:id', component: Catalogo, data: { tipoFiltroRota: 'categoria' }, title: 'FitWork | Produtos por Categoria' },
      { path: 'carrinho', component: Carrinho, title: 'FitWork | Meu Carrinho' },
      {
        path: 'pagamento',
        component: Pagamento,
        canActivate: [authGuard],
        title: 'FitWork | Entrega e Pagamento',
      },
      { path: 'loja/torne-se-parceiro', component: TorneSeParceiro, title: 'FitWork | Torne-se um Parceiro' },
      { path: 'loja/clube', component: Clube, title: 'FitWork | Clube de Assinatura' },
      { path: 'loja/assinatura', redirectTo: 'loja/clube', pathMatch: 'full' },
      {
        path: 'loja/favoritos',
        component: Catalogo,
        canActivate: [authGuard],
        data: { modoFavoritos: true },
        title: 'FitWork | Meus Favoritos',
      },
      { path: 'usuario/login', component: Login, title: 'FitWork | Entrar ou Cadastrar' },
      {
        path: 'usuario/perfil',
        component: Perfil,
        canActivate: [authGuard],
        title: 'FitWork | Meu Perfil',
      },
      {
        path: 'usuario/pedidos',
        component: HistoricoPedidos,
        canActivate: [authGuard],
        title: 'FitWork | Histórico de Compras',
      },
      {
        path: 'usuario/pedidos/:id',
        component: HistoricoPedidos,
        canActivate: [authGuard],
        title: 'FitWork | Detalhe do Pedido',
      },
    ],
  },

  // Redirecionamentos de compatibilidade das rotas antigas (/loja/...)
  { path: 'loja', redirectTo: '', pathMatch: 'full' },
  { path: 'loja/catalogo', redirectTo: 'produtos', pathMatch: 'full' },
  { path: 'loja/produto/:id', redirectTo: 'produtos/:id', pathMatch: 'full' },
  { path: 'loja/carrinho', redirectTo: 'carrinho', pathMatch: 'full' },
  { path: 'loja/login', redirectTo: 'usuario/login', pathMatch: 'full' },
  { path: 'loja/pagamento', redirectTo: 'pagamento', pathMatch: 'full' },
  { path: 'loja/perfil', redirectTo: 'usuario/perfil', pathMatch: 'full' },
  { path: 'loja/pedidos', redirectTo: 'usuario/pedidos', pathMatch: 'full' },

  // ---------- área administrativa (restrita ao papel ADMIN) ----------
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [adminGuard],
    canActivateChild: [adminGuard],
    children: [
      { path: '', component: Painel, title: 'Admin | Painel Geral' },
      { path: 'painel', redirectTo: '', pathMatch: 'full' },

      { path: 'categorias', component: CategoriaList, title: 'Admin | Gestão de Categorias' },
      { path: 'categorias/nova', component: CategoriaForm, title: 'Admin | Nova Categoria' },
      { path: 'categorias/editar/:id', component: CategoriaForm, title: 'Admin | Editar Categoria' },

      { path: 'marcas', component: MarcaList, title: 'Admin | Gestão de Marcas' },
      { path: 'marcas/nova', component: MarcaForm, title: 'Admin | Nova Marca' },
      { path: 'marcas/editar/:id', component: MarcaForm, title: 'Admin | Editar Marca' },

      { path: 'sabores', component: SaborList, title: 'Admin | Gestão de Sabores' },
      { path: 'sabores/novo', component: SaborForm, title: 'Admin | Novo Sabor' },
      { path: 'sabores/editar/:id', component: SaborForm, title: 'Admin | Editar Sabor' },

      { path: 'fornecedores', component: FornecedorList, title: 'Admin | Gestão de Fornecedores' },
      { path: 'fornecedores/novo', component: FornecedorForm, title: 'Admin | Novo Fornecedor' },
      { path: 'fornecedores/editar/:id', component: FornecedorForm, title: 'Admin | Editar Fornecedor' },
      { path: 'fornecedores/detalhes/:id', component: FornecedorDetalhe, title: 'Admin | Detalhes do Fornecedor' },

      { path: 'produtos', component: ProdutoList, title: 'Admin | Gestão de Suplementos' },
      { path: 'produtos/novo', component: ProdutoForm, title: 'Admin | Novo Suplemento' },
      { path: 'produtos/editar/:id', component: ProdutoForm, title: 'Admin | Editar Suplemento' },
      { path: 'promocoes', component: PromocaoList, title: 'Admin | Gerenciar Promoções' },
      { path: 'banners', component: BannerList, title: 'Admin | Banners da Loja' },
      { path: 'avisos', component: AvisoList, title: 'Admin | Avisos do Topo' },

      { path: 'estoque', component: EstoqueLotes, title: 'Admin | Gestão de Estoque e Lotes' },

      { path: 'clientes', component: ClienteList, title: 'Admin | Base de Clientes' },
      { path: 'clientes/novo', component: ClienteForm, title: 'Admin | Novo Cliente' },
      { path: 'clientes/editar/:id', component: ClienteForm, title: 'Admin | Editar Cliente' },
      { path: 'parceiros', component: ParceiroList, title: 'Admin | Parceiros & Solicitações' },
      { path: 'cupons', component: CupomList, title: 'Admin | Cupons de Desconto' },
    ],
  },

  { path: '**', redirectTo: 'loja' },
];
