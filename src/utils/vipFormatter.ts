import { Produto } from "../types";

export function gerarMensagemVIP(cliente: string, produtos: Produto[], obs?: string) {
  let pixTotal = 0;
  let prazoTotal = 0;

  const lista = produtos.map((p, i) => {
    pixTotal += p.preco_pix;
    prazoTotal += p.preco_prazo;

    return `
${i + 1}️⃣ ${p.nome}

📏 Altura: ${p.altura}cm
🏷 Ref: ${p.sku}

💰 Pix: R$ ${p.preco_pix.toFixed(2)}
💳 Prazo: R$ ${p.preco_prazo.toFixed(2)}
`;
  }).join("\n");

  const parcela = prazoTotal / 12;

  return `
━━━━━━━━━━━━━━━━━━━━
🟢 CASTOR CABO FRIO
━━━━━━━━━━━━━━━━━━━━

👤 Cliente: ${cliente}

🛏 Produtos Selecionados:

${lista}
━━━━━━━━━━━━━━━━━━━━

💰 VALOR TOTAL

🟡 Pix
R$ ${pixTotal.toFixed(2)}

🔵 Parcelado
R$ ${prazoTotal.toFixed(2)}

ou

💳 12x de R$ ${parcela.toFixed(2)}

━━━━━━━━━━━━━━━━━━━━

📦 Condições

✔ Produtos originais Castor
✔ Garantia de fábrica
✔ Entrega em Cabo Frio e região

${obs ? `📝 Observações:\n${obs}` : ""}

━━━━━━━━━━━━━━━━━━━━

📲 Atendimento Loja Castor Cabo Frio
(22) 99241-0112
`;
}
