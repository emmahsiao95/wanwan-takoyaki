import React, { useState } from 'react';
import {
  ChefHat,
  Clock,
  CookingPot,
  Flame,
  HelpCircle,
  Palette,
  Play,
  ReceiptText,
  ShoppingBag,
  Sparkles,
  Store,
  Trophy,
  Utensils,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/gameData';
import { DbSyncStatus } from '../services/api';
import { GameMode } from '../types/game';

interface HomeViewProps {
  bestRevenue: number;
  coins: number;
  soundEnabled: boolean;
  dbStatus?: DbSyncStatus;
  onToggleSound: () => void;
  onStartGame: (mode: GameMode) => void;
  onOpenShop: () => void;
}

export function HomeView({
  bestRevenue,
  coins,
  soundEnabled,
  dbStatus = 'connecting',
  onToggleSound,
  onStartGame,
  onOpenShop,
}: HomeViewProps) {
  const [showGuide, setShowGuide] = useState(false);
  const [heroError, setHeroError] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2A201B] flex flex-col">
      {/* Top Bar */}
      <header className="bg-white/95 border-b border-[#EAE2D6] sticky top-0 z-20 backdrop-blur-sm">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-[#9E3304] text-white flex items-center justify-center shadow-sm">
              <CookingPot className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <h1 className="text-lg font-extrabold tracking-tight text-[#2A201B] whitespace-nowrap">
                丸丸大排檔
              </h1>
              <p className="text-[10px] font-bold tracking-widest text-[#9E3304] uppercase whitespace-nowrap">
                TAKOYAKI NIGHT MARKET
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FDF3D1] border border-[#F5E09C] text-[#925808] text-xs font-bold whitespace-nowrap tabular-nums">
              <Trophy className="w-3.5 h-3.5" />
              <span>最高營收 NT$ {bestRevenue.toLocaleString()}</span>
            </div>

            <button
              type="button"
              onClick={onOpenShop}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F5EFE7] hover:bg-[#EBE2D6] border border-[#E4D9C9] text-[#4C3C33] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#9E3304]" />
              <span className="tabular-nums">內餡商城 · NT$ {coins.toLocaleString()}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#F7F2EB] border border-[#E4D9C9] text-[#4C3C33] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#7A685E]" />
              <span>攤位玩法</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? '關閉音效' : '開啟音效'}
              title={soundEnabled ? '關閉音效' : '開啟音效'}
              className="w-8 h-8 rounded-full bg-white hover:bg-[#F7F2EB] border border-[#E4D9C9] text-[#5E4D44] flex items-center justify-center transition-colors cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 space-y-8">
        {/* Hero Banner */}
        <section className="relative rounded-2xl overflow-hidden shadow-md border border-[#E4D9C9] h-[240px] sm:h-[268px] flex items-center justify-center text-center">
          {!heroError ? (
            <img
              src={HERO_BANNER_IMAGE}
              alt="丸丸大排檔台灣夜市章魚燒攤位"
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#5C2208] via-[#842A03] to-[#26211E]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#1E140E]/55 via-[#1E140E]/65 to-[#1E140E]/80" />

          <div className="relative z-10 px-6 max-w-2xl mx-auto flex flex-col items-center">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FDF3D1] text-[#8E4C06] text-xs font-bold mb-3.5 shadow-sm">
              <Store className="w-3.5 h-3.5" />
              <span>夜市人氣第一攤 · 熱騰騰開烤中</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight mb-3 text-balance drop-shadow-sm">
              丸丸大排檔：客製化章魚燒
            </h2>
            <p className="text-sm sm:text-[15px] text-white/90 leading-relaxed max-w-xl">
              就像在鹹水雞攤位前夾菜一樣！從桌邊冰鎮料盤挑選新鮮內餡，掌控鐵板翻面火候，淋上客人指定的特調醬汁。
            </p>
          </div>
        </section>

        {/* Mode Selection */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-extrabold text-[#2A201B]">選擇今天的擺攤模式</h3>
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                  dbStatus === 'connected'
                    ? 'bg-[#E3F7F4] border-[#99E6DA] text-[#00665E]'
                    : dbStatus === 'connecting'
                    ? 'bg-[#FDF3D1] border-[#F5E09C] text-[#925808]'
                    : 'bg-[#F5EFE7] border-[#E4D9C9] text-[#7B6B61]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    dbStatus === 'connected'
                      ? 'bg-[#10B981]'
                      : dbStatus === 'connecting'
                      ? 'bg-[#F59E0B]'
                      : 'bg-[#9E8E84]'
                  }`}
                />
                {dbStatus === 'connected'
                  ? 'Supabase 已連線'
                  : dbStatus === 'connecting'
                  ? '雲端同步中'
                  : '本機離線暫存'}
              </span>
              <span className="hidden sm:inline text-xs font-medium text-[#7B6B61]">
                支援電腦滑鼠快速點擊操作
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Challenge Mode Card */}
            <div className="bg-white rounded-2xl border border-[#EAE2D6] p-6 sm:p-7 flex flex-col justify-between shadow-xs hover:border-[#D9CBB8] transition-colors">
              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#FFF0E8] text-[#9E3304] flex items-center justify-center shrink-0">
                      <ReceiptText className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-xl font-extrabold text-[#2A201B]">訂單挑戰模式</h4>
                      <p className="text-xs font-semibold text-[#7B6B61] mt-0.5">
                        限時 90 秒接單出餐，挑戰最高夜市營收
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#FFF0E8] text-[#9E3304] text-xs font-bold whitespace-nowrap shrink-0">
                    熱門玩法
                  </span>
                </div>

                <p className="text-sm text-[#574840] leading-relaxed mb-5">
                  每位熟客都有獨特口味要求——有人只要純章魚配芥末，有人要爆漿起司玉米雙拼。仔細核對訂單，在時間內完成翻面與淋醬！
                </p>

                <div className="flex flex-wrap gap-2 mb-6">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F1E9] text-[#574840] text-xs font-semibold">
                    <Clock className="w-3.5 h-3.5 text-[#7B6B61]" />
                    限時 90 秒
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F1E9] text-[#574840] text-xs font-semibold">
                    <Zap className="w-3.5 h-3.5 text-[#9E3304]" />
                    連續正確加倍獎金
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F1E9] text-[#574840] text-xs font-semibold">
                    <ChefHat className="w-3.5 h-3.5 text-[#00665E]" />
                    客製化內餡核對
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onStartGame('challenge')}
                className="w-full py-3.5 px-5 rounded-full bg-[#9E3304] hover:bg-[#842A03] active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>開始訂單挑戰</span>
              </button>
            </div>

            {/* Free Creation Mode Card */}
            <div className="bg-white rounded-2xl border border-[#EAE2D6] p-6 sm:p-7 flex flex-col justify-between shadow-xs hover:border-[#D9CBB8] transition-colors">
              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#E3F7F4] text-[#00665E] flex items-center justify-center shrink-0">
                      <Palette className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-xl font-extrabold text-[#2A201B]">自由創作模式</h4>
                      <p className="text-xs font-semibold text-[#7B6B61] mt-0.5">
                        無時間壓力，隨心混搭鹹水雞式內餡盤
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#E3F7F4] text-[#00665E] text-xs font-bold whitespace-nowrap shrink-0">
                    療癒慢烤
                  </span>
                </div>

                <p className="text-sm text-[#574840] leading-relaxed mb-5">
                  想把章魚、鮮蝦、麻糬跟起司全部塞進同一顆丸子裡嗎？桌邊 9 大格新鮮料盤與 6 種醬料任你混搭，烤出你的專屬夜市神級口味。
                </p>

                <div className="flex flex-wrap gap-2 mb-6">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F1E9] text-[#574840] text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-[#00665E]" />
                    無限時間練習
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F1E9] text-[#574840] text-xs font-semibold">
                    <Utensils className="w-3.5 h-3.5 text-[#9E3304]" />
                    9 種桌邊內餡全開
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F1E9] text-[#574840] text-xs font-semibold">
                    <Palette className="w-3.5 h-3.5 text-[#B45309]" />
                    創意口味命名
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onStartGame('free')}
                className="w-full py-3.5 px-5 rounded-full bg-[#00665E] hover:bg-[#00524B] active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
              >
                <CookingPot className="w-4 h-4" />
                <span>進入自由創作</span>
              </button>
            </div>
          </div>
        </section>

        {/* Bottom 4-Step Guide Strip */}
        <section className="bg-white rounded-2xl border border-[#EAE2D6] p-5 sm:p-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FAF6F0] border border-[#EFE7DB]">
              <div className="w-9 h-9 rounded-full bg-[#9E3304] text-white flex items-center justify-center font-extrabold text-sm shrink-0">
                1
              </div>
              <div>
                <p className="text-sm font-bold text-[#2A201B]">倒滿麵糊</p>
                <p className="text-xs text-[#7B6B61]">潤熱 12 孔鑄鐵烤盤</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FAF6F0] border border-[#EFE7DB]">
              <div className="w-9 h-9 rounded-full bg-[#9E3304] text-white flex items-center justify-center font-extrabold text-sm shrink-0">
                2
              </div>
              <div>
                <p className="text-sm font-bold text-[#2A201B]">桌邊夾內餡</p>
                <p className="text-xs text-[#7B6B61]">核對客人客製配料</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FAF6F0] border border-[#EFE7DB]">
              <div className="w-9 h-9 rounded-full bg-[#9E3304] text-white flex items-center justify-center font-extrabold text-sm shrink-0">
                3
              </div>
              <div>
                <p className="text-sm font-bold text-[#2A201B]">鐵板翻面</p>
                <p className="text-xs text-[#7B6B61]">掌握 65%–92% 黃金熟度</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FAF6F0] border border-[#EFE7DB]">
              <div className="w-9 h-9 rounded-full bg-[#9E3304] text-white flex items-center justify-center font-extrabold text-sm shrink-0">
                4
              </div>
              <div>
                <p className="text-sm font-bold text-[#2A201B]">淋醬出餐</p>
                <p className="text-xs text-[#7B6B61]">美乃滋與柴魚片點綴</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* How to Play Modal */}
      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[#EAE2D6] max-w-lg w-full p-6 shadow-xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFF0E8] text-[#9E3304] flex items-center justify-center">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-[#2A201B]">丸丸大排檔 · 攤位玩法說明</h3>
                  <p className="text-xs text-[#7B6B61]">四步驟成為夜市 S 級章魚燒神手</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-8 h-8 rounded-full hover:bg-[#F5EFE7] flex items-center justify-center text-[#7B6B61] cursor-pointer"
                aria-label="關閉視窗"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[#4C3C33]">
              <div className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#EAE2D6]">
                <p className="font-bold text-[#2A201B] mb-1">1. 倒麵糊 → 2. 夾內餡</p>
                <p className="text-xs leading-relaxed text-[#6B5B52]">
                  按下「倒滿麵糊」後，就像在鹹水雞攤位前夾菜一樣，點擊右側「桌邊內餡冰櫃」加入客人指定的配料。
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#EAE2D6]">
                <p className="font-bold text-[#2A201B] mb-1">3. 翻面掌控黃金火候</p>
                <p className="text-xs leading-relaxed text-[#6B5B52]">
                  放入內餡後點擊「全部翻面」，鐵板熟度達到 65%–92% 時呈現外酥內軟的金黃色，可獲得額外火候小費；超過 92% 會微焦喔！
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#EAE2D6]">
                <p className="font-bold text-[#2A201B] mb-1">4. 淋醬出餐與連擊獎金</p>
                <p className="text-xs leading-relaxed text-[#6B5B52]">
                  翻面後即可從右下角「淋醬與撒料吧台」淋上醬汁、撒上柴魚或海苔粉。完全符合訂單且未烤焦可累積「連擊倍率」，賺取金幣去商城解鎖更多高級食材！
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-5 py-2.5 rounded-full bg-[#9E3304] hover:bg-[#842A03] text-white text-xs font-bold cursor-pointer"
              >
                我知道了，準備開烤！
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
