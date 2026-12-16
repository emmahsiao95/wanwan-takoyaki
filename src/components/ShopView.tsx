import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CookingPot,
  PiggyBank,
  ShoppingBag,
  Utensils,
} from 'lucide-react';
import { SHOP_ITEMS } from '../data/gameData';
import { ShopCategory } from '../types/game';
import { ShopItemIcon } from './FoodIcons';

interface ShopViewProps {
  coins: number;
  unlockedShopIds: string[];
  activeShopIds: string[];
  onPurchase: (itemId: string, price: number) => void;
  onToggleActive: (itemId: string) => void;
  onBackToGrill: () => void;
  onGoHome: () => void;
}

const CATEGORY_TABS: { id: ShopCategory; label: string }[] = [
  { id: 'all', label: '全部商品' },
  { id: 'filling', label: '特色內餡' },
  { id: 'sauce', label: '特調醬料' },
  { id: 'equipment', label: '攤車設備' },
];

export function ShopView({
  coins,
  unlockedShopIds,
  activeShopIds,
  onPurchase,
  onToggleActive,
  onBackToGrill,
  onGoHome,
}: ShopViewProps) {
  const [filter, setFilter] = useState<ShopCategory>('all');

  const filteredItems =
    filter === 'all' ? SHOP_ITEMS : SHOP_ITEMS.filter((item) => item.category === filter);

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2A201B] flex flex-col">
      {/* Top Bar */}
      <header className="bg-white/95 border-b border-[#EAE2D6] sticky top-0 z-20 backdrop-blur-sm">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onGoHome}
              aria-label="返回首頁"
              className="w-9 h-9 rounded-full bg-[#F5EFE7] hover:bg-[#EBE2D6] text-[#4C3C33] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="w-9 h-9 rounded-xl bg-[#9E3304] text-white flex items-center justify-center">
              <CookingPot className="w-5 h-5" />
            </div>

            <span className="text-lg font-extrabold text-[#2A201B] whitespace-nowrap">
              丸丸大排檔
            </span>

            <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-[#D9F7F2] text-[#00665E] text-xs font-bold whitespace-nowrap">
              內餡解鎖與攤車升級商城
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FDF3D1] border border-[#F5E09C] text-[#7A4B08] text-xs sm:text-sm font-extrabold whitespace-nowrap tabular-nums">
              <PiggyBank className="w-4 h-4 text-[#9E620A]" />
              <span>可用金幣 NT$ {coins.toLocaleString()}</span>
            </div>

            <button
              type="button"
              onClick={onBackToGrill}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#9E3304] hover:bg-[#842A03] text-white text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>回到攤位開烤</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Banner & Filter Header */}
        <section className="bg-white rounded-2xl border border-[#EAE2D6] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-xs">
          <div>
            <h2 className="text-2xl font-black text-[#2A201B] tracking-tight mb-1.5">
              擴充你的鹹水雞式內餡料盤
            </h2>
            <p className="text-sm text-[#6B5B52]">
              解鎖更多台灣夜市特色配料、特調醬汁與鐵板設備，吸引高單價熟客並提升出餐收益。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {CATEGORY_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#00665E] text-white'
                      : 'bg-white hover:bg-[#F5EFE7] border border-[#E4D9C9] text-[#4C3C33]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Product Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => {
            const isUnlocked = unlockedShopIds.includes(item.id);
            const isActive = activeShopIds.includes(item.id);
            const canAfford = coins >= item.price;
            const iconTextColor = item.iconBg === '#F3E8A6' ? 'text-[#7A5207]' : 'text-white';

            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-[#EAE2D6] p-6 flex flex-col justify-between shadow-xs hover:border-[#D9CBB8] transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${iconTextColor}`}
                        style={{ backgroundColor: item.iconBg }}
                      >
                        <ShopItemIcon iconKey={item.iconKey} className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-[#2A201B]">{item.name}</h3>
                        <p className="text-xs font-semibold text-[#7B6B61] mt-0.5">
                          {item.categoryLabel}
                        </p>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-[#FDF3D1] text-[#8E5708] text-[11px] font-bold whitespace-nowrap shrink-0">
                      {item.badge}
                    </span>
                  </div>

                  <p className="text-sm text-[#574840] leading-relaxed mb-6">{item.description}</p>
                </div>

                {isUnlocked ? (
                  <button
                    type="button"
                    onClick={() => onToggleActive(item.id)}
                    className={`w-full py-3 px-4 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#99F6E4] hover:bg-[#7EE8D4] text-[#005B53]'
                        : 'bg-[#F3EFE8] hover:bg-[#E7E0D4] text-[#5E4D44]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isActive ? '已解鎖 · 使用中' : '已解鎖 · 點擊啟用'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onPurchase(item.id, item.price)}
                    className={`w-full py-3 px-4 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                      canAfford
                        ? 'bg-[#9E3304] hover:bg-[#842A03] text-white cursor-pointer'
                        : 'bg-[#EFE9E0] text-[#9E8E84] cursor-not-allowed'
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span className="font-mono-num">
                      {canAfford
                        ? `解鎖購買 · NT$ ${item.price}`
                        : `金幣不足 · NT$ ${item.price}`}
                    </span>
                  </button>
                )}
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
