import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, X, TrendingUp, TrendingDown, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Investments() {
  const [showForm, setShowForm] = useState(false);
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    tipo: 'aporte',
    valor: '',
    data: new Date().toISOString().split('T')[0],
    descricao: '',
  });

  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: investments = [], isLoading } = useQuery({
    queryKey: ['investments', user?.email],
    queryFn: async () => {
      const currentUser = await base44.auth.me();
      return base44.entities.Investment.filter({ created_by: currentUser.email }, '-data');
    },
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Investment.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      setShowForm(false);
      setFormData({
        tipo: 'aporte',
        valor: '',
        data: new Date().toISOString().split('T')[0],
        descricao: '',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Investment.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      valor: parseFloat(formData.valor),
    });
  };

  const totalAportes = investments
    .filter(i => i.tipo === 'aporte')
    .reduce((sum, i) => sum + i.valor, 0);

  const totalSaques = investments
    .filter(i => i.tipo === 'saque')
    .reduce((sum, i) => sum + i.valor, 0);

  const saldoTotal = totalAportes - totalSaques;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-500 to-pink-600 bg-clip-text text-transparent mb-2">
            Investimentos
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Controle sua poupança e investimentos
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nova Movimentação
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="glass-card p-6">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
            Total de Aportes
          </p>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400">
            R$ {totalAportes.toFixed(2)}
          </p>
        </Card>
        <Card className="glass-card p-6">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
            Total de Saques
          </p>
          <p className="text-3xl font-bold text-red-600 dark:text-red-400">
            R$ {totalSaques.toFixed(2)}
          </p>
        </Card>
        <Card className="glass-card p-6">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
            Saldo Total
          </p>
          <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            R$ {saldoTotal.toFixed(2)}
          </p>
        </Card>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card className="glass-card border-2 border-purple-200/50 dark:border-purple-800/50">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg bg-gradient-to-r from-purple-500 to-pink-600 bg-clip-text text-transparent">
                    Nova Movimentação
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowForm(false)}
                    className="h-8 w-8"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Tipo</Label>
                      <Select
                        value={formData.tipo}
                        onValueChange={(value) => setFormData({ ...formData, tipo: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="aporte">💰 Aporte</SelectItem>
                          <SelectItem value="saque">💸 Saque</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Valor</Label>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0,00"
                        value={formData.valor}
                        onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                        required
                        className="text-lg font-semibold"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Data</Label>
                    <Input
                      type="date"
                      value={formData.data}
                      onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>
                      {formData.tipo === 'aporte' ? 'Descrição do Investimento' : 'Motivo do Saque'}
                    </Label>
                    <Textarea
                      placeholder={formData.tipo === 'aporte' ? 'Ex: Tesouro Direto, CDB, Ações...' : 'Ex: Emergência, compra planejada...'}
                      value={formData.descricao}
                      onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                      required
                      rows={3}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Movimentação
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Card className="glass-card p-6">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
          Histórico de Movimentações
        </h2>

        {isLoading ? (
          <div className="text-center py-12 text-slate-500 dark:text-slate-400">
            Carregando...
          </div>
        ) : investments.length === 0 ? (
          <div className="text-center py-12 text-slate-500 dark:text-slate-400">
            Nenhuma movimentação encontrada
          </div>
        ) : (
          <div className="space-y-3">
            {investments.map((investment, index) => (
              <motion.div
                key={investment.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="glass-card p-4 hover:shadow-lg transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        investment.tipo === 'aporte'
                          ? 'bg-green-100 dark:bg-green-900/30'
                          : 'bg-red-100 dark:bg-red-900/30'
                      }`}>
                        {investment.tipo === 'aporte' ? (
                          <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                        ) : (
                          <TrendingDown className="w-6 h-6 text-red-600 dark:text-red-400" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-slate-900 dark:text-white truncate">
                            {investment.descricao}
                          </h4>
                          <Badge variant={investment.tipo === 'aporte' ? 'default' : 'destructive'}>
                            {investment.tipo === 'aporte' ? 'Aporte' : 'Saque'}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {format(new Date(investment.data), "dd 'de' MMMM, yyyy", { locale: ptBR })}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className={`text-xl font-bold ${
                          investment.tipo === 'aporte'
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}>
                          {investment.tipo === 'aporte' ? '+' : '-'} R$ {investment.valor.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(investment.id)}
                      className="ml-4 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}