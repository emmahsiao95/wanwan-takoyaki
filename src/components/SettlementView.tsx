import React from 'react';
import {
  ArrowLeft,
  CookingPot,
  PiggyBank,
  ReceiptText,
  RotateCcw,
  Sparkles,
  Star,
  Store,
} from 'lucide-react';
import { getAllFillingsMap, getAllSaucesMap } from '../data/gameData';
import { RoundSummary } from '../types/game';
import { CustomerAvatar } from './CustomerAvatar';

interface SettlementViewProps {
  summary: RoundSummary;
  totalCoins: number;
  onGoShop: () => void;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export function SettlementView({
  summary,
  totalCoins,
  onGoShop,
  onPlayAgain,
  onGoHome,
}: SettlementViewProps) {
  const fillingsMap = getAllFillingsMap();
  const saucesMap = getAllSaucesMap();

  const filledStars = Math.max(1, Math.min(5, Math.round(summary.averageRating || 3)));

  const getTagStyle = (tag: string) => {
    if (tag === '完美客製') return 'bg-[#00665E] text-white';
    if (tag === '火候剛好') return 'bg-[#107E57] text-white';
    if (tag === '少一味撒料' || tag === '稍微偏軟') return 'bg-[#F3E5AB] text-[#7A5207]';
    return 'bg-[#FBE4DF] text-[#9E3304]';
  };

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
              營業結算與顧客評分
            </span>
          </div>

          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FDF3D1] border border-[#F5E09C] text-[#7A4B08] text-xs sm:text-sm font-extrabold whitespace-nowrap tabular-nums">
            <PiggyBank className="w-4 h-4 text-[#9E620A]" />
            <span>攤位總金幣 NT$ {totalCoins.toLocaleString()}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Summary Card */}
          <section className="bg-white rounded-2xl border border-[#EAE2D6] p-6 sm:p-7 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#00665E] text-white text-xs font-extrabold whitespace-nowrap">
                  {summary.gradeLabel}
                </span>
                <span className="text-xs font-semibold text-[#7B6B61]">
                  第 {String(summary.roundNumber).padStart(2, '0')} 輪夜市擺攤結束
                </span>
              </div>

