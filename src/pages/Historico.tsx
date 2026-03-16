import React, { useState, useEffect } from 'react';
import { Orcamento } from '../types';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, User, DollarSign, Package } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

export default function Historico() {
  const { user } = useAuth();
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([]);

  useEffect(() => {
    const fetchOrcamentos = async () => {
      try {
        const q = query(collection(db, 'orcamentos'), orderBy('data', 'desc'));
        const querySnapshot = await getDocs(q);
        const orcamentosData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Orcamento[];
        setOrcamentos(orcamentosData);
      } catch (error) {
        console.error("Erro ao buscar orçamentos:", error);
      }
    };

    if (user) {
      fetchOrcamentos();
    }
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="flex items-center gap-4 border-b border-gray-200 pb-4">
        <Link to="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </Link>
        <h1 className="text-3xl font-bold text-gray-800">Histórico de Orçamentos</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {orcamentos.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
            Nenhum orçamento salvo ainda.
          </div>
        ) : (
          orcamentos.map(orc => {
            let produtos = [];
            try {
              produtos = typeof orc.produtos === 'string' ? JSON.parse(orc.produtos) : orc.produtos;
            } catch (e) {
              console.error("Erro ao fazer parse dos produtos", e);
            }
            
            return (
              <div key={orc.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-2 mb-4 text-gray-800">
                  <User className="w-5 h-5 text-blue-500" />
                  <h2 className="text-xl font-semibold">{orc.cliente}</h2>
                </div>
                
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>{new Date(orc.data).toLocaleString('pt-BR')}</span>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <Package className="w-4 h-4 text-gray-400 mt-0.5" />
                    <div>
                      <span className="font-medium text-gray-700">Produtos:</span>
                      <ul className="list-disc list-inside ml-1 mt-1 text-gray-500">
                        {produtos.map((p: any, i: number) => (
                          <li key={i} className="truncate" title={p.nome}>{p.nome}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-gray-100 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Total Pix</p>
                      <p className="text-lg font-bold text-green-600">R$ {orc.pix_total.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Total Prazo</p>
                      <p className="text-lg font-bold text-blue-600">R$ {orc.prazo_total.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
