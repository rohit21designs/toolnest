import {
  Calculator,
  Calendar,
  CaseSensitive,
  Code2,
  FileText,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  Percent,
  Type,
} from 'lucide-react';
import { CategoryMeta, ToolMeta } from '../config/tools';

export function ToolIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: ToolMeta['iconName'];
  className?: string;
}) {
  switch (name) {
    case 'file-text':
      return <FileText className={className} aria-hidden="true" />;
    case 'case-sensitive':
      return <CaseSensitive className={className} aria-hidden="true" />;
    case 'minimize-2':
      return <Minimize2 className={className} aria-hidden="true" />;
    case 'maximize-2':
      return <Maximize2 className={className} aria-hidden="true" />;
    case 'percent':
      return <Percent className={className} aria-hidden="true" />;
    case 'calendar':
      return <Calendar className={className} aria-hidden="true" />;
  }
}

export function CategoryIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: CategoryMeta['iconName'];
  className?: string;
}) {
  switch (name) {
    case 'file-text':
      return <FileText className={className} aria-hidden="true" />;
    case 'image':
      return <ImageIcon className={className} aria-hidden="true" />;
    case 'type':
      return <Type className={className} aria-hidden="true" />;
    case 'calculator':
      return <Calculator className={className} aria-hidden="true" />;
    case 'code':
      return <Code2 className={className} aria-hidden="true" />;
  }
}
