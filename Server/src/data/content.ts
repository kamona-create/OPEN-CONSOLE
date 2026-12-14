import type { Lang } from '../../../shared/types.ts'

export type Bilingual = { en: string; ar: string }

export type ImposterWord = {
  word: Bilingual
  category: Bilingual
}

export type Question = {
  q: Bilingual
  options: Bilingual[]
  correct: number
}

export function tr(value: Bilingual, lang: Lang): string {
  return lang === 'ar' ? value.ar : value.en
}

const FOOD: Bilingual = { en: 'Food & drink', ar: 'أكل وشرب' }
const ANIMAL: Bilingual = { en: 'Animals', ar: 'حيوانات' }
const PLACE: Bilingual = { en: 'Places', ar: 'أماكن' }
const OBJECT: Bilingual = { en: 'Objects', ar: 'أشياء' }
const SPORT: Bilingual = { en: 'Sports', ar: 'رياضة' }
const JOB: Bilingual = { en: 'Jobs', ar: 'مهن' }
const TECH: Bilingual = { en: 'Screens & tech', ar: 'شاشات وتقنية' }

export const IMPOSTER_WORDS: ImposterWord[] = [
  { word: { en: 'Pizza', ar: 'بيتزا' }, category: FOOD },
  { word: { en: 'Sushi', ar: 'سوشي' }, category: FOOD },
  { word: { en: 'Burger', ar: 'برجر' }, category: FOOD },
  { word: { en: 'Kabsa', ar: 'كبسة' }, category: FOOD },
  { word: { en: 'Falafel', ar: 'فلافل' }, category: FOOD },
  { word: { en: 'Chocolate', ar: 'شوكولاتة' }, category: FOOD },
  { word: { en: 'Coffee', ar: 'قهوة' }, category: FOOD },
  { word: { en: 'Watermelon', ar: 'بطيخ' }, category: FOOD },
  { word: { en: 'Mint tea', ar: 'شاي بالنعناع' }, category: FOOD },
  { word: { en: 'Pancakes', ar: 'بان كيك' }, category: FOOD },
  { word: { en: 'Cat', ar: 'قطة' }, category: ANIMAL },
  { word: { en: 'Elephant', ar: 'فيل' }, category: ANIMAL },
  { word: { en: 'Penguin', ar: 'بطريق' }, category: ANIMAL },
  { word: { en: 'Shark', ar: 'قرش' }, category: ANIMAL },
  { word: { en: 'Camel', ar: 'جمل' }, category: ANIMAL },
  { word: { en: 'Eagle', ar: 'نسر' }, category: ANIMAL },
  { word: { en: 'Octopus', ar: 'أخطبوط' }, category: ANIMAL },
  { word: { en: 'Hedgehog', ar: 'قنفذ' }, category: ANIMAL },
  { word: { en: 'Beach', ar: 'شاطئ' }, category: PLACE },
  { word: { en: 'Airport', ar: 'مطار' }, category: PLACE },
  { word: { en: 'Hospital', ar: 'مستشفى' }, category: PLACE },
  { word: { en: 'School', ar: 'مدرسة' }, category: PLACE },
  { word: { en: 'Mosque', ar: 'مسجد' }, category: PLACE },
  { word: { en: 'Supermarket', ar: 'سوبرماركت' }, category: PLACE },
  { word: { en: 'Cinema', ar: 'سينما' }, category: PLACE },
  { word: { en: 'Desert', ar: 'صحراء' }, category: PLACE },
  { word: { en: 'Umbrella', ar: 'مظلة' }, category: OBJECT },
  { word: { en: 'Toothbrush', ar: 'فرشاة أسنان' }, category: OBJECT },
  { word: { en: 'Fridge', ar: 'ثلاجة' }, category: OBJECT },
  { word: { en: 'Smartphone', ar: 'موبايل' }, category: OBJECT },
  { word: { en: 'Pillow', ar: 'مخدة' }, category: OBJECT },
  { word: { en: 'Mirror', ar: 'مرآة' }, category: OBJECT },
  { word: { en: 'Scissors', ar: 'مقص' }, category: OBJECT },
  { word: { en: 'Headphones', ar: 'سماعات' }, category: OBJECT },
  { word: { en: 'Football', ar: 'كرة قدم' }, category: SPORT },
  { word: { en: 'Swimming', ar: 'سباحة' }, category: SPORT },
  { word: { en: 'Boxing', ar: 'ملاكمة' }, category: SPORT },
  { word: { en: 'Cycling', ar: 'عجلة' }, category: SPORT },
  { word: { en: 'Basketball', ar: 'كرة سلة' }, category: SPORT },
  { word: { en: 'Doctor', ar: 'دكتور' }, category: JOB },
  { word: { en: 'Pilot', ar: 'طيار' }, category: JOB },
  { word: { en: 'Chef', ar: 'شيف' }, category: JOB },
  { word: { en: 'Teacher', ar: 'مدرس' }, category: JOB },
  { word: { en: 'Dentist', ar: 'دكتور أسنان' }, category: JOB },
  { word: { en: 'Netflix', ar: 'نتفليكس' }, category: TECH },
  { word: { en: 'YouTube', ar: 'يوتيوب' }, category: TECH },
  { word: { en: 'PlayStation', ar: 'بلايستيشن' }, category: TECH },
  { word: { en: 'TikTok', ar: 'تيك توك' }, category: TECH },
  { word: { en: 'Wi-Fi', ar: 'واي فاي' }, category: TECH },
  { word: { en: 'Charging cable', ar: 'سلك شاحن' }, category: TECH },
]

