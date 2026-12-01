import React from 'react';
import {
  Smartphone,
  CreditCard,
  Banknote,
  Receipt,
  Zap,
  ShieldCheck,
  Truck,
} from 'lucide-react';

const PAYMENT_CHANNELS = [
  {
    id: 'wallet',
    title: 'المحافظ الإلكترونية المصرية',
    subtitle: 'فودافون كاش · أورنج كاش · اتصالات كاش · WE Pay',
    detail: 'دفع فوري بالجنيه المصري برقم الموبايل وتأكيد لحظي للطلب.',
    icon: Smartphone,
  },
  {
    id: 'instapay',
    title: 'إنستاباي (InstaPay Egypt)',
    subtitle: 'تحويل لحظي مباشر عبر عنوان الدفع IPA',
    detail: 'استلام فوري بدون رسوم إضافية من كافة البنوك المصرية المشاركة.',
    icon: Zap,
  },
  {
    id: 'card',
    title: 'بطاقات ميزة وفيزا وماستركارد',
    subtitle: 'كروت البنوك المصرية المحلية والائتمانية',
    detail: 'تسوية مباشرة بالعملة المحلية (ج.م) دون رسوم تدبير عملة.',
    icon: CreditCard,
  },
  {
    id: 'fawry',
    title: 'خدمة فوري (Fawry Pay)',
    subtitle: 'كود دفع مرجعي صالح لمدة 48 ساعة',
    detail: 'ادفع نقداً في أقرب منفذ فوري أو سوبر ماركت في محافظتك.',
    icon: Receipt,
  },
  {
    id: 'cod',
    title: 'الدفع عند الاستلام',
    subtitle: 'معاينة الشحنة قبل السداد للمندوب',
    detail: 'متاح في القاهرة الكبرى والإسكندرية وكافة محافظات الجمهورية.',
    icon: Banknote,
  },
];

export const PaymentMethodsSection: React.FC = () => {
  return (
    <>
      {/* Local Egyptian Payment Methods Section */}
      <section
        id="payment-methods"
        className="py-20 px-5 sm:px-10 max-w-[1440px] mx-auto border-t border-[#fbeee3]/12"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="text-xs sm:text-sm text-[#f1b98a] mb-3">
              مرونة مالية كاملة داخل مصر
            </div>
            <h2 className="font-ruqaa text-3xl sm:text-5xl text-[#fbeee3] leading-snug">
              خيارات دفع محلية متنوعة تدعم الجنيه المصري بالكامل
            </h2>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#fbeee3]/70">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#f1b98a]" />
              <span>دفع بالعملة المحلية فقط (ج.م)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#f1b98a]" />
              <span>تغطية شحن لـ 27 محافظة</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {PAYMENT_CHANNELS.map((channel) => {
            const Icon = channel.icon;
            return (
              <div
                key={channel.id}
                className="rounded-2xl border border-[#fbeee3]/15 bg-[#190d07] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl border border-[#fbeee3]/15 bg-[#150a05] grid place-items-center mb-4">
                    <Icon className="w-5 h-5 text-[#f1b98a]" />
                  </div>
                  <h3 className="font-ruqaa text-xl text-[#fbeee3] leading-snug">
                    {channel.title}
                  </h3>
                  <div className="text-xs text-[#f1b98a]/90 mt-1.5 leading-relaxed">
                    {channel.subtitle}
                  </div>
                </div>
                <p className="text-xs text-[#fbeee3]/65 mt-4 leading-relaxed pt-3 border-t border-[#fbeee3]/10">
                  {channel.detail}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* About Solvane Section */}
      <section
        id="about-solvane"
        className="py-16 sm:py-20 px-5 sm:px-10 max-w-[1440px] mx-auto border-t border-[#fbeee3]/12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="text-xs text-[#f1b98a] mb-2">عن منصة سولفين</div>
            <h2 className="font-ruqaa text-3xl sm:text-4xl text-[#fbeee3] leading-snug">
              جسر عملي بين مناهج الأحياء النظرية والمختبر الحقيقي
            </h2>
            <p className="text-sm sm:text-base text-[#fbeee3]/75 mt-4 leading-relaxed max-w-2xl">
              انطلقت سولفين لتمكين طلاب الثانوية العامة، وكليات الطب والعلوم والصيدلة، والمدارس في مصر من اقتناء أدوات فحص وتشريح أصلية بأسعار عادلة بالجنيه المصري وتغليف آمن يضمن وصول الزجاجيات والعدسات بحالة مثالية.
            </p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#fbeee3]/15 bg-[#190d07] p-5">
              <div className="text-3xl font-light text-[#f1b98a] tabular-nums">
                +4,200
              </div>
              <div className="text-xs text-[#fbeee3]/70 mt-2">
                طالب ومعمل مدرسي تم تجهيزهم داخل مصر
              </div>
            </div>
            <div className="rounded-2xl border border-[#fbeee3]/15 bg-[#190d07] p-5">
              <div className="text-3xl font-light text-[#f1b98a] tabular-nums">
                48 ساعة
              </div>
              <div className="text-xs text-[#fbeee3]/70 mt-2">
                متوسط التوصيل للقاهرة والإسكندرية والدلتا
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
