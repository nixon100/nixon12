import { Gender } from '../types';

export interface CategoryTabConfig {
  id: 'all' | 'boys' | 'girls';
  label: string;
  badge: string;
}

export interface SubcategoryConfig {
  id: string; // e.g. 'all', 'trousers', 'shorts', 'tshirts', 'sportswear', 'hoodies', 'dresses', 'skirts', 'ethnic'
  label: string;
  shortLabel?: string;
  applicableGender: 'all' | 'boys' | 'girls';
  icon: string; // FontAwesome or Lucide hint
}

export const MAIN_CATEGORY_TABS: CategoryTabConfig[] = [
  { id: 'all', label: 'All Styles', badge: 'Common View' },
  { id: 'boys', label: 'Boys Squad', badge: 'Boys Collection' },
  { id: 'girls', label: 'Girls Magic', badge: 'Girls Collection' }
];

export const SUBCATEGORIES_BY_GENDER: Record<'all' | 'boys' | 'girls', SubcategoryConfig[]> = {
  all: [
    { id: 'all', label: 'All Categories', shortLabel: 'All', applicableGender: 'all', icon: 'fa-layer-group' },
    { id: 'tshirts', label: 'T-Shirts & Tops', shortLabel: 'T-Shirts', applicableGender: 'all', icon: 'fa-shirt' },
    { id: 'trousers', label: 'Trousers & Chinos', shortLabel: 'Trousers', applicableGender: 'all', icon: 'fa-vest-patches' },
    { id: 'shorts', label: 'Shorts & Playwear', shortLabel: 'Shorts', applicableGender: 'all', icon: 'fa-scissors' },
    { id: 'sportswear', label: 'Sport Bracers & Activewear', shortLabel: 'Sportswear', applicableGender: 'all', icon: 'fa-person-running' },
    { id: 'hoodies', label: 'Hoodies & Sweatshirts', shortLabel: 'Hoodies', applicableGender: 'all', icon: 'fa-snowflake' },
    { id: 'dresses', label: 'Dresses & Gowns', shortLabel: 'Dresses', applicableGender: 'all', icon: 'fa-wand-magic-sparkles' },
    { id: 'ethnic', label: 'Ethnic & Festive', shortLabel: 'Festive', applicableGender: 'all', icon: 'fa-crown' }
  ],
  boys: [
    { id: 'all', label: 'All Boys', shortLabel: 'All', applicableGender: 'boys', icon: 'fa-layer-group' },
    { id: 'trousers', label: 'Trousers & Chinos', shortLabel: 'Trousers', applicableGender: 'boys', icon: 'fa-vest-patches' },
    { id: 'shorts', label: 'Cotton Shorts', shortLabel: 'Shorts', applicableGender: 'boys', icon: 'fa-scissors' },
    { id: 'tshirts', label: 'T-Shirts & Polos', shortLabel: 'T-Shirts', applicableGender: 'boys', icon: 'fa-shirt' },
    { id: 'hoodies', label: 'Sweatshirts & Hoodies', shortLabel: 'Sweatshirts', applicableGender: 'boys', icon: 'fa-snowflake' },
    { id: 'sportswear', label: 'Sportswear & Track', shortLabel: 'Sportswear', applicableGender: 'boys', icon: 'fa-person-running' },
    { id: 'ethnic', label: 'Kurta & Festive', shortLabel: 'Festive', applicableGender: 'boys', icon: 'fa-crown' }
  ],
  girls: [
    { id: 'all', label: 'All Girls', shortLabel: 'All', applicableGender: 'girls', icon: 'fa-layer-group' },
    { id: 'shorts', label: 'Shorts & Culottes', shortLabel: 'Shorts', applicableGender: 'girls', icon: 'fa-scissors' },
    { id: 'tshirts', label: 'T-Shirts & Tops', shortLabel: 'T-Shirts', applicableGender: 'girls', icon: 'fa-shirt' },
    { id: 'sportswear', label: 'Sport Bracers & Active', shortLabel: 'Sport Bracer', applicableGender: 'girls', icon: 'fa-person-running' },
    { id: 'dresses', label: 'Dresses & Frocks', shortLabel: 'Dresses', applicableGender: 'girls', icon: 'fa-wand-magic-sparkles' },
    { id: 'trousers', label: 'Trousers & Overalls', shortLabel: 'Trousers', applicableGender: 'girls', icon: 'fa-vest-patches' },
    { id: 'skirts', label: 'Skirts & Pinafores', shortLabel: 'Skirts', applicableGender: 'girls', icon: 'fa-gem' },
    { id: 'ethnic', label: 'Anarkali & Festive', shortLabel: 'Festive', applicableGender: 'girls', icon: 'fa-crown' }
  ]
};

/**
 * Smart automatic classifier that detects product subcategory from title, tag, or description
 * if not explicitly stored in database.
 */
export function getProductSubcategory(product: {
  title: string;
  subcategory?: string;
  tag?: string;
  description?: string;
  category?: Gender;
}): string {
  if (product.subcategory && product.subcategory.trim()) {
    return product.subcategory.toLowerCase().trim();
  }

  const text = `${product.title} ${product.tag || ''} ${product.description || ''}`.toLowerCase();

  // Sportswear / Sport Bracers / Active
  if (
    text.includes('bracer') ||
    text.includes('sport bra') ||
    text.includes('sports bra') ||
    text.includes('activewear') ||
    text.includes('sport') ||
    text.includes('track jacket') ||
    text.includes('active')
  ) {
    return 'sportswear';
  }

  // Trousers / Chinos / Pants / Joggers / Culottes
  if (
    text.includes('trouser') ||
    text.includes('chino trouser') ||
    text.includes('pants') ||
    text.includes('jogger') ||
    text.includes('culotte') ||
    text.includes('jeans') ||
    text.includes('overall')
  ) {
    return 'trousers';
  }

  // Shorts / Rompers / Playsuits
  if (
    text.includes('short') ||
    text.includes('chino shorts') ||
    text.includes('romper') ||
    text.includes('playsuit') ||
    text.includes('trunks')
  ) {
    return 'shorts';
  }

  // Dresses / Frocks / Gowns / Pinafores
  if (
    text.includes('dress') ||
    text.includes('frock') ||
    text.includes('gown') ||
    text.includes('pinafore') ||
    text.includes('sundress')
  ) {
    return 'dresses';
  }

  // Skirts
  if (text.includes('skirt')) {
    return 'skirts';
  }

  // Hoodies / Sweatshirts / Cardigans / Sweaters
  if (
    text.includes('sweatshirt') ||
    text.includes('hoodie') ||
    text.includes('sweater') ||
    text.includes('cardigan') ||
    text.includes('fleece')
  ) {
    return 'hoodies';
  }

  // Ethnic / Kurta / Anarkali / Traditional
  if (
    text.includes('kurta') ||
    text.includes('anarkali') ||
    text.includes('churidar') ||
    text.includes('traditional') ||
    (text.includes('festive') && !text.includes('t-shirt'))
  ) {
    return 'ethnic';
  }

  // T-Shirts / Tops / Polos / Blouses
  if (
    text.includes('t-shirt') ||
    text.includes('tee') ||
    text.includes('polo') ||
    text.includes('blouse') ||
    text.includes('henley') ||
    text.includes('top') ||
    text.includes('shirt')
  ) {
    return 'tshirts';
  }

  return 'tshirts';
}
