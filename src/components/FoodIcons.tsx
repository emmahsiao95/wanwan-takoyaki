import React from 'react';
import {
  Beef,
  CircleDot,
  CookingPot,
  Croissant,
  Droplets,
  Flame,
  Leaf,
  Shell,
  Shrimp,
  Sparkles,
  Sprout,
  Utensils,
  Wheat,
} from 'lucide-react';
import { FillingItem, SauceItem, ShopItem } from '../types/game';

export function FillingIcon({
  iconKey,
  className = 'w-4 h-4',
}: {
  iconKey: FillingItem['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'octopus':
      return <Shell className={className} />;
    case 'shrimp':
      return <Shrimp className={className} />;
    case 'bacon':
      return <Beef className={className} />;
    case 'corn':
      return <Wheat className={className} />;
    case 'cabbage':
      return <Leaf className={className} />;
    case 'scallion':
      return <Sprout className={className} />;
    case 'cheese':
      return <Sparkles className={className} />;
    case 'mochi':
      return <Croissant className={className} />;
    case 'roe':
      return <CircleDot className={className} />;
    case 'chicken':
      return <Leaf className={className} />;
    case 'centuryEgg':
      return <CircleDot className={className} />;
    case 'scallop':
      return <Shell className={className} />;
    default:
      return <Utensils className={className} />;
  }
}

export function SauceIcon({
  iconKey,
  className = 'w-4 h-4',
}: {
  iconKey: SauceItem['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'soy':
    case 'mayo':
    case 'mustard':
    case 'chili':
    case 'truffle':
      return <Droplets className={className} />;
    case 'mala':
      return <Flame className={className} />;
    case 'bonito':
    case 'nori':
      return <Sparkles className={className} />;
    default:
      return <Droplets className={className} />;
  }
}

export function ShopItemIcon({
  iconKey,
  className = 'w-5 h-5',
}: {
  iconKey: ShopItem['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'chicken':
      return <Leaf className={className} />;
    case 'centuryEgg':
      return <CircleDot className={className} />;
    case 'scallop':
      return <Shell className={className} />;
    case 'truffle':
      return <Droplets className={className} />;
    case 'mala':
      return <Flame className={className} />;
    case 'grill':
      return <CookingPot className={className} />;
    default:
      return <Utensils className={className} />;
  }
}
