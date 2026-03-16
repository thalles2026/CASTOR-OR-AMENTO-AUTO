export function aplicarDesconto(valor: number, percentual: number) {
  const desconto = valor * (percentual / 100);
  return valor - desconto;
}
