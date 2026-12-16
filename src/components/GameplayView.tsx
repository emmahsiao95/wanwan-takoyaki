import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  CookingPot,
  Droplets,
  Flame,
  PackageCheck,
  PiggyBank,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  buildRoundSummary,
  evaluateServedOrder,
  generateCustomerOrder,
  getAllFillingsMap,
  getAllSaucesMap,
  getAvailableFillings,
  getAvailableSauces,
} from '../data/gameData';
import {
  CompletedOrderReview,
  CustomerOrder,
  FillingCategory,
  GameMode,
  RoundSummary,
  SavedFreeCreation,
} from '../types/game';
import { soundFx } from '../utils/soundFx';
import { CustomerAvatar } from './CustomerAvatar';
import { FillingIcon, SauceIcon } from './FoodIcons';

interface GameplayViewProps {
  mode: GameMode;
  roundNumber: number;
  activeShopIds: string[];
  savedCreations: SavedFreeCreation[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onChangeMode: (mode: GameMode) => void;
  onFinishRound: (summary: RoundSummary) => void;
  onSaveCreation: (creation: SavedFreeCreation) => void;
  onDeleteCreation: (id: string) => void;
  onGoHome: () => void;
}

const ROUND_DURATION_SEC = 90;

const FILLING_TABS: { id: FillingCategory; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'seafood', label: '海鮮肉類' },
  { id: 'veggie', label: '爽脆蔬菜' },
  { id: 'cheese', label: '起司麻糬' },
];

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function GameplayView({
  mode,
  roundNumber,
  activeShopIds,
  savedCreations,
  soundEnabled,
  onToggleSound,
  onChangeMode,
  onFinishRound,
  onSaveCreation,
  onDeleteCreation,
  onGoHome,
}: GameplayViewProps) {
  const availableFillings = useMemo(() => getAvailableFillings(activeShopIds), [activeShopIds]);
  const availableSauces = useMemo(() => getAvailableSauces(activeShopIds), [activeShopIds]);
  const fillingsMap = useMemo(() => getAllFillingsMap(), []);
  const saucesMap = useMemo(() => getAllSaucesMap(), []);
  const hasFastGrill = activeShopIds.includes('shop_fast_grill');

  // Round & order state
  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION_SEC);
  const [roundRevenue, setRoundRevenue] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [reviews, setReviews] = useState<CompletedOrderReview[]>([]);

  // Order queue (current + 2 queued)
  const [orderQueue, setOrderQueue] = useState<CustomerOrder[]>(() => [
    generateCustomerOrder(1, activeShopIds),
    generateCustomerOrder(2, activeShopIds),
    generateCustomerOrder(3, activeShopIds),
  ]);
  const nextOrderNumRef = useRef(4);

  // Grill state
  const [hasBatter, setHasBatter] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedFillings, setSelectedFillings] = useState<string[]>([]);
  const [selectedSauces, setSelectedSauces] = useState<string[]>([]);
  const [heat, setHeat] = useState(0);

  // UI filters & feedback
  const [fillingTab, setFillingTab] = useState<FillingCategory>('all');
  const [toast, setToast] = useState<{ text: string; tone: 'success' | 'warn' | 'info' } | null>(null);
  const [customName, setCustomName] = useState('');

  const roundFinishedRef = useRef(false);
  const reviewsRef = useRef(reviews);
  reviewsRef.current = reviews;
  const maxComboRef = useRef(maxCombo);
  maxComboRef.current = maxCombo;

  const showToast = useCallback((text: string, tone: 'success' | 'warn' | 'info' = 'info') => {
    setToast({ text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  // Reset grill when switching modes
  useEffect(() => {
    setHasBatter(false);
    setIsFlipped(false);
    setSelectedFillings([]);
    setSelectedSauces([]);
    setHeat(0);
  }, [mode]);

  // Countdown timer in challenge mode
  useEffect(() => {
    if (mode !== 'challenge') return;
    roundFinishedRef.current = false;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (!roundFinishedRef.current) {
            roundFinishedRef.current = true;
            soundFx.playRoundEnd();
            const summary = buildRoundSummary(roundNumber, reviewsRef.current, maxComboRef.current);
            onFinishRound(summary);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [mode, roundNumber, onFinishRound]);

  // Grill heat simulation loop
  useEffect(() => {
    if (!hasBatter) return;

    const speedMultiplier = hasFastGrill ? 1.3 : 1.0;
    const interval = setInterval(() => {
      setHeat((prev) => {
        if (prev >= 100) return 100;
        const step = isFlipped ? 1.45 * speedMultiplier : 0.75 * speedMultiplier;
        // Before flipping, cap heat gently at 60% so batter doesn't burn before player flips
        const cap = isFlipped ? 100 : 60;
        return Math.min(cap, Number((prev + step).toFixed(1)));
      });
    }, 120);

    return () => clearInterval(interval);
  }, [hasBatter, isFlipped, hasFastGrill]);

  const currentOrder = orderQueue[0];
  const queuedCustomers = orderQueue.slice(1, 3);

  // Determine active step (1..4)
  const activeStep = useMemo(() => {
    if (!hasBatter) return 1;
    if (!isFlipped && selectedFillings.length === 0) return 2;
    if (!isFlipped) return 3;
    return 4;
  }, [hasBatter, isFlipped, selectedFillings.length]);

  const resetGrill = useCallback(() => {
    setHasBatter(false);
    setIsFlipped(false);
    setSelectedFillings([]);
    setSelectedSauces([]);
    setHeat(0);
  }, []);

  const handlePourBatter = useCallback(() => {
    if (hasBatter) return;
    soundFx.playPour();
    setHasBatter(true);
    setHeat(12);
  }, [hasBatter]);

  const handleToggleFilling = useCallback(
    (id: string) => {
      if (!hasBatter) {
        showToast('請先點擊「倒滿麵糊」再放入內餡！', 'warn');
        return;
      }
      if (isFlipped) {
        showToast('章魚燒已翻面定型，不能再塞內餡囉！', 'warn');
        return;
      }
      soundFx.playPick();
      setSelectedFillings((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    },
    [hasBatter, isFlipped, showToast]
  );

  const handleFlipAll = useCallback(() => {
    if (!hasBatter) {
      showToast('請先倒滿麵糊！', 'warn');
      return;
    }
    if (isFlipped) return;
    if (selectedFillings.length === 0) {
      showToast('請先從右側冰櫃挑選至少 1 種內餡！', 'warn');
      return;
    }
    soundFx.playFlip();
    setIsFlipped(true);
    setHeat((prev) => Math.max(prev, 42));
  }, [hasBatter, isFlipped, selectedFillings.length, showToast]);

  const handleToggleSauce = useCallback(
    (id: string) => {
      if (!hasBatter || !isFlipped) {
        showToast('請先倒麵糊、放內餡並「全部翻面」後再淋醬！', 'warn');
        return;
      }
      soundFx.playSauce();
      setSelectedSauces((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    },
    [hasBatter, isFlipped, showToast]
  );

  const handleServeBox = useCallback(() => {
    if (!hasBatter || !isFlipped) {
      showToast('請先完成倒麵糊與翻面烘烤！', 'warn');
      return;
    }

    if (mode === 'challenge') {
      const { review, nextCombo } = evaluateServedOrder({
        order: currentOrder,
        fillingsUsed: selectedFillings,
        saucesUsed: selectedSauces,
        heat,
        currentCombo: combo,
        activeShopIds,
      });

      soundFx.playServe(nextCombo);
      setReviews((prev) => [...prev, review]);
      setRoundRevenue((prev) => prev + review.payout);
      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));

      const comboText = nextCombo >= 2 ? ` · ${nextCombo} 連擊！` : '';
      showToast(
        `${review.statusTag} +NT$ ${review.payout}${comboText}`,
        review.accuracy >= 85 ? 'success' : 'info'
      );

      // Advance order queue
      const nextNum = nextOrderNumRef.current++;
      setOrderQueue((prev) => [...prev.slice(1), generateCustomerOrder(nextNum, activeShopIds)]);
      resetGrill();
    } else {
      // Free creation mode: save recipe & celebrate
      soundFx.playServe(2);
      const fallbackTitle =
        selectedFillings.length > 0
          ? `特製${selectedFillings
              .slice(0, 2)
              .map((id) => fillingsMap[id]?.name.slice(0, 2) || '')
              .join('')}燒`
          : '經典原味章魚燒';

      const creation: SavedFreeCreation = {
        id: `creation_${Date.now()}`,
        title: customName.trim() || fallbackTitle,
        fillings: selectedFillings,
        sauces: selectedSauces,
        heat: Math.round(heat),
        createdAt: new Date().toLocaleTimeString('zh-TW', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      onSaveCreation(creation);
      setCustomName('');
      showToast(`「${creation.title}」已出餐並收藏至創意菜單！`, 'success');
      resetGrill();
    }
  }, [
    hasBatter,
    isFlipped,
    mode,
    currentOrder,
    selectedFillings,
    selectedSauces,
    heat,
    combo,
    activeShopIds,
    showToast,
    resetGrill,
    fillingsMap,
    customName,
    onSaveCreation,
  ]);

  const handleEndRoundEarly = () => {
    if (roundFinishedRef.current) return;
    roundFinishedRef.current = true;
    soundFx.playRoundEnd();
    const summary = buildRoundSummary(roundNumber, reviews, maxCombo);
    onFinishRound(summary);
  };

  // Keyboard shortcuts for snappy desktop play
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === '1') handlePourBatter();
      else if (e.key === '2') handleFlipAll();
      else if (e.key === '3') handleServeBox();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePourBatter, handleFlipAll, handleServeBox]);

  const filteredFillings =
    fillingTab === 'all'
      ? availableFillings
      : availableFillings.filter((f) => f.category === fillingTab);

  // Grill status badge
  const heatRounded = Math.round(heat);
  const grillStatus = !hasBatter
    ? '等待倒麵糊'
    : !isFlipped
    ? selectedFillings.length === 0
      ? '請從右側夾內餡'
      : '內餡就緒 · 可翻面'
    : heatRounded < 65
    ? '持續烘烤加熱中...'
    : heatRounded <= 92
    ? '火候剛好 · 可淋醬出餐'
    : '小心焦掉！快出餐';

  const grillStatusColor =
    heatRounded > 92
      ? 'bg-[#DC2626] text-white'
      : isFlipped && heatRounded >= 65
      ? 'bg-[#10B981] text-white'
      : 'bg-[#463F3A] text-[#F5EFE7]';

  const heatBarColor =
    heatRounded > 92
      ? 'bg-[#EF4444]'
      : heatRounded >= 65
      ? 'bg-[#10B981]'
      : 'bg-[#F59E0B]';

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2A201B] flex flex-col">
      {/* Top Bar */}
      <header className="bg-white/95 border-b border-[#EAE2D6] sticky top-0 z-20 backdrop-blur-sm">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onGoHome}
              aria-label="返回首頁"
              className="w-9 h-9 rounded-full bg-[#F5EFE7] hover:bg-[#EBE2D6] text-[#4C3C33] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="w-9 h-9 rounded-xl bg-[#9E3304] text-white flex items-center justify-center shrink-0">
              <CookingPot className="w-5 h-5" />
            </div>

            <span className="text-base sm:text-lg font-extrabold text-[#2A201B] whitespace-nowrap hidden sm:inline">
              丸丸大排檔
            </span>

            {/* Mode Segmented Toggle */}
            <div className="flex items-center p-1 rounded-full bg-[#F2ECE3] border border-[#E6DDD0] shrink-0">
              <button
                type="button"
                onClick={() => onChangeMode('challenge')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  mode === 'challenge'
                    ? 'bg-[#9E3304] text-white shadow-xs'
                    : 'text-[#6B5B52] hover:text-[#2A201B]'
                }`}
              >
                訂單挑戰
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('free')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  mode === 'free'
                    ? 'bg-[#00665E] text-white shadow-xs'
                    : 'text-[#6B5B52] hover:text-[#2A201B]'
                }`}
              >
                自由創作
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {mode === 'challenge' ? (
              <>
                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold font-mono-num whitespace-nowrap border ${
                    timeLeft <= 15
                      ? 'bg-[#FEE2E2] border-[#FCA5A5] text-[#B91C1C]'
                      : 'bg-[#F5EFE7] border-[#E4D9C9] text-[#4C3C33]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatTimer(timeLeft)}</span>
                </div>

                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FDF3D1] border border-[#F5E09C] text-[#7A4B08] text-xs font-extrabold font-mono-num whitespace-nowrap">
                  <PiggyBank className="w-3.5 h-3.5 text-[#9E620A]" />
                  <span>NT$ {roundRevenue.toLocaleString()}</span>
                </div>

                <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#D9F7F2] border border-[#A5ECE0] text-[#00665E] text-xs font-extrabold font-mono-num whitespace-nowrap">
                  <Flame className="w-3.5 h-3.5" />
                  <span>x{combo} 連擊</span>
                </div>

                <button
                  type="button"
                  onClick={handleEndRoundEarly}
                  className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-full bg-white hover:bg-[#F5EFE7] border border-[#E4D9C9] text-[#5E4D44] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  提早收攤
                </button>
              </>
            ) : (
              <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#D9F7F2] border border-[#A5ECE0] text-[#00665E] text-xs font-bold whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5" />
                <span>無限時間 · 療癒慢烤中</span>
              </div>
            )}

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? '關閉音效' : '開啟音效'}
              className="w-8 h-8 rounded-full bg-white hover:bg-[#F5EFE7] border border-[#E4D9C9] text-[#5E4D44] flex items-center justify-center transition-colors cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main 3-Column Workspace */}
      <main className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start flex-1">
        {/* LEFT COLUMN: Current Order + Queue (or Free Creation Menu) */}
        <div className="lg:col-span-3 space-y-5">
          {mode === 'challenge' ? (
            <>
              {/* Active Order Card */}
              <section className="bg-white rounded-2xl border border-[#EAE2D6] p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#9E3304] text-white text-xs font-extrabold font-mono-num">
                    訂單 #{String(currentOrder.orderNumber).padStart(2, '0')}
                  </span>
                  <span className="text-base font-black text-[#9E3304] font-mono-num">
                    NT$ {currentOrder.basePrice}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <CustomerAvatar
                    src={currentOrder.customer.avatar}
                    alt={currentOrder.customer.name}
                    sizeClass="w-12 h-12"
                  />
                  <div className="min-w-0">
                    <h2 className="text-sm font-extrabold text-[#2A201B] truncate">
                      {currentOrder.customer.name}
                    </h2>
                    <p className="text-xs text-[#6B5B52] mt-0.5 leading-snug">
                      {currentOrder.quote}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-[#FAF6F0] border border-[#EDE5D9] p-3.5 space-y-3">
                  <div>
                    <p className="text-[11px] font-bold text-[#7B6B61] mb-2">
                      指定內餡（從右側料盤夾取）
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {currentOrder.requiredFillings.map((fid) => {
                        const item = fillingsMap[fid];
                        const done = selectedFillings.includes(fid);
                        return (
                          <span
                            key={fid}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
                              done
                                ? 'bg-[#D9F7F2] border-[#6EE7D5] text-[#005B53]'
                                : 'bg-white border-[#E4D9C9] text-[#3A2E28]'
                            }`}
                          >
                            {done && <Check className="w-3 h-3 text-[#00665E]" />}
                            <span>{item?.name || fid}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold text-[#7B6B61] mb-2">指定醬料與撒料</p>
                    <div className="flex flex-wrap gap-1.5">
                      {currentOrder.requiredSauces.map((sid) => {
                        const item = saucesMap[sid];
                        const done = selectedSauces.includes(sid);
                        return (
                          <span
                            key={sid}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
                              done
                                ? 'bg-[#D9F7F2] border-[#6EE7D5] text-[#005B53]'
                                : 'bg-white border-[#E4D9C9] text-[#3A2E28]'
                            }`}
                          >
                            {done && <Check className="w-3 h-3 text-[#00665E]" />}
                            <span>{item?.name || sid}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>

              {/* Queued Customers Card */}
              <section className="bg-white rounded-2xl border border-[#EAE2D6] p-5 shadow-xs space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#2A201B]">排隊中的客人</h3>
                  <span className="text-xs font-semibold text-[#7B6B61]">
                    {queuedCustomers.length} 位等候
                  </span>
                </div>

                <div className="space-y-2.5">
                  {queuedCustomers.map((q) => (
                    <div
                      key={q.orderNumber}
                      className="rounded-xl border border-[#EDE5D9] bg-[#FCF9F4] p-3 flex items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CustomerAvatar
                          src={q.customer.avatar}
                          alt={q.customer.name}
                          sizeClass="w-9 h-9"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-[#2A201B] truncate">
                            {q.customer.name}
                          </p>
                          <p className="text-[11px] text-[#7B6B61]">
                            {q.requiredFillings.length} 種內餡 · {q.requiredSauces.length} 種醬料
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-[#9E3304] font-mono-num shrink-0">
                        NT$ {q.basePrice}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : (
            <>
              {/* Free Creation Naming & Saved Recipes */}
              <section className="bg-white rounded-2xl border border-[#EAE2D6] p-5 shadow-xs space-y-4">
                <div>
                  <span className="inline-flex px-3 py-1 rounded-full bg-[#00665E] text-white text-xs font-extrabold mb-2">
                    創意口味命名
                  </span>
                  <h2 className="text-base font-extrabold text-[#2A201B]">
                    打造你的專屬夜市神級章魚燒
                  </h2>
                  <p className="text-xs text-[#6B5B52] mt-1">
                    隨意混搭 9 大格冰鎮料盤與特調醬汁，出餐後會收錄進下方創意菜單。
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="custom-flavor-name"
                    className="block text-xs font-bold text-[#5E4D44] mb-1.5"
                  >
                    為這盒章魚燒命名（選填）
                  </label>
                  <input
                    id="custom-flavor-name"
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="例如：爆漿起司海味總匯"
                    maxLength={20}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E4D9C9] text-sm text-[#2A201B] placeholder:text-[#A39388] focus:outline-none focus:border-[#00665E]"
                  />
                </div>
              </section>

              <section className="bg-white rounded-2xl border border-[#EAE2D6] p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#2A201B]">我的創意菜單</h3>
                  <span className="text-xs font-semibold text-[#7B6B61]">
                    共 {savedCreations.length} 道
                  </span>
                </div>

                {savedCreations.length === 0 ? (
                  <p className="text-xs text-[#8D7C72] py-4 text-center bg-[#FAF6F0] rounded-xl border border-dashed border-[#E4D9C9]">
                    完成一盒「裝盒出餐」後，作品會收藏在這裡！
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                    {savedCreations.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl border border-[#EDE5D9] bg-[#FCF9F4] p-3 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-[#2A201B] truncate">{c.title}</p>
                          <p className="text-[11px] text-[#6B5B52] mt-0.5 line-clamp-2">
                            {c.fillings.map((id) => fillingsMap[id]?.name).join(' + ') || '原味'} ·{' '}
                            {c.sauces.map((id) => saucesMap[id]?.name).join('、') || '無醬'}
                          </p>
                          <p className="text-[10px] text-[#8D7C72] mt-1 font-mono-num">
                            熟度 {c.heat}% · {c.createdAt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteCreation(c.id)}
                          aria-label={`刪除 ${c.title}`}
                          className="text-[#9E8E84] hover:text-[#DC2626] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>

        {/* CENTER COLUMN: 4-Step Bar + 12-Hole Cast Iron Grill + Box Summary + Action Buttons */}
        <div className="lg:col-span-5 space-y-4">
          {/* 4-Step Progress Pills */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { step: 1, label: '1. 倒麵糊' },
              { step: 2, label: '2. 放內餡' },
              { step: 3, label: '3. 翻面烤' },
              { step: 4, label: '4. 淋醬出餐' },
            ].map((item) => {
              const isCurrent = activeStep === item.step;
              const isDone = activeStep > item.step;
              return (
                <div
                  key={item.step}
                  className={`py-2 px-2 rounded-full text-center text-xs font-extrabold transition-colors whitespace-nowrap truncate border ${
                    isCurrent
                      ? 'bg-[#9E3304] border-[#9E3304] text-white shadow-xs'
                      : isDone
                      ? 'bg-[#E3F7F4] border-[#99E6DA] text-[#00665E]'
                      : 'bg-white border-[#EAE2D6] text-[#7B6B61]'
                  }`}
                >
                  {item.label}
                </div>
              );
            })}
          </div>

          {/* Dark Cast Iron 12-Hole Grill */}
          <section className="relative bg-[#26211E] rounded-2xl p-5 shadow-md border border-[#3A322D]">
            {/* Floating feedback toast */}
            {toast && (
              <div
                className={`absolute top-3 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full text-xs font-extrabold shadow-lg whitespace-nowrap transition-opacity ${
                  toast.tone === 'success'
                    ? 'bg-[#10B981] text-white'
                    : toast.tone === 'warn'
                    ? 'bg-[#F59E0B] text-[#2A201B]'
                    : 'bg-white text-[#2A201B]'
                }`}
              >
                {toast.text}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2 text-white">
                <Flame className="w-4 h-4 text-[#F59E0B]" />
                <h2 className="text-sm font-extrabold tracking-wide">
                  {hasFastGrill ? '鑄鐵速熱 12 孔盤 (+30%)' : '鑄鐵 12 孔烤盤'}
                </h2>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${grillStatusColor}`}
              >
                {grillStatus}
              </span>
            </div>

            {/* 4x3 Takoyaki Molds */}
            <div className="grid grid-cols-4 gap-3 sm:gap-3.5 py-2">
              {Array.from({ length: 12 }).map((_, idx) => {
                // Determine ball browning color based on heat
                const crustGradient =
                  heatRounded > 92
                    ? 'radial-gradient(circle at 35% 30%, #9A4A1C 0%, #5C2409 65%, #3B1505 100%)'
                    : heatRounded >= 65
                    ? 'radial-gradient(circle at 35% 30%, #F5BA67 0%, #C86A22 65%, #8E3F0D 100%)'
                    : 'radial-gradient(circle at 35% 30%, #FCE09B 0%, #DF9441 70%, #B4631E 100%)';

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (!hasBatter) handlePourBatter();
                      else if (!isFlipped) handleFlipAll();
                    }}
                    aria-label={`第 ${idx + 1} 孔章魚燒烤盤`}
                    className="relative aspect-square rounded-full bg-[#463F3A] border-2 border-[#352F2B] shadow-inner flex items-center justify-center overflow-hidden transition-transform active:scale-95 cursor-pointer"
                  >
                    {hasBatter && !isFlipped && (
                      <div className="w-[86%] h-[86%] rounded-full bg-[#FCE6A6] shadow-inner relative flex items-center justify-center transition-all duration-200">
                        {/* Visible filling chunks nestled in the batter */}
                        <div className="flex flex-wrap items-center justify-center gap-1 px-1">
                          {selectedFillings.slice(0, 5).map((fid, fIdx) => {
                            const fill = fillingsMap[fid];
                            return (
                              <span
                                key={`${fid}-${fIdx}`}
                                className="w-2.5 h-2.5 rounded-full shadow-xs border border-black/15"
                                style={{ backgroundColor: fill?.dotColor || '#9E3304' }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {hasBatter && isFlipped && (
                      <div
                        className="w-[90%] h-[90%] rounded-full shadow-md relative flex items-center justify-center transition-transform duration-200"
                        style={{ background: crustGradient }}
                      >
                        {/* Glossy sauce layers */}
                        {selectedSauces.includes('soy_paste') && (
                          <div className="absolute inset-x-2 top-1.5 h-3.5 rounded-full bg-[#4A1C09]/85 blur-[0.4px]" />
                        )}
                        {selectedSauces.includes('thai_chili') && (
                          <div className="absolute inset-x-3 top-2.5 h-2.5 rounded-full bg-[#DC2626]/85" />
                        )}
                        {selectedSauces.includes('mala_oil') && (
                          <div className="absolute inset-2 rounded-full border-2 border-dashed border-[#B91C1C]/80" />
                        )}
                        {(selectedSauces.includes('japanese_mayo') ||
                          selectedSauces.includes('honey_mustard') ||
                          selectedSauces.includes('truffle_mayo')) && (
                          <svg
                            viewBox="0 0 40 40"
                            className="absolute inset-0 w-full h-full pointer-events-none"
                          >
                            <path
                              d="M8 15 Q14 11 20 15 T32 15 M9 22 Q15 18 21 22 T31 22"
                              fill="none"
                              stroke={
                                selectedSauces.includes('honey_mustard')
                                  ? '#FACC15'
                                  : selectedSauces.includes('truffle_mayo')
                                  ? '#EDE9DE'
                                  : '#FFFDF5'
                              }
                              strokeWidth="2.6"
                              strokeLinecap="round"
                            />
                          </svg>
                        )}
                        {/* Seaweed powder */}
                        {selectedSauces.includes('nori') && (
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] -translate-x-2 -translate-y-1" />
                            <span className="w-1 h-1 rounded-full bg-[#166534] translate-x-2 -translate-y-2" />
                            <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] translate-x-1 translate-y-1.5" />
                          </div>
                        )}
                        {/* Dancing bonito flakes */}
                        {selectedSauces.includes('bonito') && (
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-bonito">
                            <span className="w-3 h-1.5 rounded-xs bg-[#FDBA74]/90 rotate-12 -translate-y-1" />
                            <span className="w-2.5 h-1 rounded-xs bg-[#FDE68A]/90 -rotate-25 translate-x-1 translate-y-1" />
                          </div>
                        )}
                        {/* Subtle steam wisp when hot */}
                        {heatRounded >= 55 && idx % 3 === 0 && (
                          <span className="absolute -top-1 w-2 h-2 rounded-full bg-white/35 animate-steam pointer-events-none" />
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Heat Progress Bar */}
            <div className="mt-4 pt-3 border-t border-[#3A322D]">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="text-[#D6CCC4]">
                  鐵板熟度{' '}
                  <span className="text-[11px] font-medium text-[#A3968C]">
                    (最佳區間 65%–92%)
                  </span>
                </span>
                <span
                  className={`font-mono-num ${
                    heatRounded > 92
                      ? 'text-[#FCA5A5]'
                      : heatRounded >= 65
                      ? 'text-[#6EE7B7]'
                      : 'text-[#FDE68A]'
                  }`}
                >
                  {heatRounded}%
                </span>
              </div>
              <div className="relative h-2.5 rounded-full bg-[#463F3A] overflow-hidden">
                {/* Sweet spot subtle guide marker */}
                <div
                  className="absolute top-0 bottom-0 bg-white/15 border-x border-white/35 z-10 pointer-events-none"
                  style={{ left: '65%', width: '27%' }}
                />
                <div
                  className={`h-full rounded-full transition-all duration-150 ${heatBarColor}`}
                  style={{ width: `${heatRounded}%` }}
                />
              </div>
            </div>
          </section>

          {/* Current Box Ingredients Summary */}
          <section className="bg-white rounded-2xl border border-[#EAE2D6] p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h3 className="text-xs font-extrabold text-[#2A201B]">目前這盒章魚燒的配料</h3>
              <button
                type="button"
                onClick={() => {
                  resetGrill();
                  showToast('已清空烤盤重新開始', 'info');
                }}
                className="text-xs font-bold text-[#9E3304] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>清空重來</span>
              </button>
            </div>

            {selectedFillings.length === 0 && selectedSauces.length === 0 ? (
              <p className="text-xs text-[#8D7C72]">
                {hasBatter ? '麵糊已倒入，請從右側夾取內餡' : '尚未放入內餡或醬料'}
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {selectedFillings.map((fid) => {
                  const item = fillingsMap[fid];
                  return (
                    <button
                      key={fid}
                      type="button"
                      disabled={isFlipped}
                      onClick={() => handleToggleFilling(fid)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF0E8] border border-[#F2C9B6] text-[#9E3304] text-[11px] font-bold cursor-pointer disabled:cursor-default"
                    >
                      <span>{item?.name}</span>
                      {!isFlipped && <X className="w-3 h-3 opacity-70" />}
                    </button>
                  );
                })}
                {selectedSauces.map((sid) => {
                  const item = saucesMap[sid];
                  return (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => handleToggleSauce(sid)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E3F7F4] border border-[#A5ECE0] text-[#00665E] text-[11px] font-bold cursor-pointer"
                    >
                      <span>{item?.name}</span>
                      <X className="w-3 h-3 opacity-70" />
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 3 Primary Action Buttons */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={hasBatter}
              onClick={handlePourBatter}
              className={`py-3.5 px-3 rounded-full text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                !hasBatter
                  ? 'bg-[#9E3304] hover:bg-[#842A03] text-white shadow-xs cursor-pointer active:scale-[0.98]'
                  : 'bg-[#EDE6DC] text-[#9C8D82] cursor-not-allowed'
              }`}
            >
              <Droplets className="w-4 h-4" />
              <span>倒滿麵糊</span>
            </button>

            <button
              type="button"
              disabled={!hasBatter || isFlipped}
              onClick={handleFlipAll}
              className={`py-3.5 px-3 rounded-full text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                hasBatter && !isFlipped
                  ? 'bg-[#D97706] hover:bg-[#B45309] text-white shadow-xs cursor-pointer active:scale-[0.98]'
                  : 'bg-[#EDE6DC] text-[#9C8D82] cursor-not-allowed'
              }`}
            >
              <RefreshCw className="w-4 h-4" />
              <span>全部翻面</span>
            </button>

            <button
              type="button"
              disabled={!hasBatter || !isFlipped}
              onClick={handleServeBox}
              className={`py-3.5 px-3 rounded-full text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                hasBatter && isFlipped
                  ? 'bg-[#00665E] hover:bg-[#00524B] text-white shadow-xs cursor-pointer active:scale-[0.98]'
                  : 'bg-[#EDE6DC] text-[#9C8D82] cursor-not-allowed'
              }`}
            >
              <PackageCheck className="w-4 h-4" />
              <span>裝盒出餐</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Tabletop Filling Fridge + Sauces & Toppings Bar */}
        <div className="lg:col-span-4 space-y-5">
          {/* Filling Tray */}
          <section className="bg-white rounded-2xl border border-[#EAE2D6] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-5 rounded-full bg-[#9E3304]" />
                <h2 className="text-sm font-extrabold text-[#2A201B]">桌邊內餡冰櫃</h2>
              </div>
              <span className="text-[11px] font-semibold text-[#7B6B61] px-2.5 py-0.5 rounded-full bg-[#F6F1E9]">
                點擊料盤直接夾料
              </span>
            </div>

            {/* Category Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {FILLING_TABS.map((tab) => {
                const active = fillingTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFillingTab(tab.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#00665E] text-white'
                        : 'bg-[#F6F1E9] hover:bg-[#ECE4D8] text-[#5E4D44]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Filling Grid */}
            <div className="grid grid-cols-3 gap-2.5">
              {filteredFillings.map((item) => {
                const selected = selectedFillings.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleToggleFilling(item.id)}
                    className={`relative rounded-xl p-3 border text-center flex flex-col items-center gap-1.5 transition-all cursor-pointer active:scale-[0.97] ${
                      selected
                        ? 'bg-[#FFF5EF] border-[#9E3304] ring-1 ring-[#9E3304]'
                        : 'bg-[#FCF9F4] hover:bg-[#F5EFE6] border-[#EDE5D9]'
                    }`}
                  >
                    {selected && (
                      <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#9E3304] text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-xs"
                      style={{ backgroundColor: item.color }}
                    >
                      <FillingIcon iconKey={item.iconKey} className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-extrabold text-[#2A201B] leading-tight">
                      {item.name}
                    </span>
                    <span className="text-[11px] font-bold text-[#9E3304] font-mono-num">
                      +NT$ {item.price}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Sauces & Toppings Bar */}
          <section className="bg-white rounded-2xl border border-[#EAE2D6] p-5 shadow-xs space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-5 rounded-full bg-[#00665E]" />
                <h2 className="text-sm font-extrabold text-[#2A201B]">淋醬與撒料吧台</h2>
              </div>
              <span className="text-[11px] font-semibold text-[#7B6B61]">翻面後即可淋醬</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {availableSauces.map((sauce) => {
                const selected = selectedSauces.includes(sauce.id);
                return (
                  <button
                    key={sauce.id}
                    type="button"
                    onClick={() => handleToggleSauce(sauce.id)}
                    className={`rounded-xl px-3 py-2.5 border flex items-center justify-between gap-2 transition-all cursor-pointer active:scale-[0.98] ${
                      selected
                        ? 'bg-[#E3F7F4] border-[#00665E] ring-1 ring-[#00665E]'
                        : 'bg-[#FCF9F4] hover:bg-[#F5EFE6] border-[#EDE5D9]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <SauceIcon
                        iconKey={sauce.iconKey}
                        className={`w-4 h-4 shrink-0 ${
                          selected ? 'text-[#00665E]' : 'text-[#5E4D44]'
                        }`}
                      />
                      <span className="text-xs font-extrabold text-[#2A201B] truncate">
                        {sauce.name}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-[#7B6B61] shrink-0">
                      {sauce.kind}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
