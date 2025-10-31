
import React, { useState } from 'react';
import { PlusIcon } from './icons/PlusIcon';
import { XCircleIcon } from './icons/XCircleIcon';

interface EquipmentManagerProps {
  requiredEquipment: string[];
  onAddEquipment: (item: string) => void;
  onRemoveEquipment: (item: string) => void;
}

export const EquipmentManager: React.FC<EquipmentManagerProps> = ({
  requiredEquipment,
  onAddEquipment,
  onRemoveEquipment,
}) => {
  const [newItem, setNewItem] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItem.trim()) {
      onAddEquipment(newItem.trim());
      setNewItem('');
    }
  };

  return (
    <div className="bg-slate-900/30 backdrop-blur-md border border-slate-700 p-4 rounded-lg shadow-lg space-y-4">
      <h3 className="text-lg font-semibold text-slate-300">Manage Required Equipment</h3>
      
      <form onSubmit={handleAdd} className="flex items-center gap-2">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="e.g. Safety Gloves"
          className="flex-grow bg-slate-800/50 border border-slate-600 rounded-md px-3 py-2 text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
        />
        <button
          type="submit"
          className="flex-shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2 rounded-md transition-colors duration-200 disabled:bg-slate-500 disabled:cursor-not-allowed"
          disabled={!newItem.trim()}
          aria-label="Add new equipment"
        >
          <PlusIcon className="w-6 h-6" />
        </button>
      </form>

      {requiredEquipment.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {requiredEquipment.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 bg-slate-700/50 text-slate-300 text-sm font-medium pl-3 pr-2 py-1 rounded-full"
            >
              <span>{item}</span>
              <button onClick={() => onRemoveEquipment(item)} className="text-slate-400 hover:text-red-400" aria-label={`Remove ${item}`}>
                <XCircleIcon className="w-5 h-5" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-slate-500 text-sm text-center py-2">No equipment required. Add items using the field above.</p>
      )}
    </div>
  );
};
