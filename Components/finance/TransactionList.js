import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const categoryIcons = {
  alimentacao: '🍽️',
  transporte: '🚗',
  moradia: '🏠',
  saude: '💊',
  educacao: '📚',
  lazer: '🎮',
  compras: '🛍️',
  salario: '💼',
  freelance: '💻',
  investimentos: '📈',
  outros: '📌',
};

export default function TransactionList({ transactions, onDelete }) {
  if (transactions.length === 0) {
    return (
      <Card className="glass-card p-12 text-center">
        <p className="text-slate-500 dark:text-slate-400">
          Nenhuma transação encontrada
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((transaction, index) => (
        <motion.div
          key={transaction.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.05 }}
        >
          <Card className="glass-card p-4 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                  transaction.tipo === 'entrada' 
                    ? 'bg-green-100 dark:bg-green-900/30' 
                    : 'bg-red-100 dark:bg-red-900/30'
                }`}>
                  {transaction.tipo === 'entrada' ? (
                    <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                  ) : (
                    <TrendingDown className="w-6 h-6 text-red-600 dark:text-red-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-slate-900 dark:text-white truncate">
                      {transaction.descricao}
                    </h4>
                    {transaction.categoria && (
                      <Badge variant="secondary" className="text-xs">
                        {categoryIcons[transaction.categoria]} {transaction.categoria}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {format(new Date(transaction.data), "dd 'de' MMMM, yyyy", { locale: ptBR })}
                  </p>
                </div>

                <div className="text-right">
                  <p className={`text-xl font-bold ${
                    transaction.tipo === 'entrada'
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {transaction.tipo === 'entrada' ? '+' : '-'} R$ {transaction.valor.toFixed(2)}
                  </p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(transaction.id)}
                className="ml-4 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}