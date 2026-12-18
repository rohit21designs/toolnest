import {
  ArrowLeftRight,
  Braces,
  Calculator,
  Calendar,
  CaseSensitive,
  Code2,
  Combine,
  FileCode2,
  FileDown,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileType2,
  GitCompare,
  Image as ImageIcon,
  Landmark,
  ListFilter,
  Maximize2,
  Minimize2,
  Percent,
  Presentation,
  Receipt,
  Scissors,
  Table,
  Type,
} from 'lucide-react';
import { CategoryMeta, ToolIconName } from '../config/tools';

export function ToolIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: ToolIconName;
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
    case 'combine':
      return <Combine className={className} aria-hidden="true" />;
    case 'scissors':
      return <Scissors className={className} aria-hidden="true" />;
    case 'file-image':
      return <FileImage className={className} aria-hidden="true" />;
    case 'file-down':
      return <FileDown className={className} aria-hidden="true" />;
    case 'arrow-left-right':
      return <ArrowLeftRight className={className} aria-hidden="true" />;
    case 'list-filter':
      return <ListFilter className={className} aria-hidden="true" />;
    case 'braces':
      return <Braces className={className} aria-hidden="true" />;
    case 'git-compare':
      return <GitCompare className={className} aria-hidden="true" />;
    case 'receipt':
      return <Receipt className={className} aria-hidden="true" />;
    case 'landmark':
      return <Landmark className={className} aria-hidden="true" />;
    case 'file-spreadsheet':
      return <FileSpreadsheet className={className} aria-hidden="true" />;
    case 'presentation':
      return <Presentation className={className} aria-hidden="true" />;
    case 'file-code':
      return <FileCode2 className={className} aria-hidden="true" />;
    case 'table':
      return <Table className={className} aria-hidden="true" />;
    case 'file-type':
      return <FileType2 className={className} aria-hidden="true" />;
    case 'image':
      return <ImageIcon className={className} aria-hidden="true" />;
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
    case 'arrow-left-right':
      return <ArrowLeftRight className={className} aria-hidden="true" />;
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
