import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import StatCard from '../components/finance/StatCard';
import { TrendingUp, TrendingDown, Wallet, PiggyBank, Sparkles, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { motion } from 'framer-motion';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const COLORS = ['#ec4899', '#a78bfa', '#fbbf24', '#86efac', '#93c5fd', '#f472b6'];

export default function Dashboard() {
  const [forecast, setForecast] = useState(null);
  const [loadingForecast, setLoadingForecast] = useState(false);
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions', user?.email],
    queryFn: async () => {
      const currentUser = await base44.auth.me();
      return base44.entities.Transaction.filter({ created_by: currentUser.email }, '-data');
    },
    enabled: !!user,
  });

  const { data: investments = [] } = useQuery({
    queryKey: ['investments', user?.email],
    queryFn: async () => {
      const currentUser = await base44.auth.me();
      return base44.entities.Investment.filter({ created_by: currentUser.email }, '-data');
    },
    enabled: !!user,
  });

  const currentMonth = new Date();
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);

  const monthTransactions = transactions.filter(t => {
    const tDate = new Date(t.data);
    return tDate >= monthStart && tDate <= monthEnd;
  });

  const totalEntradas = monthTransactions
    .filter(t => t.tipo === 'entrada')
    .reduce((sum, t) => sum + t.valor, 0);

  const totalSaidas = monthTransactions
    .filter(t => t.tipo === 'saida')
    .reduce((sum, t) => sum + t.valor, 0);

  const totalInvestido = investments
    .filter(i => i.tipo === 'aporte')
    .reduce((sum, i) => sum + i.valor, 0) - 
    investments
    .filter(i => i.tipo === 'saque')
    .reduce((sum, i) => sum + i.valor, 0);

  const saldoMensal = totalEntradas - totalSaidas - totalInvestido;

  const gastosPorCategoria = monthTransactions
    .filter(t => t.tipo === 'saida' && t.categoria)
    .reduce((acc, t) => {
      acc[t.categoria] = (acc[t.categoria] || 0) + t.valor;
      return acc;
    }, {});

  const chartData = Object.entries(gastosPorCategoria).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }));

  const generateForecast = async () => {
    setLoadingForecast(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Analise os seguintes dados financeiros e faça uma previsão para o próximo mês:
        
Transações do mês atual:
- Total de entradas: R$ ${totalEntradas.toFixed(2)}
- Total de saídas: R$ ${totalSaidas.toFixed(2)}
- Saldo atual: R$ ${saldoMensal.toFixed(2)}

Detalhes das transações:
${JSON.stringify(monthTransactions, null, 2)}

Investimentos totais: R$ ${totalInvestido.toFixed(2)}

Com base nesses dados históricos, forneça:
1. Previsão de gastos para o próximo mês
2. Previsão de entradas para o próximo mês  
3. Saldo projetado
4. Recomendações práticas para melhorar as finanças
5. Análise de padrões de gastos

Seja específico e prático nas recomendações.`,
        response_json_schema: {
          type: 'object',
          properties: {
            gastos_previstos: { type: 'number' },
            entradas_previstas: { type: 'number' },
            saldo_projetado: { type: 'number' },
            recomendacoes: { type: 'array', items: { type: 'string' } },
            analise: { type: 'string' },
          },
        },
      });
      setForecast(result);
    } catch (error) {
      console.error('Erro ao gerar previsão:', error);
    }
    setLoadingForecast(false);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent mb-2">
          Dashboard Financeiro
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          {format(currentMonth, "MMMM 'de' yyyy", { locale: ptBR })}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Entradas"
          value={`R$ ${totalEntradas.toFixed(2)}`}
          icon={TrendingUp}
          gradient="bg-gradient-to-br from-green-400 to-emerald-500"
          delay={0.1}
        />
        <StatCard
          title="Saídas"
          value={`R$ ${totalSaidas.toFixed(2)}`}
          icon={TrendingDown}
          gradient="bg-gradient-to-br from-red-400 to-pink-500"
          delay={0.2}
        />
        <StatCard
          title="Saldo Mensal"
          value={`R$ ${saldoMensal.toFixed(2)}`}
          icon={Wallet}
          gradient={saldoMensal >= 0 ? "bg-gradient-to-br from-blue-400 to-cyan-500" : "bg-gradient-to-br from-orange-400 to-red-500"}
          delay={0.3}
        />
        <StatCard
          title="Investimentos"
          value={`R$ ${totalInvestido.toFixed(2)}`}
          icon={PiggyBank}
          gradient="bg-gradient-to-br from-purple-400 to-pink-500"
          delay={0.4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg text-slate-900 dark:text-white">
              Gastos por Categoria
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `R$ ${value.toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-500 dark:text-slate-400">
                Nenhum gasto registrado este mês
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="glass-card shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                Previsão do Próximo Mês
              </CardTitle>
              <Button
                onClick={generateForecast}
                disabled={loadingForecast || monthTransactions.length === 0}
                size="sm"
                className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600"
              >
                {loadingForecast ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Gerar Previsão'
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {forecast ? (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 rounded-lg bg-red-50 dark:bg-red-900/20">
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Gastos</p>
                    <p className="text-lg font-bold text-red-600 dark:text-red-400">
                      R$ {forecast.gastos_previstos.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Entradas</p>
                    <p className="text-lg font-bold text-green-600 dark:text-green-400">
                      R$ {forecast.entradas_previstas.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Saldo</p>
                    <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                      R$ {forecast.saldo_projetado.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-sm text-slate-900 dark:text-white mb-2">
                    Análise
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {forecast.analise}
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-sm text-slate-900 dark:text-white mb-2">
                    Recomendações
                  </h4>
                  <ul className="space-y-1">
                    {forecast.recomendacoes.map((rec, idx) => (
                      <li key={idx} className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
                        <span className="text-yellow-500">✨</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="h-[280px] flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400">
                <Sparkles className="w-12 h-12 mb-4 text-yellow-500" />
                <p className="mb-2">Clique em "Gerar Previsão" para</p>
                <p>obter insights sobre o próximo mês</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}