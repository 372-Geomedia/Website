import type { ReactNode } from 'react';
import './products.css';

// Indexing is set per page: the menu and listed products are public, and each draft sets noindex.
export default function ProductsLayout({ children }: { children: ReactNode }) {
  return children;
}
