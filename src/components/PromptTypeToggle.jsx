import React from 'react';
import { Code, Type } from 'lucide-react';

const TYPES = [
  { value: 'component', label: 'Component', Icon: Code },
  { value: 'hook', label: 'Custom Hook', Icon: Type },
];

export default function PromptTypeToggle({ value, onChange, className, buttonClassName, iconSize = 13 }) {
  return (
    <div className={className}>
      {TYPES.map(({ value: type, label, Icon }) => (
        <button
          key={type}
          type="button"
          className={`${buttonClassName} ${value === type ? 'active' : ''}`}
          onClick={() => onChange(type)}
        >
          <Icon size={iconSize} /> {label}
        </button>
      ))}
    </div>
  );
}
