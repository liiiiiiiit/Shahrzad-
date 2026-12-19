export const locales = ['fa', 'hy', 'ru', 'en'] as const
export type Locale = typeof locales[number]
export type Localized = readonly [fa: string, hy: string, ru: string, en: string]
export const languageNames: Localized = ['فارسی', 'Հայերեն', 'Русский', 'English']

export const categories = {
  rice: ['پلو و خورش', 'Փլավ և խաշու', 'Плов и рагу', 'Rice & stews'],
  grill: ['کباب و غذای اصلی', 'Քաբաբ և հիմնական ուտեստներ', 'Кебабы и горячее', 'Grill & mains'],
  casual: ['خوراک و ساندویچ', 'Ուտեստներ և սենդվիչներ', 'Закуски и сэндвичи', 'Sandwiches & plates'],
  starters: ['سوپ و پیش‌غذا', 'Ապուրներ և նախուտեստներ', 'Супы и закуски', 'Soups & starters'],
  sides: ['سالاد و ماست', 'Աղցաններ և մածուն', 'Салаты и йогурты', 'Salads & yogurt'],
  drinks: ['نوشیدنی و دسر', 'Ըմպելիքներ և աղանդեր', 'Напитки и десерты', 'Drinks & desserts'],
} satisfies Record<string, Localized>

export type Category = keyof typeof categories
type MenuRow = [
  id: string, category: Category, photo: string, price: number,
  fa: string, hy: string, ru: string, en: string, review?: 'portion' | 'hold',
]

