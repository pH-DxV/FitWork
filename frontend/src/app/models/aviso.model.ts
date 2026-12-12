export interface AvisoSeparador {
  id: number;
  texto: string;
  linkDestino: string | null;
  ordem: number;
  ativo: boolean;
}

export interface AvisoSeparadorRequest {
  texto: string;
  linkDestino: string | null;
  ordem: number;
  ativo: boolean;
}
