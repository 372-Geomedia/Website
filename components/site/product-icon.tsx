import {
  Activity, ClipboardCheck, ClipboardList, CloudRain, CodeXml, Construction, Crosshair, Database, FileCheck,
  FileSearch, FileSpreadsheet, FolderInput, Fuel, History, Landmark, Layers, Link2, Pentagon, Printer, Route,
  Scale, ScanEye, Search, Send, Share2, ShieldCheck, Ship, TriangleAlert, Truck, WifiOff, Waves, Wind, Wrench,
} from 'lucide-react';
import type { ProductIconName } from '@/lib/products';

const icons: Record<ProductIconName, typeof Layers> = {
  layers: Layers,
  'file-search': FileSearch,
  'wifi-off': WifiOff,
  crosshair: Crosshair,
  waves: Waves,
  fuel: Fuel,
  search: Search,
  history: History,
  landmark: Landmark,
  scale: Scale,
  'shield-check': ShieldCheck,
  'file-spreadsheet': FileSpreadsheet,
  'clipboard-list': ClipboardList,
  link: Link2,
  pentagon: Pentagon,
  database: Database,
  printer: Printer,
  activity: Activity,
  construction: Construction,
  truck: Truck,
  'clipboard-check': ClipboardCheck,
  wrench: Wrench,
  share: Share2,
  route: Route,
  'triangle-alert': TriangleAlert,
  'cloud-rain': CloudRain,
  send: Send,
  wind: Wind,
  'folder-input': FolderInput,
  'scan-eye': ScanEye,
  ship: Ship,
  'file-check': FileCheck,
  code: CodeXml,
};

export function ProductIcon({ name }: { name: ProductIconName }) {
  const Icon = icons[name];
  return <Icon size={22} strokeWidth={1.6} aria-hidden="true" />;
}
