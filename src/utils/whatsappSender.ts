export function enviarWhatsApp(mensagem: string, numero?: string) {
  const targetNumber = numero ? numero.replace(/\D/g, '') : '5522992410112';
  const url = `https://wa.me/${targetNumber}?text=${encodeURIComponent(mensagem)}`;
  window.open(url, "_blank");
}