              <div className="flex items-center gap-1" aria-label={`平均評分 ${summary.averageRating} 顆星`}>
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`w-5 h-5 ${
                      idx < filledStars
                        ? 'text-[#B45309] fill-[#B45309]'
                        : 'text-[#E4D9C9] fill-[#E4D9C9]'
                    }`}
                  />
                ))}
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-[#2A201B] tracking-tight mb-6">
              {summary.headline}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#F7F3ED] border border-[#EBE3D6] p-4">
                <p className="text-xs font-semibold text-[#7B6B61] mb-1.5">本輪實收營收</p>
                <p className="text-2xl font-black text-[#9E3304] font-mono-num">
                  NT$ {summary.totalRevenue.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl bg-[#F7F3ED] border border-[#EBE3D6] p-4">
                <p className="text-xs font-semibold text-[#7B6B61] mb-1.5">最高連擊紀錄</p>
                <p className="text-2xl font-black text-[#00665E] font-mono-num">
                  x{summary.maxCombo} <span className="text-lg font-extrabold">連擊</span>
                </p>
              </div>
              <div className="rounded-xl bg-[#F7F3ED] border border-[#EBE3D6] p-4">
                <p className="text-xs font-semibold text-[#7B6B61] mb-1.5">配料準確率</p>
                <p className="text-2xl font-black text-[#15803D] font-mono-num">
                  {summary.averageAccuracy}%
                </p>
              </div>
            </div>
          </section>

          {/* Completed Order Reviews */}
          <section className="bg-white rounded-2xl border border-[#EAE2D6] p-6 sm:p-7 shadow-xs">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h3 className="text-lg font-extrabold text-[#2A201B]">本輪出餐評價明細</h3>
              <span className="text-xs font-semibold text-[#7B6B61] tabular-nums">
                共完成 {summary.reviews.length} 筆訂單
              </span>
            </div>

            {summary.reviews.length === 0 ? (
              <div className="rounded-xl bg-[#FAF6F0] border border-dashed border-[#DFD3C2] p-8 text-center">
                <p className="text-sm font-bold text-[#6B5B52]">本輪尚未送出任何章魚燒訂單</p>
                <p className="text-xs text-[#8D7C72] mt-1">
                  點擊「再來一輪擺攤」，把握 90 秒倒麵糊、夾料、翻面與淋醬！
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {summary.reviews.map((review) => {
                  const fillingNames =
                    review.fillingsUsed.length > 0
                      ? review.fillingsUsed.map((id) => fillingsMap[id]?.name || id).join(' + ')
                      : '純麵糊';
                  const sauceNames =
                    review.saucesUsed.length > 0
                      ? review.saucesUsed.map((id) => saucesMap[id]?.name || id).join('、')
                      : '無淋醬';

                  return (
                    <div
                      key={review.orderNumber}
                      className="rounded-xl border border-[#EAE2D6] bg-white p-4 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <CustomerAvatar
                          src={review.customer.avatar}
                          alt={review.customer.name}
                          sizeClass="w-11 h-11"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-sm font-extrabold text-[#2A201B] truncate">
                              {review.customer.name}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${getTagStyle(
                                review.statusTag
                              )}`}
                            >
                              {review.statusTag}
                            </span>
                          </div>
                          <p className="text-xs text-[#7B6B61] truncate">
                            {fillingNames} · {sauceNames}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-sm font-black text-[#9E3304] font-mono-num">
                          +NT$ {review.payout}
                        </p>
                        <p className="text-xs font-bold text-[#6B5B52] mt-0.5 tabular-nums">
                          {review.rating.toFixed(1)} ★
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Cash Register Breakdown */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#EAE2D6] p-6 sm:p-7 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-dashed border-[#DFD3C2]">
            <div className="flex items-center gap-2">
              <ReceiptText className="w-5 h-5 text-[#9E3304]" />
              <h3 className="text-lg font-extrabold text-[#2A201B]">夜市收銀明細</h3>
            </div>
            <span className="text-xs font-bold text-[#7B6B61] font-mono-num">
              NO. 2026-{String(summary.roundNumber).padStart(2, '0')}
            </span>
          </div>

          <div className="py-5 space-y-3.5 text-sm border-b border-dashed border-[#DFD3C2]">
            <div className="flex items-center justify-between">
              <span className="text-[#5E4D44] font-medium">章魚燒基本出餐營收</span>
              <span className="font-bold text-[#2A201B] font-mono-num">
                NT$ {summary.baseRevenue.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#5E4D44] font-medium">客製內餡精準加給</span>
              <span className="font-bold text-[#2A201B] font-mono-num">
                NT$ {summary.fillingBonus.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#5E4D44] font-medium">外酥內軟火候小費</span>
              <span className="font-bold text-[#2A201B] font-mono-num">
                NT$ {summary.heatTip.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#5E4D44] font-medium">連擊速度獎勵金</span>
              <span className="font-bold text-[#15803D] font-mono-num">
                +NT$ {summary.comboBonus.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="py-5 flex items-center justify-between">
            <span className="text-base font-extrabold text-[#2A201B]">本輪總入帳</span>
            <span className="text-2xl font-black text-[#9E3304] font-mono-num">
              NT$ {summary.totalRevenue.toLocaleString()}
            </span>
          </div>

          <div className="rounded-xl bg-[#FDF3D1] border border-[#F5E09C] px-4 py-3 flex items-center justify-between text-xs font-bold text-[#7A4B08] mb-5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#B45309]" />
              <span>已累積攤位金幣，可前往商城添購配料！</span>
            </div>
            <span className="font-mono-num">NT$ {totalCoins.toLocaleString()}</span>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={onGoShop}
              className="w-full py-3.5 px-5 rounded-full bg-[#9E3304] hover:bg-[#842A03] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Store className="w-4 h-4" />
              <span>前往內餡升級商城</span>
            </button>

            <button
              type="button"
              onClick={onPlayAgain}
              className="w-full py-3.5 px-5 rounded-full bg-[#00665E] hover:bg-[#00524B] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>再來一輪擺攤</span>
            </button>

            <button
              type="button"
              onClick={onGoHome}
              className="w-full py-3 px-5 rounded-full bg-[#F3EFE8] hover:bg-[#E8E0D5] border border-[#E0D6C8] text-[#4C3C33] font-bold text-sm transition-colors cursor-pointer"
            >
              返回遊戲首頁
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
}