const rows: MenuRow[] = [
  ['zereshk','rice','427',6000,'زرشک‌پلو با مرغ','Ծորենիով փլավ և հավ','Рис с барбарисом и курицей','Barberry rice with chicken'],
  ['fesenjan','rice','427',6000,'چلوخورش فسنجون','Ֆեսենջան՝ բրնձով','Фесенджан с рисом','Fesenjan with rice'],
  ['karafs','rice','427',5500,'چلوخورش کرفس','Նեխուրով խաշու և բրինձ','Рагу из сельдерея с рисом','Celery stew with rice'],
  ['ghormeh','rice','427',5500,'چلوخورش قورمه‌سبزی','Ղորմե սաբզի՝ բրնձով','Горме сабзи с рисом','Ghormeh sabzi with rice'],
  ['gheymeh','rice','427',5000,'چلوخورش قیمه','Ղեյմե՝ բրնձով','Гейме с рисом','Gheymeh with rice'],
  ['fish','rice','427',9000,'چلوماهی','Ձուկ բրնձով','Рыба с рисом','Fish with rice'],
  ['dolma','rice','427',5500,'دلمهٔ برگ مو','Խաղողի տերևով տոլմա','Долма в виноградных листьях','Grape-leaf dolma'],
  ['abgoosht','rice','427',5500,'آبگوشت','Աբգուշտ','Абгушт','Abgoosht'],
  ['shank','grill','492',10500,'چلوماهیچهٔ گوسفندی','Գառան սրունք բրնձով','Баранья голень с рисом','Lamb shank with rice'],
  ['akbar','grill','492',6000,'اکبرجوجه','Աքբար ջուջե','Акбар джудже','Akbar joojeh'],
  ['barg','grill','492',7500,'چلوکباب برگ','Բարգ քաբաբ բրնձով','Кебаб барг с рисом','Barg kebab with rice'],
  ['chenjeh','grill','492',6000,'چنجهٔ گوسفندی','Գառան չենջե քաբաբ','Шашлык чендже из баранины','Lamb chenjeh'],
  ['koobideh-5500','grill','492',5500,'چلوکباب کوبیده','Քուբիդե քաբաբ բրնձով','Кебаб кубиде с рисом','Koobideh kebab with rice','portion'],
  ['joojeh-5500','grill','492',5500,'چلو جوجه‌کباب','Հավի խորոված բրնձով','Куриный шашлык с рисом','Joojeh kebab with rice','portion'],
  ['plain-rice','rice','492',3000,'برنج ساده','Սովորական բրինձ','Рис','Plain rice'],
  ['koobideh-3500','grill','967',3500,'چلوکباب کوبیده','Քուբիդե քաբաբ բրնձով','Кебаб кубиде с рисом','Koobideh kebab with rice','portion'],
  ['joojeh-3500','grill','967',3500,'چلو جوجه‌کباب','Հավի խորոված բրնձով','Куриный шашлык с рисом','Joojeh kebab with rice','portion'],
  ['koobideh-wrap','casual','967',2500,'ساندویچ کباب کوبیده','Քուբիդե քաբաբով սենդվիչ','Сэндвич с кубиде','Koobideh kebab sandwich'],
  ['joojeh-wrap','casual','967',2500,'ساندویچ جوجه‌کباب','Հավի խորովածով սենդվիչ','Сэндвич с куриным шашлыком','Joojeh kebab sandwich'],
  ['shawarma','casual','967',2500,'ساندویچ شاورمای مرغ','Հավի շաուրմա','Шаурма с курицей','Chicken shawarma'],
  ['beans','casual','967',2500,'خوراک لوبیا','Լոբու խաշու','Рагу из фасоли','Bean stew'],
  ['bandari','casual','565',3000,'سوسیس بندری','Բանդարի նրբերշիկ','Сосиски по-бандари','Bandari sausage'],
  ['sausage-eggs','casual','565',2500,'سوسیس تخم‌مرغ','Երշիկ ձվով','Сосиски с яйцом','Sausage with eggs'],
  ['pasta','casual','565',3500,'پاستا','Պաստա','Паста','Pasta'],
  ['hot-dog','casual','565',2500,'ساندویچ هات‌داگ','Հոթ դոգ','Хот-дог','Hot dog'],
  ['jaghol','casual','565',2500,'جغول بغول','Ջաղուլ բաղուլ','Джагул багул','Jaghol baghol'],
  ['lula','grill','565',4000,'لول‌کباب','Լուլա քաբաբ','Люля-кебаб','Lula kebab'],
  ['lentil','starters','952',2500,'سوپ دال عدس','Ոսպով ապուր','Чечевичный суп','Lentil soup'],
  ['vermicelli','starters','952',2500,'سوپ ورمیشل','Վերմիշելով ապուր','Вермишелевый суп','Vermicelli soup'],
  ['barley','starters','952',2500,'سوپ جو','Գարու ապուր','Ячменный суп','Barley soup'],
  ['borsch','starters','952',3500,'سوپ بورش روسی','Բորշչ','Борщ','Borscht'],
  ['mirza','starters','952',4000,'میرزا قاسمی','Միրզա ղասեմի','Мирза гасеми','Mirza ghasemi'],
  ['kashk','starters','952',4000,'کشک بادمجان','Սմբուկ քաշքով','Баклажаны с кашком','Kashk-e bademjan'],
  ['eggplant','starters','952',4000,'بادمجان با گوجه','Սմբուկ լոլիկով','Баклажаны с помидорами','Eggplant with tomatoes'],
  ['fries','starters','952',2500,'سیب‌زمینی سرخ‌کرده','Կարտոֆիլ ֆրի','Картофель фри','French fries'],
  ['lavash','starters','952',500,'نان لواش','Լավաշ','Лаваш','Lavash bread'],
  ['caesar','sides','808',4500,'سالاد سزار','Կեսար աղցան','Салат Цезарь','Caesar salad'],
  ['season','sides','808',3000,'سالاد فصل','Սեզոնային աղցան','Сезонный салат','Seasonal salad'],
  ['armenian','sides','808',2500,'سالاد ارمنی','Հայկական աղցան','Армянский салат','Armenian salad'],
  ['shirazi','sides','808',1500,'سالاد شیرازی','Շիրազի աղցան','Салат Ширази','Shirazi salad'],
  ['cucumber-yogurt','sides','808',1500,'ماست و خیار','Մածուն վարունգով','Йогурт с огурцом','Cucumber yogurt'],
  ['plain-yogurt','sides','808',1200,'ماست ساده','Մածուն','Йогурт','Plain yogurt'],
  ['shallot-yogurt','sides','808',1800,'ماست موسیر','Մածուն շալոտով','Йогурт с шалотом','Shallot yogurt'],
  ['olives','sides','808',2000,'زیتون پرورده','Համեմված ձիթապտուղ','Маринованные оливки','Seasoned Persian olives'],
  ['pickled-garlic','sides','808',2000,'سیر ترشی','Մարինացված սխտոր','Маринованный чеснок','Pickled garlic'],
  ['sparkling','drinks','555',600,'آب گازدار','Գազավորված ջուր','Газированная вода','Sparkling water'],
  ['doogh','drinks','555',600,'دوغ','Թան','Дуг','Doogh'],
  ['water','drinks','555',500,'آب ساده','Չգազավորված ջուր','Вода без газа','Still water'],
  ['lemonade','drinks','555',500,'لیموناد','Լիմոնադ','Лимонад','Lemonade'],
  ['soda-half','drinks','555',750,'نوشابه','Գազավորված ըմպելիք','Газировка','Soft drink'],
  ['juice-glass','drinks','555',1000,'تصویر لیوان‌های آبمیوه','Հյութի բաժակների լուսանկար','Фото стаканов с соком','Juice glasses pictured','hold'],
  ['apple-juice','drinks','555',2000,'آب سیب بسته‌بندی','Խնձորի հյութ','Яблочный сок','Apple juice'],
  ['soda-one','drinks','555',1500,'نوشابه','Գազավորված ըմպելիք','Газировка','Soft drink'],
  ['black-tea','drinks','555',3000,'چای سیاه','Սև թեյ','Чёрный чай','Black tea'],
  ['cup','drinks','555',750,'تصویر فنجان قهوه و استکان چای','Սուրճի և թեյի լուսանկար','Фото кофе и чая','Coffee and tea pictured','hold'],
  ['herbal','drinks','555',3500,'چای میوه‌ای و دمنوش','Մրգային և բուսական թեյ','Фруктовый и травяной чай','Fruit & herbal tea'],
  ['press','drinks','555',2000,'تصویر فرنچ‌پرس','Ֆրենչ պրեսի լուսանկար','Фото френч-пресса','French press pictured','hold'],
  ['hookah','drinks','555',10000,'تصویر قلیان','Նարգիլեի լուսանկար','Фото кальяна','Hookah pictured','hold'],
  ['cake','drinks','555',1500,'تصویر برش کیک','Տորթի կտորի լուսանկար','Фото кусочка торта','Cake slice pictured','hold'],
  ['yellow','drinks','555',250,'تصویر خوراکی زرد','Դեղին քաղցրավենիքի լուսանկար','Фото жёлтого десерта','Yellow dessert pictured','hold'],
  ['syrup','drinks','555',750,'تصویر شیرینی شربتی','Օշարակով քաղցրավենիքի լուսանկար','Фото сладости в сиропе','Syrup pastry pictured','hold'],
]

