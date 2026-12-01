import React, { useState } from 'react';
import { Dna, Microscope, HeartPulse, FlaskConical, ArrowLeft } from 'lucide-react';
import { STUDY_MODULES, StudyModule } from '../data/studyModules';

interface BiologyStudyHubProps {
  onExploreRelatedProduct: (familyId: string) => void;
}

const DNA_PAIRS = [
  { id: 1, left: 'A', leftAr: 'أدينين', right: 'T', rightAr: 'ثايمين', bonds: 2 },
  { id: 2, left: 'G', leftAr: 'جوانين', right: 'C', rightAr: 'سيتوزين', bonds: 3 },
  { id: 3, left: 'T', leftAr: 'ثايمين', right: 'A', rightAr: 'أدينين', bonds: 2 },
  { id: 4, left: 'C', leftAr: 'سيتوزين', right: 'G', rightAr: 'جوانين', bonds: 3 },
  { id: 5, left: 'A', leftAr: 'أدينين', right: 'T', rightAr: 'ثايمين', bonds: 2 },
];

const MITOSIS_PHASES = [
  {
    step: 1,
    name: 'الطور التمهيدي (Prophase)',
    summary: 'يتكثف الكروماتين إلى كروموسومات مرئية، ويبدأ الغلاف النووي في التحلل بينما تتجه السنتريولات إلى القطبين.',
    chromosomeState: 'مبعثرة ومتكثفة (2n)',
  },
  {
    step: 2,
    name: 'الطور الاستوائي (Metaphase)',
    summary: 'تصطف الكروموسومات في خط استواء الخلية وترتبط بخيوط المغزل عند السنترومير.',
    chromosomeState: 'مصطفة عند خط الاستواء',
  },
  {
    step: 3,
    name: 'الطور الانفصالي (Anaphase)',
    summary: 'ينقسم السنترومير وتنكمش خيوط المغزل لتسحب الكروماتيدات الشقيقة نحو القطبين المتقابلين.',
    chromosomeState: 'انفصال الكروماتيدات (2n لكل قطب)',
  },
  {
    step: 4,
    name: 'الطور النهائي (Telophase)',
    summary: 'يتكون غلافان نوويان جديدان حول كل مجموعة كروموسومية، ويلي ذلك انقسام السيتوبلازم.',
    chromosomeState: 'خليتان بنتان متطابقتان',
  },
];

const STAINING_STEPS = [
  {
    num: '01',
    title: 'تثبيت الشريحة والنسيج',
    detail: 'تُوضع شريحة رقيقة بسمك 4–6 ميكرومتر على شريحة زجاجية نظيفة وتُجفف برفق.',
  },
  {
    num: '02',
    title: 'الصبغ بالهيماتوكسيلين (Hematoxylin)',
    detail: 'صبغة قاعدية ترتبط بالأحماض النووية (DNA/RNA) فتُظهر النواة بلون أزرق بنفسجي واضح.',
  },
  {
    num: '03',
    title: 'الصبغ المضاد بالإيوسين (Eosin)',
    detail: 'صبغة حامضية تُلوّن السيتوبلازم والألياف البروتينية بدرجات الوردي المرجاني.',
  },
  {
    num: '04',
    title: 'التغطية والفحص عند 400x',
    detail: 'إضافة قطرة وسط تثبيت وغطاء زجاجي مائل لمنع الفقاعات ثم الفحص تحت العدسة الشيئية.',
  },
];

