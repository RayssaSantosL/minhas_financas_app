import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TransactionForm from '../components/finance/TransactionForm';
import TransactionList from '../components/finance/TransactionList';
import { Plus, Filter } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Transactions() {
  const [showForm, setShowForm] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions', user?.email],
    queryFn: async () => {
      const currentUser = await base44.auth.me();
      return base44.entities.Transaction.filter({ created_by: currentUser.email }, '-data');
    },
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Transaction.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      setShowForm(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Transaction.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });

  const filteredTransactions = transactions.filter(t => {
    if (filterType === 'all') return true;
    return t.tipo === filterType;
  });

  const totalEntradas = transactions
    .filter(t => t.tipo === 'entrada')
    .reduce((sum, t) => sum + t.valor, 0);

  const totalSaidas = transactions
    .filter(t => t.tipo === 'saida')
    .reduce((sum, t) => sum + t.valor, 0);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent mb-2">
            Transações
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Gerencie suas entradas e saídas
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nova Transação
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="glass-card p-6">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
            Total de Entradas
          </p>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400">
            R$ {totalEntradas.toFixed(2)}
          </p>
        </Card>
        <Card className="glass-card p-6">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
            Total de Saídas
          </p>
          <p className="text-3xl font-bold text-red-600 dark:text-red-400">
            R$ {totalSaidas.toFixed(2)}
          </p>
        </Card>
      </div>

      <TransactionForm
        isOpen={showForm}
        onSubmit={(data) => createMutation.mutate(data)}
        onCancel={() => setShowForm(false)}
      />

      <Card className="glass-card p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Histórico
          </h2>
          <Tabs value={filterType} onValueChange={setFilterType}>
            <TabsList className="glass-card">
              <TabsTrigger value="all">Todas</TabsTrigger>
              <TabsTrigger value="entrada">Entradas</TabsTrigger>
              <TabsTrigger value="saida">Saídas</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-slate-500 dark:text-slate-400">
            Carregando...
          </div>
        ) : (
          <TransactionList
            transactions={filteredTransactions}
            onDelete={(id) => deleteMutation.mutate(id)}
          />
        )}
      </Card>
    </div>
  );
}