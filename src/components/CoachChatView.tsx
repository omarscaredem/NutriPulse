import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Dumbbell,
  Mic,
  MicOff,
  Plus,
  RotateCcw,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AppTab,
  CoachMessage,
  FoodItem,
  MealSlot,
  NutritionTargets,
  UserProfile,
} from '../types';
import { getGymMethodById } from '../data/gymMethods';
import { getFoodPhoto, getGymPhoto, STUDIO_3D_ASSETS } from '../data/media';
import { compressImageToDataUrl, getCurrentMealSlot } from '../utils/healthEngine';
import {
  isSpeechSynthesisSupported,
  isVoiceInputSupported,
  speakText,
  startVoiceInput,
  stopSpeaking,
} from '../utils/speech';

interface CoachChatViewProps {
  profile: UserProfile;
  targets: NutritionTargets;
  allFoods: FoodItem[];
  messages: CoachMessage[];
  autoNarrate: boolean;
  onToggleAutoNarrate: () => void;
  onSendMessage: (text: string, attachedImageUrl?: string) => void;
  onResetChat: () => void;
  onInspectFood: (food: FoodItem, autoSpeak: boolean) => void;
  onLogFood: (food: FoodItem, slot: MealSlot) => void;
  onNavigate: (tab: AppTab) => void;
}