export const DRAW_WORDS: Bilingual[] = [
  { en: 'Sun', ar: 'شمس' },
  { en: 'Moon', ar: 'قمر' },
  { en: 'House', ar: 'بيت' },
  { en: 'Car', ar: 'عربية' },
  { en: 'Bicycle', ar: 'عجلة' },
  { en: 'Airplane', ar: 'طيارة' },
  { en: 'Boat', ar: 'مركب' },
  { en: 'Tree', ar: 'شجرة' },
  { en: 'Flower', ar: 'وردة' },
  { en: 'Mountain', ar: 'جبل' },
  { en: 'Cloud', ar: 'سحابة' },
  { en: 'Rainbow', ar: 'قوس قزح' },
  { en: 'Star', ar: 'نجمة' },
  { en: 'Heart', ar: 'قلب' },
  { en: 'Smiley face', ar: 'وش مبتسم' },
  { en: 'Cat', ar: 'قطة' },
  { en: 'Dog', ar: 'كلب' },
  { en: 'Fish', ar: 'سمكة' },
  { en: 'Bird', ar: 'عصفور' },
  { en: 'Elephant', ar: 'فيل' },
  { en: 'Snake', ar: 'ثعبان' },
  { en: 'Spider', ar: 'عنكبوت' },
  { en: 'Butterfly', ar: 'فراشة' },
  { en: 'Pizza', ar: 'بيتزا' },
  { en: 'Ice cream', ar: 'آيس كريم' },
  { en: 'Coffee cup', ar: 'كوباية قهوة' },
  { en: 'Banana', ar: 'موزة' },
  { en: 'Watermelon', ar: 'بطيخ' },
  { en: 'Birthday cake', ar: 'تورتة عيد ميلاد' },
  { en: 'Book', ar: 'كتاب' },
  { en: 'Umbrella', ar: 'مظلة' },
  { en: 'Clock', ar: 'ساعة' },
  { en: 'Phone', ar: 'موبايل' },
  { en: 'Laptop', ar: 'لابتوب' },
  { en: 'Camera', ar: 'كاميرا' },
  { en: 'Headphones', ar: 'سماعات' },
  { en: 'Key', ar: 'مفتاح' },
  { en: 'Scissors', ar: 'مقص' },
  { en: 'Glasses', ar: 'نظارة' },
  { en: 'Shoes', ar: 'جزمة' },
  { en: 'Hat', ar: 'قبعة' },
  { en: 'Chair', ar: 'كرسي' },
  { en: 'Ladder', ar: 'سلم' },
  { en: 'Cactus', ar: 'صبّار' },
  { en: 'Rocket', ar: 'صاروخ' },
  { en: 'Robot', ar: 'روبوت' },
  { en: 'Dinosaur', ar: 'ديناصور' },
  { en: 'Ghost', ar: 'شبح' },
  { en: 'Castle', ar: 'قلعة' },
  { en: 'Pyramid', ar: 'هرم' },
  { en: 'Football', ar: 'كورة' },
  { en: 'Guitar', ar: 'جيتار' },
  { en: 'Pencil', ar: 'قلم رصاص' },
  { en: 'Toothbrush', ar: 'فرشاة أسنان' },
  { en: 'Mirror', ar: 'مرآة' },
  { en: 'Rain', ar: 'مطر' },
  { en: 'Lightning', ar: 'برق' },
  { en: 'Crown', ar: 'تاج' },
  { en: 'Turtle', ar: 'سلحفاة' },
]

