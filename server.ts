import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import PDFDocument from "pdfkit";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.post("/api/pdf", (req, res) => {
    const { cliente, produtos, totais } = req.body;
    
    const doc = new PDFDocument();
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=orcamento-${Date.now()}.pdf`);
    
    doc.pipe(res);
    
    doc.fontSize(18).text("CASTOR CABO FRIO");
    doc.moveDown();
    doc.fontSize(14).text(`Cliente: ${cliente}`);
    doc.moveDown();
    
    produtos.forEach((p: any, i: number) => {
      doc.fontSize(12).text(`${i + 1}. ${p.nome}`);
      doc.fontSize(10).text(`Pix: R$ ${p.preco_pix.toFixed(2)}`);
      doc.fontSize(10).text(`Prazo: R$ ${p.preco_prazo.toFixed(2)}`);
      doc.moveDown();
    });
    
    doc.fontSize(14).text(`Total Pix: R$ ${totais.pix.toFixed(2)}`);
    doc.text(`Total Prazo: R$ ${totais.prazo.toFixed(2)}`);
    
    doc.end();
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
