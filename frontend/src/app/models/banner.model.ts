export type TipoDestinoBanner = 'MAIS_VENDIDOS' | 'PROMOCAO' | 'KIT' | 'CATEGORIA' | 'OBJETIVO';

export interface BannerDestaque {
  id: number;
  etiqueta: string;
  titulo: string;
  subtitulo: string | null;
  ctaTexto: string;
  tipoDestino: TipoDestinoBanner;
  parametroDestino: string | null;
  imagemUrl: string | null;
  nomeImagem?: string | null;
  ordem: number;
  ativo: boolean;
}

export interface BannerDestaqueRequest {
  etiqueta: string;
  titulo: string;
  subtitulo: string | null;
  ctaTexto: string;
  tipoDestino: TipoDestinoBanner;
  parametroDestino: string | null;
  imagemUrl: string | null;
  nomeImagem?: string | null;
  ordem: number;
  ativo: boolean;
}