const renderFormattedText = (text: string) => {
  return text.split('\n').map((line, lineIdx) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? 'mt-1.5' : ''}>
        {parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={idx} className="font-bold text-slate-950 dark:text-white">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
};

export const CoachChatView: React.FC<CoachChatViewProps> = ({
  profile,
  targets,
  allFoods,
  messages,
  autoNarrate,
  onToggleAutoNarrate,
  onSendMessage,
  onResetChat,
  onInspectFood,
  onLogFood,
  onNavigate,
}) => {
  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | undefined>(undefined);
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [loggedIds, setLoggedIds] = useState<Record<string, boolean>>({});
  const stopRecRef = useRef<(() => void) | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const prevMsgCountRef = useRef(messages.length);

  useEffect(() => {
    requestAnimationFrame(() => {
      if (feedRef.current) {
        feedRef.current.scrollTo({
          top: feedRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }
    });

    if (messages.length > prevMsgCountRef.current) {
      const latest = messages[messages.length - 1];
      if (latest?.role === 'coach' && autoNarrate && isSpeechSynthesisSupported()) {
        const plain = latest.text.replace(/\*\*/g, '');
        speakText(plain, {
          rate: 1.03,
          onStart: () => setSpeakingMsgId(latest.id),
          onEnd: () => setSpeakingMsgId(null),
          onError: () => setSpeakingMsgId(null),
        });
      }
    }
    prevMsgCountRef.current = messages.length;
  }, [messages, autoNarrate]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopRecRef.current?.();
    };
  }, []);

  const handleImagePick = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 560, 0.8);
      setAttachedImage(dataUrl);
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() && !attachedImage) return;
    onSendMessage(input.trim() || 'Analyze this meal photo for me', attachedImage);
    setInput('');
    setAttachedImage(undefined);
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      stopRecRef.current?.();
      setIsListening(false);
      return;
    }
    setIsListening(true);
    stopRecRef.current = startVoiceInput(
      (transcript) => {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      },
      () => setIsListening(false)
    );
  };

  const handleSpeakMessage = (msg: CoachMessage) => {
    if (speakingMsgId === msg.id) {
      stopSpeaking();
      setSpeakingMsgId(null);
      return;
    }
    const plain = msg.text.replace(/\*\*/g, '');
    speakText(plain, {
      rate: 1.02,
      onStart: () => setSpeakingMsgId(msg.id),
      onEnd: () => setSpeakingMsgId(null),
      onError: () => setSpeakingMsgId(null),
    });
  };

  const handleQuickLog = (food: FoodItem) => {
    onLogFood(food, getCurrentMealSlot());
    setLoggedIds((prev) => ({ ...prev, [food.id]: true }));
    setTimeout(() => {
      setLoggedIds((prev) => ({ ...prev, [food.id]: false }));
    }, 1800);
  };

  return (
    <div className="bento-glass flex h-[calc(100dvh-10.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-[460px] flex-col overflow-hidden lg:h-[calc(100dvh-6.2rem)] animate-fade-up">
      {/* Luxury 3D Coach Concierge Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-[#080D13] px-5 py-4 text-white dark:border-white/10">
        <div className="flex items-center gap-3.5">
          <div className="relative h-12 w-12 overflow-hidden rounded-full ring-2 ring-emerald-400/50 shadow-lg shadow-emerald-500/25">
            <img
              src={STUDIO_3D_ASSETS.coachOrb}
              alt="NutriPulse AI Coach 3D"
              className="h-full w-full object-cover scale-125"
            />
            <span className="absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#080D13]" />
          </div>
          <div>
            <h1 className="font-display text-lg font-extrabold leading-tight">
              NutriPulse AI Nutrition Concierge
            </h1>
            <p className="text-xs text-slate-300">
              Directs meals · Logs dishes & hydration · Analyzes food photos · {targets.dailyCalories} kcal/day
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (speakingMsgId) {
                stopSpeaking();
                setSpeakingMsgId(null);
              }
              onToggleAutoNarrate();
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              autoNarrate
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-white/10 text-white/85 hover:bg-white/20'
            }`}
          >
            {autoNarrate ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {autoNarrate ? 'Voice Replies ON' : 'Voice Replies OFF'}
          </button>
          <button
            type="button"
            onClick={onResetChat}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/85 transition hover:bg-white/20"
            title="Start fresh coaching thread"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div
        ref={feedRef}
        className="flex-1 space-y-4 overflow-y-auto bg-slate-50/70 p-4 sm:p-6 dark:bg-[#070B10]/70"
      >
        {messages.map((msg, index) => {
          const isCoach = msg.role === 'coach';
          const recFoods = (msg.recommendedFoodIds || [])
            .map((id) => allFoods.find((f) => f.id === id))
            .filter(Boolean) as FoodItem[];
          const recGym = msg.recommendedGymMethodId
            ? getGymMethodById(msg.recommendedGymMethodId)
            : undefined;
          const isLatest = index === messages.length - 1;

          return (
            <div key={msg.id} className={`flex flex-col ${isCoach ? 'items-start' : 'items-end'}`}>
              <div
                className={`max-w-[92%] rounded-3xl px-4 py-3.5 text-sm leading-relaxed shadow-sm sm:max-w-[78%] ${
                  isCoach
                    ? 'rounded-tl-lg border border-slate-200/80 bg-white text-slate-700 dark:border-white/10 dark:bg-[#101720] dark:text-slate-200'
                    : 'rounded-tr-lg bg-gradient-to-r from-emerald-500 to-teal-500 font-medium text-slate-950'
                }`}
              >
                {msg.imageUrl && (
                  <img
                    src={msg.imageUrl}
                    alt="Uploaded meal in chat"
                    className="mb-2.5 max-h-56 w-full rounded-2xl object-cover"
                  />
                )}

                {msg.loggedFoodName && (
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    <Check className="h-3.5 w-3.5" /> Auto-logged to Today’s Diary
                  </div>
                )}

                <div className="text-[13.5px] leading-relaxed">
                  {isCoach ? renderFormattedText(msg.text) : <p>{msg.text}</p>}
                </div>

                {/* Inline Real-Photo Food Action Cards */}
                {isCoach && recFoods.length > 0 && (
                  <div className="mt-3.5 space-y-2 border-t border-slate-200/70 pt-3 dark:border-white/10">
                    {recFoods.map((food) => (
                      <div
                        key={food.id}
                        className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-2.5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-white/[0.04]"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <img
                            src={getFoodPhoto(food)}
                            alt={food.name}
                            className="h-12 w-14 shrink-0 rounded-xl object-cover ring-1 ring-black/10 dark:ring-white/15"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                              {food.name}
                            </p>
                            <p className="truncate text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                              {food.calories} kcal · {food.protein}g protein · {food.fiber}g fiber
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onInspectFood(food, true)}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-500/15 px-3 py-2 text-[11px] font-bold text-emerald-700 hover:bg-emerald-500/25 sm:flex-initial sm:py-1.5 dark:text-emerald-300"
                          >
                            <Volume2 className="h-3.5 w-3.5" /> Narrate
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickLog(food)}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-[11px] font-bold text-white hover:bg-slate-800 sm:flex-initial sm:py-1.5 dark:bg-white dark:text-slate-950"
                          >
                            {loggedIds[food.id] ? (
                              <>
                                <Check className="h-3 w-3" /> Logged
                              </>
                            ) : (
                              <>
                                <Plus className="h-3 w-3" /> Log
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inline Real-Photo Gym Method Card */}
                {isCoach && recGym && (
                  <button
                    type="button"
                    onClick={() => onNavigate('gym')}
                    className="group relative mt-3 flex w-full items-center justify-between overflow-hidden rounded-2xl border border-white/15 p-3.5 text-left text-white"
                  >
                    <img
                      src={getGymPhoto(recGym)}
                      alt={recGym.name}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#060A0F]/92 via-[#060A0F]/80 to-[#060A0F]/40" />
                    <div className="relative flex items-center gap-2.5">
                      <Dumbbell className="h-4 w-4 text-amber-400" />
                      <div>
                        <p className="text-xs font-extrabold">{recGym.name}</p>
                        <p className="text-[10px] text-slate-300">
                          {recGym.weeklySchedule} · Open Guided Rest Timer
                        </p>
                      </div>
                    </div>
                    <span className="relative rounded-full bg-amber-400 px-3 py-1 text-[10px] font-extrabold text-slate-950">
                      Open →
                    </span>
                  </button>
                )}

                {/* Timestamp & Listen */}
                <div
                  className={`mt-2 flex items-center justify-between gap-3 text-[10px] ${
                    isCoach ? 'text-slate-400' : 'text-slate-950/70'
                  }`}
                >
                  <span>{msg.timestamp}</span>
                  {isCoach && isSpeechSynthesisSupported() && (
                    <button
                      type="button"
                      onClick={() => handleSpeakMessage(msg)}
                      className="inline-flex items-center gap-1 font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      {speakingMsgId === msg.id ? (
                        <>
                          <Square className="h-2.5 w-2.5 fill-current" /> Stop Audio
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3 w-3" /> Listen
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {isCoach && isLatest && msg.quickReplies && msg.quickReplies.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {msg.quickReplies.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => onSendMessage(qr)}
                      className="rounded-full border border-emerald-500/30 bg-white px-3.5 py-1.5 text-xs font-bold text-emerald-700 shadow-sm transition hover:border-emerald-500 hover:bg-emerald-50 dark:bg-[#101720] dark:text-emerald-300 dark:hover:bg-emerald-500/15"
                    >
                      {qr}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Composer Footer */}
      <div className="border-t border-slate-200/80 bg-white p-3.5 sm:p-4 dark:border-white/10 dark:bg-[#0B1016]">
        {attachedImage && (
          <div className="mb-2.5 inline-flex items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-2 pr-3">
            <img src={attachedImage} alt="Attached food" className="h-12 w-12 rounded-xl object-cover" />
            <div className="text-xs">
              <p className="font-bold text-emerald-700 dark:text-emerald-300">Food photo attached</p>
              <p className="text-[11px] text-slate-500">Type dish name or hit Send for instant narration</p>
            </div>
            <button
              type="button"
              onClick={() => setAttachedImage(undefined)}
              className="rounded-full p-1 text-slate-500 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-1.5 sm:gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleImagePick(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-emerald-500/20 hover:text-emerald-600 sm:h-11 sm:w-11 dark:bg-white/[0.07] dark:text-slate-300 dark:hover:text-emerald-300"
            title="Insert food picture for instant analysis"
          >
            <Camera className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>

          {isVoiceInputSupported() && (
            <button
              type="button"
              onClick={handleVoiceToggle}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition sm:h-11 sm:w-11 ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'bg-slate-100 text-slate-600 hover:bg-emerald-500/20 hover:text-emerald-600 dark:bg-white/[0.07] dark:text-slate-300'
              }`}
              title={isListening ? 'Listening... tap to stop' : 'Speak to Coach'}
            >
              {isListening ? <MicOff className="h-4 w-4 sm:h-5 sm:w-5" /> : <Mic className="h-4 w-4 sm:h-5 sm:w-5" />}
            </button>
          )}

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask ${profile.name ? 'NutriPulse' : 'coach'}: "What to eat now?"`}
            className="min-w-0 flex-1 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 sm:px-5 sm:py-3 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
          />

          <button
            type="submit"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110 sm:h-11 sm:w-11"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
