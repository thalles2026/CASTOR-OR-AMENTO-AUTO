export interface Produto {
  id: number;
  nome: string;
  altura: number;
  sku: string;
  preco_pix: number;
  preco_prazo: number;
}

export interface Orcamento {
  id: number;
  cliente: string;
  produtos: string;
  pix_total: number;
  prazo_total: number;
  parcelas: number;
  data: string;
}