const halfLitre: Localized = ['نیم‌لیتر', '0,5 լ', '0,5 л', '0.5 L']
const litre: Localized = ['یک لیتر', '1 լ', '1 л', '1 L']
const onePiece: Localized = ['یک عدد', '1 հատ', '1 шт.', '1 piece']
const units: Partial<Record<string, Localized>> = {
  lula: ['چهار عدد', '4 հատ', '4 шт.', '4 pieces'],
  sparkling: halfLitre, doogh: halfLitre, water: halfLitre, 'soda-half': halfLitre,
  'apple-juice': litre, 'soda-one': litre, cake: ['یک تکه', '1 կտոր', '1 кусок', '1 slice'],
  yellow: onePiece, syrup: onePiece,
}
const images: Readonly<Partial<Record<string, string>>> = {
  zereshk: '/images/menu-stews.jpg', barg: '/images/menu-grill.jpg', kashk: '/images/menu-starters.jpg',
}

export const menu = rows.map(([id, category, photo, price, fa, hy, ru, en, review], index) => ({
  id, category, photo, price, name: [fa, hy, ru, en] as Localized,
  order: index + 1,
  visibility: review === 'hold' ? 'hidden' : 'visible',
  review, unit: units[id], image: images[id],
}))
export type MenuItem = typeof menu[number]
export const publishedMenu = menu.filter(item => item.visibility === 'visible')
export const featured = ['zereshk', 'barg', 'kashk', 'shirazi'].flatMap(
  id => publishedMenu.filter(item => item.id === id),
)

export function normalizeSearch(value: string) {
  return value.normalize('NFKD').toLowerCase()
    .replace(/[يى]/gu, 'ی').replace(/ك/gu, 'ک')
    .replace(/[۰-۹٠-٩]/gu, digit => String(digit.charCodeAt(0) % 16))
    .replace(/[\p{M}\p{P}\p{Z}\p{Cf}\s]/gu, '')
}