export const QUESTIONS: Question[] = [
  {
    q: { en: 'What is the capital of France?', ar: 'إيه عاصمة فرنسا؟' },
    options: [
      { en: 'Paris', ar: 'باريس' },
      { en: 'Rome', ar: 'روما' },
      { en: 'Cairo', ar: 'القاهرة' },
      { en: 'Madrid', ar: 'مدريد' },
    ],
    correct: 0,
  },
  {
    q: { en: 'Which is the largest planet?', ar: 'إيه أكبر كوكب؟' },
    options: [
      { en: 'Jupiter', ar: 'المشتري' },
      { en: 'Mars', ar: 'المريخ' },
      { en: 'Earth', ar: 'الأرض' },
      { en: 'Venus', ar: 'الزهرة' },
    ],
    correct: 0,
  },
  {
    q: { en: 'How many sides does a triangle have?', ar: 'المثلث له كام ضلع؟' },
    options: [
      { en: '3', ar: '٣' },
      { en: '4', ar: '٤' },
      { en: '5', ar: '٥' },
      { en: '6', ar: '٦' },
    ],
    correct: 0,
  },
  {
    q: { en: 'Which animal runs fastest on land?', ar: 'أنهي حيوان أسرع على الأرض؟' },
    options: [
      { en: 'Cheetah', ar: 'الفهد' },
      { en: 'Horse', ar: 'الحصان' },
      { en: 'Lion', ar: 'الأسد' },
      { en: 'Camel', ar: 'الجمل' },
    ],
    correct: 0,
  },
  {
    q: { en: 'How many days are in a leap year?', ar: 'السنة الكبيسة فيها كام يوم؟' },
    options: [
      { en: '366', ar: '٣٦٦' },
      { en: '365', ar: '٣٦٥' },
      { en: '364', ar: '٣٦٤' },
      { en: '360', ar: '٣٦٠' },
    ],
    correct: 0,
  },
  {
    q: { en: 'Blue mixed with yellow makes...', ar: 'الأزرق مع الأصفر يطلع...' },
    options: [
      { en: 'Green', ar: 'أخضر' },
      { en: 'Purple', ar: 'بنفسجي' },
      { en: 'Orange', ar: 'برتقالي' },
      { en: 'Brown', ar: 'بني' },
    ],
    correct: 0,
  },
  {
    q: { en: 'Which is the largest ocean?', ar: 'إيه أكبر محيط؟' },
    options: [
      { en: 'Pacific', ar: 'الهادي' },
      { en: 'Atlantic', ar: 'الأطلسي' },
      { en: 'Indian', ar: 'الهندي' },
      { en: 'Arctic', ar: 'المتجمد الشمالي' },
    ],
    correct: 0,
  },
  {
    q: { en: 'Which planet is called the Red Planet?', ar: 'أنهي كوكب اسمه الكوكب الأحمر؟' },
    options: [
      { en: 'Mars', ar: 'المريخ' },
      { en: 'Venus', ar: 'الزهرة' },
      { en: 'Mercury', ar: 'عطارد' },
      { en: 'Saturn', ar: 'زُحل' },
    ],
    correct: 0,
  },
  {
    q: { en: 'How many football players are on the field per team?', ar: 'كام لاعب في فريق كرة القدم على الملعب؟' },
    options: [
      { en: '11', ar: '١١' },
      { en: '10', ar: '١٠' },
      { en: '12', ar: '١٢' },
      { en: '9', ar: '٩' },
    ],
    correct: 0,
  },
  {
    q: { en: 'What is the capital of Japan?', ar: 'إيه عاصمة اليابان؟' },
    options: [
      { en: 'Tokyo', ar: 'طوكيو' },
      { en: 'Kyoto', ar: 'كيوتو' },
      { en: 'Osaka', ar: 'أوساكا' },
      { en: 'Seoul', ar: 'سيول' },
    ],
    correct: 0,
  },
  {
    q: { en: 'Which of these is a mammal?', ar: 'أنهي واحد في دول من الثدييات؟' },
    options: [
      { en: 'Dolphin', ar: 'الدولفين' },
      { en: 'Shark', ar: 'القرش' },
      { en: 'Octopus', ar: 'الأخطبوط' },
      { en: 'Tuna', ar: 'التونة' },
    ],
    correct: 0,
  },
  {
    q: { en: 'How many continents are there?', ar: 'كام قارة في العالم؟' },
    options: [
      { en: '7', ar: '٧' },
      { en: '6', ar: '٦' },
      { en: '5', ar: '٥' },
      { en: '8', ar: '٨' },
    ],
    correct: 0,
  },
  {
    q: { en: 'What do bees make?', ar: 'النحل بيعمل إيه؟' },
    options: [
      { en: 'Honey', ar: 'عسل' },
      { en: 'Milk', ar: 'لبن' },
      { en: 'Butter', ar: 'زبدة' },
      { en: 'Bread', ar: 'عيش' },
    ],
    correct: 0,
  },
  {
    q: { en: 'H2O is the formula for...', ar: 'H2O هو رمز إيه؟' },
    options: [
      { en: 'Water', ar: 'الماء' },
      { en: 'Salt', ar: 'الملح' },
      { en: 'Sugar', ar: 'السكر' },
      { en: 'Oxygen', ar: 'الأكسجين' },
    ],
    correct: 0,
  },
  {
    q: { en: 'Which month is the shortest?', ar: 'أنهي شهر أقصر؟' },
    options: [
      { en: 'February', ar: 'فبراير' },
      { en: 'January', ar: 'يناير' },
      { en: 'March', ar: 'مارس' },
      { en: 'April', ar: 'أبريل' },
    ],
    correct: 0,
  },
  {
    q: { en: 'Which is the largest country by area?', ar: 'إيه أكبر دولة في المساحة؟' },
    options: [
      { en: 'Russia', ar: 'روسيا' },
      { en: 'Canada', ar: 'كندا' },
      { en: 'China', ar: 'الصين' },
      { en: 'USA', ar: 'أمريكا' },
    ],
    correct: 0,
  },
  {
    q: { en: 'Which sea animal has eight arms?', ar: 'أنهي كائن بحري عنده ٨ أذرع؟' },
    options: [
      { en: 'Octopus', ar: 'الأخطبوط' },
      { en: 'Starfish', ar: 'نجم البحر' },
      { en: 'Crab', ar: 'الكابوريا' },
      { en: 'Jellyfish', ar: 'قنديل البحر' },
    ],
    correct: 0,
  },
  {
    q: { en: 'What is the currency of Japan?', ar: 'إيه عملة اليابان؟' },
    options: [
      { en: 'Yen', ar: 'الين' },
      { en: 'Won', ar: 'الوون' },
      { en: 'Yuan', ar: 'اليوان' },
      { en: 'Dollar', ar: 'الدولار' },
    ],
    correct: 0,
  },
  {
    q: { en: 'How many colours are in a rainbow?', ar: 'كام لون في قوس قزح؟' },
    options: [
      { en: '7', ar: '٧' },
      { en: '5', ar: '٥' },
      { en: '6', ar: '٦' },
      { en: '8', ar: '٨' },
    ],
    correct: 0,
  },
  {
    q: { en: 'What device measures temperature?', ar: 'إيه الجهاز اللي بيقيس الحرارة؟' },
    options: [
      { en: 'Thermometer', ar: 'الترمومتر' },
      { en: 'Barometer', ar: 'البارومتر' },
      { en: 'Ruler', ar: 'المسطرة' },
      { en: 'Scale', ar: 'الميزان' },
    ],
    correct: 0,
  },
]