export const BiologyStudyHub: React.FC<BiologyStudyHubProps> = ({
  onExploreRelatedProduct,
}) => {
  const [activeModuleId, setActiveModuleId] = useState<StudyModule['id']>('dna');
  const [helicaseActive, setHelicaseActive] = useState(false);
  const [selectedBaseIdx, setSelectedBaseIdx] = useState(0);
  const [mitosisIdx, setMitosisIdx] = useState(1);
  const [heartFlow, setHeartFlow] = useState<'pulmonary' | 'systemic'>('systemic');
  const [stainStepIdx, setStainStepIdx] = useState(1);

  const activeModule =
    STUDY_MODULES.find((m) => m.id === activeModuleId) ?? STUDY_MODULES[0];

  const getModuleIcon = (id: StudyModule['id']) => {
    switch (id) {
      case 'dna':
        return <Dna className="w-4 h-4" />;
      case 'mitosis':
        return <Microscope className="w-4 h-4" />;
      case 'heart':
        return <HeartPulse className="w-4 h-4" />;
      case 'staining':
        return <FlaskConical className="w-4 h-4" />;
    }
  };

  const activeDnaPair = DNA_PAIRS[selectedBaseIdx];
  const activeMitosis = MITOSIS_PHASES[mitosisIdx];

  return (
    <section
      id="study-hub"
      className="py-20 sm:py-28 px-5 sm:px-10 max-w-[1440px] mx-auto border-t border-[#fbeee3]/12"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <div className="text-xs sm:text-sm text-[#f1b98a] mb-3">
            مختبر سولفين الدراسي · تطبيقات الأحياء والعلوم
          </div>
          <h2 className="font-ruqaa text-3xl sm:text-5xl text-[#fbeee3] leading-snug">
            تعلّم المفاهيم الحيوية تفاعلياً واربطها بالأداة العملية
          </h2>
          <p className="text-sm sm:text-base text-[#fbeee3]/75 mt-3 leading-relaxed">
            شروحات تفاعلية مبنية على مناهج الأحياء للثانوية العامة وكليات العلوم والطب، تساعدك على فهم التركيب قبل شراء الأداة الدراسية المناسبة.
          </p>
        </div>

        {/* Module Selector Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {STUDY_MODULES.map((mod) => {
            const active = mod.id === activeModuleId;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModuleId(mod.id)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#f6ece2] text-[#1d110a]'
                    : 'bg-[#190d07] text-[#fbeee3]/80 border border-[#fbeee3]/15 hover:border-[#fbeee3]/35'
                }`}
              >
                {getModuleIcon(mod.id)}
                <span>
                  {mod.id === 'dna' && 'الحمض النووي DNA'}
                  {mod.id === 'mitosis' && 'الانقسام الميتوزي'}
                  {mod.id === 'heart' && 'تشريح القلب'}
                  {mod.id === 'staining' && 'تحضير الشرائح'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Zone Educational Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Interactive Diagram Stage (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl border border-[#fbeee3]/15 bg-[#120804] p-6 sm:p-8 flex flex-col justify-between min-h-[390px]">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#fbeee3]/12">
            <span className="text-xs text-[#f1b98a]">
              {activeModule.curriculumTag}
            </span>
            <span className="text-xs text-[#fbeee3]/55 tabular-nums">
              نموذج محاكاة تعليمي
            </span>
          </div>

          {/* Interactive Stage Content by Module */}
          {activeModuleId === 'dna' && (
            <div className="my-6 flex-1 flex flex-col justify-center">
              <div className="flex items-center justify-between gap-3 mb-5">
                <span className="text-xs text-[#fbeee3]/75">
                  اضغط على أي زوج قواعد نيتروجينية لفحص روابطه الهيدروجينية:
                </span>
                <button
                  type="button"
                  onClick={() => setHelicaseActive((v) => !v)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
                    helicaseActive
                      ? 'bg-[#c14f09]/25 border-[#f1b98a] text-[#fbeee3]'
                      : 'bg-[#190d07] border-[#fbeee3]/20 text-[#fbeee3]/80 hover:border-[#fbeee3]/40'
                  }`}
                >
                  {helicaseActive
                    ? 'إيقاف إنزيم الهليكيز (إغلاق الشريط)'
                    : 'تفعيل إنزيم الهليكيز (فك اللولب)'}
                </button>
              </div>

              <div className="space-y-3 py-2">
                {DNA_PAIRS.map((pair, idx) => {
                  const isSelected = idx === selectedBaseIdx;
                  const gapOffset = helicaseActive ? (idx < 3 ? 'gap-14 sm:gap-24' : 'gap-6 sm:gap-10') : 'gap-3 sm:gap-5';
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      onClick={() => setSelectedBaseIdx(idx)}
                      className={`w-full flex items-center justify-center py-2.5 px-4 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#f1b98a]/65 bg-[#1e1008]'
                          : 'border-[#fbeee3]/10 bg-[#190d07]/60 hover:border-[#fbeee3]/25'
                      }`}
                    >
                      <div className={`flex items-center transition-all duration-500 ${gapOffset}`}>
                        <span className="w-11 h-9 rounded-lg bg-[#fbeee3] text-[#1d110a] font-bold text-sm grid place-items-center tabular-nums">
                          {pair.left}
                        </span>

                        <div className="flex flex-col items-center justify-center gap-1 min-w-[70px]">
                          <div className="flex items-center gap-1">
                            {Array.from({ length: pair.bonds }).map((_, b) => (
                              <span
                                key={b}
                                className={`h-0.5 w-4 rounded-full transition-opacity ${
                                  helicaseActive && idx < 3
                                    ? 'bg-[#c14f09]/35'
                                    : 'bg-[#f1b98a]'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[10px] text-[#fbeee3]/55">
                            {helicaseActive && idx < 3
                              ? 'روابط مفكوكة'
                              : `${pair.bonds} روابط H`}
                          </span>
                        </div>

                        <span className="w-11 h-9 rounded-lg bg-[#f1b98a] text-[#1d110a] font-bold text-sm grid place-items-center tabular-nums">
                          {pair.right}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 p-3.5 rounded-xl bg-[#190d07] border border-[#fbeee3]/12 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#fbeee3]/85">
                  الزوج المحدد: <strong className="text-[#f1b98a]">{activeDnaPair.leftAr} ({activeDnaPair.left})</strong> يرتبط بـ <strong className="text-[#f1b98a]">{activeDnaPair.rightAr} ({activeDnaPair.right})</strong>
                </span>
                <span className="text-[#fbeee3]/60 tabular-nums">
                  {activeDnaPair.bonds} روابط هيدروجينية
                </span>
              </div>
            </div>
          )}

          {activeModuleId === 'mitosis' && (
            <div className="my-6 flex-1 flex flex-col justify-center">
              {/* SVG Cell Diagram */}
              <div className="flex flex-col sm:flex-row items-center gap-6 justify-center py-4">
                <svg
                  viewBox="0 0 220 220"
                  className="w-48 h-48 shrink-0"
                  aria-label={activeMitosis.name}
                >
                  <circle
                    cx="110"
                    cy="110"
                    r="96"
                    fill="#190d07"
                    stroke="#fbeee3"
                    strokeOpacity="0.35"
                    strokeWidth="2"
                  />
                  {/* Spindle fibers */}
                  <line x1="26" y1="110" x2="194" y2="110" stroke="#f1b98a" strokeOpacity="0.18" strokeDasharray="4 4" />
                  <circle cx="26" cy="110" r="5" fill="#f1b98a" />
                  <circle cx="194" cy="110" r="5" fill="#f1b98a" />

                  {mitosisIdx === 0 && (
                    <>
                      <circle cx="110" cy="110" r="46" fill="none" stroke="#f1b98a" strokeDasharray="6 4" strokeWidth="1.5" />
                      <path d="M92 95 L108 112 M108 95 L92 112" stroke="#fbeee3" strokeWidth="3" strokeLinecap="round" />
                      <path d="M115 104 L131 121 M131 104 L115 121" stroke="#f1b98a" strokeWidth="3" strokeLinecap="round" />
                      <path d="M100 120 L114 134 M114 120 L100 134" stroke="#fbeee3" strokeWidth="3" strokeLinecap="round" />
                    </>
                  )}
                  {mitosisIdx === 1 && (
                    <>
                      <line x1="110" y1="30" x2="110" y2="190" stroke="#f1b98a" strokeOpacity="0.25" strokeWidth="1" />
                      <path d="M102 64 L118 80 M118 64 L102 80" stroke="#fbeee3" strokeWidth="3.2" strokeLinecap="round" />
                      <path d="M102 102 L118 118 M118 102 L102 118" stroke="#f1b98a" strokeWidth="3.2" strokeLinecap="round" />
                      <path d="M102 140 L118 156 M118 140 L102 156" stroke="#fbeee3" strokeWidth="3.2" strokeLinecap="round" />
                    </>
                  )}
                  {mitosisIdx === 2 && (
                    <>
                      <path d="M62 74 L74 86 M62 86 L74 74" stroke="#fbeee3" strokeWidth="3" strokeLinecap="round" />
                      <path d="M58 106 L70 118 M58 118 L70 106" stroke="#f1b98a" strokeWidth="3" strokeLinecap="round" />
                      <path d="M146 74 L158 86 M146 86 L158 74" stroke="#fbeee3" strokeWidth="3" strokeLinecap="round" />
                      <path d="M150 106 L162 118 M150 118 L162 106" stroke="#f1b98a" strokeWidth="3" strokeLinecap="round" />
                    </>
                  )}
                  {mitosisIdx === 3 && (
                    <>
                      <circle cx="68" cy="110" r="34" fill="none" stroke="#f1b98a" strokeWidth="1.8" />
                      <circle cx="152" cy="110" r="34" fill="none" stroke="#f1b98a" strokeWidth="1.8" />
                      <circle cx="68" cy="110" r="10" fill="#fbeee3" fillOpacity="0.8" />
                      <circle cx="152" cy="110" r="10" fill="#fbeee3" fillOpacity="0.8" />
                    </>
                  )}
                </svg>

                <div className="space-y-3 text-right max-w-sm">
                  <div className="text-xs text-[#f1b98a] tabular-nums">
                    المرحلة 0{activeMitosis.step} / 04 · {activeMitosis.chromosomeState}
                  </div>
                  <h4 className="font-ruqaa text-2xl text-[#fbeee3]">
                    {activeMitosis.name}
                  </h4>
                  <p className="text-sm text-[#fbeee3]/80 leading-relaxed">
                    {activeMitosis.summary}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
                {MITOSIS_PHASES.map((phase, idx) => (
                  <button
                    key={phase.step}
                    type="button"
                    onClick={() => setMitosisIdx(idx)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      idx === mitosisIdx
                        ? 'bg-[#f6ece2] text-[#1d110a] border-[#f6ece2]'
                        : 'bg-[#190d07] text-[#fbeee3]/75 border-[#fbeee3]/15 hover:border-[#fbeee3]/35'
                    }`}
                  >
                    {phase.step}. {phase.name.split(' ')[1]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeModuleId === 'heart' && (
            <div className="my-6 flex-1 flex flex-col justify-center space-y-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHeartFlow('systemic')}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                    heartFlow === 'systemic'
                      ? 'bg-[#f6ece2] text-[#1d110a] border-[#f6ece2]'
                      : 'bg-[#190d07] text-[#fbeee3]/80 border-[#fbeee3]/15'
                  }`}
                >
                  الدورة الدموية الكبرى (الجهازية)
                </button>
                <button
                  type="button"
                  onClick={() => setHeartFlow('pulmonary')}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                    heartFlow === 'pulmonary'
                      ? 'bg-[#f6ece2] text-[#1d110a] border-[#f6ece2]'
                      : 'bg-[#190d07] text-[#fbeee3]/80 border-[#fbeee3]/15'
                  }`}
                >
                  الدورة الدموية الصغرى (الرئوية)
                </button>
              </div>

              <div className="rounded-xl border border-[#fbeee3]/15 bg-[#190d07] p-5 space-y-4">
                {heartFlow === 'systemic' ? (
                  <>
                    <div className="text-xs text-[#f1b98a]">
                      دم مؤكسج (غني بالأكسجين O₂) · الجانب الأيسر للقلب
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-3 rounded-lg bg-[#150a05] border border-[#fbeee3]/10">
                        <div className="text-[#fbeee3]/50 mb-1">١. الانطلاق</div>
                        <div className="text-[#fbeee3] font-medium">البطين الأيسر عبر الصمام الأورطي</div>
                      </div>
                      <div className="p-3 rounded-lg bg-[#150a05] border border-[#fbeee3]/10">
                        <div className="text-[#fbeee3]/50 mb-1">٢. التوزيع</div>
                        <div className="text-[#fbeee3] font-medium">الشريان الأورطي إلى خلايا وأنسجة الجسم</div>
                      </div>
                      <div className="p-3 rounded-lg bg-[#150a05] border border-[#fbeee3]/10">
                        <div className="text-[#fbeee3]/50 mb-1">٣. العودة</div>
                        <div className="text-[#fbeee3] font-medium">الأوردة الجوفاء نحو الأذين الأيمن</div>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-xs text-[#f1b98a]">
                      دم غير مؤكسج (محمل بـ CO₂) ⟶ تبادل غازي في الرئتين
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-3 rounded-lg bg-[#150a05] border border-[#fbeee3]/10">
                        <div className="text-[#fbeee3]/50 mb-1">١. الانطلاق</div>
                        <div className="text-[#fbeee3] font-medium">البطين الأيمن عبر الصمام الرئوي</div>
                      </div>
                      <div className="p-3 rounded-lg bg-[#150a05] border border-[#fbeee3]/10">
                        <div className="text-[#fbeee3]/50 mb-1">٢. الأكسجة</div>
                        <div className="text-[#fbeee3] font-medium">الحويصلات الهوائية في الرئتين</div>
                      </div>
                      <div className="p-3 rounded-lg bg-[#150a05] border border-[#fbeee3]/10">
                        <div className="text-[#fbeee3]/50 mb-1">٣. العودة</div>
                        <div className="text-[#fbeee3] font-medium">الأوردة الرئوية الأربعة إلى الأذين الأيسر</div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {activeModuleId === 'staining' && (
            <div className="my-6 flex-1 flex flex-col justify-center space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {STAINING_STEPS.map((st, idx) => (
                  <button
                    key={st.num}
                    type="button"
                    onClick={() => setStainStepIdx(idx)}
                    className={`p-3 rounded-xl border text-right transition-colors cursor-pointer ${
                      idx === stainStepIdx
                        ? 'bg-[#27150b] border-[#f1b98a] text-[#fbeee3]'
                        : 'bg-[#190d07] border-[#fbeee3]/12 text-[#fbeee3]/70'
                    }`}
                  >
                    <div className="text-[11px] text-[#f1b98a] tabular-nums">
                      خطوة {st.num}
                    </div>
                    <div className="text-xs font-medium mt-1 truncate">
                      {st.title}
                    </div>
                  </button>
                ))}
              </div>
              <div className="rounded-xl border border-[#fbeee3]/15 bg-[#190d07] p-5">
                <div className="text-xs text-[#f1b98a] mb-1">
                  الخطوة {STAINING_STEPS[stainStepIdx].num}
                </div>
                <h4 className="font-ruqaa text-2xl text-[#fbeee3]">
                  {STAINING_STEPS[stainStepIdx].title}
                </h4>
                <p className="text-sm text-[#fbeee3]/80 mt-2 leading-relaxed">
                  {STAINING_STEPS[stainStepIdx].detail}
                </p>
              </div>
            </div>
          )}

          {/* Scientific Formula Footer */}
          <div className="pt-4 border-t border-[#fbeee3]/12 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#fbeee3]/55">القاعدة العلمية:</span>
            <span className="font-mono text-[#f1b98a] dir-ltr">
              {activeModule.keyEquation}
            </span>
          </div>
        </div>

        {/* Concept Summary & Linked Product Card (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-[#fbeee3]/15 bg-[#190d07] p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="text-xs text-[#f1b98a] mb-2">
              ملخص المنهج والمراجعة السريعة
            </div>
            <h3 className="font-ruqaa text-3xl text-[#fbeee3] leading-snug">
              {activeModule.title}
            </h3>
            <p className="text-sm text-[#fbeee3]/70 mt-2 leading-relaxed">
              {activeModule.subtitle}
            </p>

            <div className="my-6 h-px bg-[#fbeee3]/12" />

            <p className="text-sm sm:text-base text-[#fbeee3]/90 leading-loose">
              {activeModule.summary}
            </p>
          </div>

          <div className="mt-8 p-5 rounded-xl border border-[#fbeee3]/15 bg-[#150a05]">
            <div className="text-xs text-[#fbeee3]/55 mb-1">
              الأداة العملية المقترحة لهذا الدرس
            </div>
            <div className="font-ruqaa text-xl text-[#fbeee3]">
              {activeModule.relatedProductLabel}
            </div>
            <button
              type="button"
              onClick={() => onExploreRelatedProduct(activeModule.relatedFamilyId)}
              className="mt-4 w-full h-11 rounded-xl bg-[#f6ece2] hover:bg-white text-[#1d110a] font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>تصفح الإصدارات والأسعار بالجنيه المصري</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
