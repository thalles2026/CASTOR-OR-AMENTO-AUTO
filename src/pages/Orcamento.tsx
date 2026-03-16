import React, { useState, useEffect } from 'react';
import { Produto } from '../types';
import { gerarMensagemVIP } from '../utils/vipFormatter';
import { gerarPDF } from '../utils/pdfGenerator';
import { enviarWhatsApp } from '../utils/whatsappSender';
import { aplicarDesconto } from '../utils/discountEngine';
import { Link } from 'react-router-dom';
import { ShoppingCart, FileText, MessageCircle, Save, Copy, Percent, Trash2, LogOut } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs, addDoc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

export default function Orcamento() {
  const { user, logout } = useAuth();
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [cliente, setCliente] = useState('');
  const [telefone, setTelefone] = useState('');
  const [obs, setObs] = useState('');
  const [desconto, setDesconto] = useState(0);
  const [selectedProdutos, setSelectedProdutos] = useState<Produto[]>([]);
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    const fetchProdutos = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'produtos'));
        const produtosData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Produto[];
        
        // Se não houver produtos no Firebase, vamos inserir alguns mockados para teste
        if (produtosData.length === 0) {
           const mockProdutos = [
            { nome: 'Cama Box King Light Stress', preco_pix: 4500, preco_prazo: 5000 },
            { nome: 'Colchão Queen Montblanc', preco_pix: 3200, preco_prazo: 3600 },
            { nome: 'Travesseiro Viscoelástico', preco_pix: 150, preco_prazo: 180 }
          ];
          for (const p of mockProdutos) {
            await addDoc(collection(db, 'produtos'), p);
          }
          const newSnapshot = await getDocs(collection(db, 'produtos'));
          setProdutos(newSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Produto[]);
        } else {
          setProdutos(produtosData);
        }
      } catch (error) {
        console.error("Erro ao buscar produtos:", error);
      }
    };
    
    if (user) {
      fetchProdutos();
    }
  }, [user]);

  const totais = selectedProdutos.reduce((acc, p) => {
    acc.pix += p.preco_pix;
    acc.prazo += p.preco_prazo;
    return acc;
  }, { pix: 0, prazo: 0 });

  const pixComDesconto = aplicarDesconto(totais.pix, desconto);
  const parcela = totais.prazo / 12;

  useEffect(() => {
    if (cliente && selectedProdutos.length > 0) {
      const produtosComDesconto = selectedProdutos.map(p => ({
        ...p,
        preco_pix: aplicarDesconto(p.preco_pix, desconto)
      }));
      setMensagem(gerarMensagemVIP(cliente, produtosComDesconto, obs));
    } else {
      setMensagem('');
    }
  }, [cliente, selectedProdutos, obs, desconto]);

  const handleAddProduto = (produto: Produto) => {
    setSelectedProdutos([...selectedProdutos, produto]);
  };

  const handleRemoveProduto = (index: number) => {
    const newSelected = [...selectedProdutos];
    newSelected.splice(index, 1);
    setSelectedProdutos(newSelected);
  };

  const handleSalvar = async () => {
    if (!cliente || selectedProdutos.length === 0) return alert('Preencha cliente e selecione produtos');
    if (!user) return alert('Usuário não autenticado');
    
    try {
      await addDoc(collection(db, 'orcamentos'), {
        cliente,
        produtos: JSON.stringify(selectedProdutos),
        pix_total: pixComDesconto,
        prazo_total: totais.prazo,
        parcelas: 12,
        data: new Date().toISOString(),
        authorUid: user.uid
      });
      alert('Orçamento salvo com sucesso!');
      setCliente('');
      setTelefone('');
      setObs('');
      setSelectedProdutos([]);
      setDesconto(0);
    } catch (e) {
      console.error(e);
      alert('Erro ao salvar orçamento');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(mensagem);
    alert('Copiado para a área de transferência!');
  };

  return (
    <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Column - Form */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Gerador de Orçamento VIP</h1>
          <div className="flex items-center gap-4">
            <Link to="/historico" className="text-blue-600 hover:underline font-medium">Ver Histórico &rarr;</Link>
            <button onClick={logout} className="text-gray-500 hover:text-red-600" title="Sair">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Cliente</label>
              <input 
                type="text" 
                value={cliente}
                onChange={e => setCliente(e.target.value)}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Ex: João Silva"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp do Cliente</label>
              <input 
                type="text" 
                value={telefone}
                onChange={e => setTelefone(e.target.value)}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Ex: 5522999999999"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Catálogo de Produtos</label>
            <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto p-2 border border-gray-200 rounded-lg bg-gray-50">
              {produtos.map(p => (
                <div key={p.id} className="flex justify-between items-center p-3 bg-white rounded border border-gray-100 shadow-sm">
                  <div>
                    <p className="font-medium text-sm text-gray-800">{p.nome}</p>
                    <p className="text-xs text-gray-500 mt-1">Pix: R$ {p.preco_pix.toFixed(2)} | Prazo: R$ {p.preco_prazo.toFixed(2)}</p>
                  </div>
                  <button 
                    onClick={() => handleAddProduto(p)}
                    className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 text-sm font-medium transition-colors"
                  >
                    Adicionar
                  </button>
                </div>
              ))}
            </div>
          </div>

          {selectedProdutos.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Produtos Selecionados</label>
              <div className="space-y-2">
                {selectedProdutos.map((p, i) => (
                  <div key={i} className="flex justify-between items-center p-2 bg-blue-50 rounded border border-blue-100">
                    <span className="text-sm font-medium text-blue-900">{i + 1}. {p.nome}</span>
                    <button onClick={() => handleRemoveProduto(i)} className="text-red-500 hover:text-red-700 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Desconto PIX (%)</label>
              <div className="flex items-center gap-2 relative">
                <Percent className="w-4 h-4 text-gray-400 absolute left-3" />
                <input 
                  type="number" 
                  value={desconto}
                  onChange={e => setDesconto(Number(e.target.value))}
                  className="w-full pl-9 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  min="0"
                  max="100"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Observações</label>
            <textarea 
              value={obs}
              onChange={e => setObs(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              rows={3}
              placeholder="Ex: Entrega na sexta-feira..."
            />
          </div>
        </div>
      </div>

      {/* Right Column - Preview & Actions */}
      <div className="space-y-6">
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 h-full flex flex-col">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-green-600" />
            Preview WhatsApp
          </h2>
          
          <div className="flex-1 bg-white p-5 rounded-lg border border-gray-200 whitespace-pre-wrap font-mono text-sm overflow-y-auto min-h-[400px] shadow-inner text-gray-700">
            {mensagem || <span className="text-gray-400 italic">Preencha os dados e selecione produtos para ver o preview...</span>}
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6">
            <button 
              onClick={handleCopy}
              disabled={!mensagem}
              className="flex items-center justify-center gap-2 p-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors font-medium"
            >
              <Copy className="w-4 h-4" /> Copiar Texto
            </button>
            <button 
              onClick={() => gerarPDF(cliente, selectedProdutos.map(p => ({...p, preco_pix: aplicarDesconto(p.preco_pix, desconto)})), { pix: pixComDesconto, prazo: totais.prazo })}
              disabled={!mensagem}
              className="flex items-center justify-center gap-2 p-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors font-medium"
            >
              <FileText className="w-4 h-4" /> Gerar PDF
            </button>
            <button 
              onClick={() => enviarWhatsApp(mensagem, telefone)}
              disabled={!mensagem}
              className="flex items-center justify-center gap-2 p-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors font-medium"
            >
              <MessageCircle className="w-4 h-4" /> Enviar WhatsApp
            </button>
            <button 
              onClick={handleSalvar}
              disabled={!mensagem}
              className="flex items-center justify-center gap-2 p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium"
            >
              <Save className="w-4 h-4" /> Salvar Orçamento
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
