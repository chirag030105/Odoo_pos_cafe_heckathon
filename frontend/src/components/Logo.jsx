import { Coffee } from 'lucide-react';

export default function Logo({ className = '' }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative">
        <Coffee className="w-8 h-8 text-primary-600" strokeWidth={2} />
      </div>
      <span className="text-2xl font-semibold text-gray-900 dark:text-white">
        Odoo <span className="text-primary-600">POS</span>
      </span>
    </div>
  );
}
