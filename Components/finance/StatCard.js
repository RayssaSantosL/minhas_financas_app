import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ title, value, icon: Icon, gradient, trend, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
            {title}
          </p>
          <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
            {value}
          </h3>
          {trend && (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {trend}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl ${gradient} bg-opacity-10`}>
          <Icon className={`w-6 h-6 ${gradient.replace('bg-gradient-to-br', 'text-pink-500')}`} />
        </div>
      </div>
    </motion.div>
  );
}