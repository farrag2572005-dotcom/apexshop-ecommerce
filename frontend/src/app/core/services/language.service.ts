import { DOCUMENT } from '@angular/common';
import { Inject, Injectable, OnDestroy, signal } from '@angular/core';

export type SiteLanguage = 'en' | 'ar';

@Injectable({ providedIn: 'root' })
export class LanguageService implements OnDestroy {
  readonly language = signal<SiteLanguage>('ar');
  readonly buttonLabel = signal<string>('EN');
  private originalTexts = new WeakMap<Text, { original: string; translated: string }>();
  private observer?: MutationObserver;
  private observerScheduled = false;

  private translations: Record<string, string> = {
    'Home': 'الرئيسية', 'Favorites': 'المفضلة', 'Cart': 'السلة', 'Dashboard': 'لوحة التحكم',
    'Manager': 'الإدارة', 'Manager Portal Login': 'تسجيل دخول المدير', 'Explore': 'استكشف',
    'Management': 'الإدارة', 'Home Store': 'متجر الرئيسية', 'Shopping Cart': 'سلة التسوق',
    'Saved Favorites': 'المفضلة المحفوظة', 'Manager Portal': 'بوابة المدير', 'Orders & Stock': 'الطلبات والمخزون',
    'Direct Phone Order & Delivery': 'الطلب والتوصيل عبر الهاتف',
    'All purchases are confirmed and dispatched via phone call.': 'يتم تأكيد جميع المشتريات وإرسالها عبر مكالمة هاتفية.',
    'Your destination for curated quality electronics, apparel, and lifestyle accessories.': 'وجهتك لمنتجات مختارة بعناية من الإلكترونيات والملابس والإكسسوارات.',
    'Store Overview': 'نظرة عامة على المتجر', 'Track orders, inventory metrics, and category coverage': 'تابع الطلبات والمخزون والفئات',
    'Opened Orders': 'الطلبات المفتوحة', 'Closed Orders': 'الطلبات المغلقة', 'Total Orders': 'إجمالي الطلبات',
    'Total Items': 'إجمالي المنتجات', 'In stock catalog': 'المنتجات المتاحة بالمخزن', 'Lifetime orders': 'جميع الطلبات',
    'Recent Open Orders': 'آخر الطلبات المفتوحة', 'View All Orders': 'عرض جميع الطلبات',
    'Orders Management': 'إدارة الطلبات', 'All Orders': 'كل الطلبات', 'Opened': 'مفتوحة', 'Closed': 'مغلقة',
    'Loading orders list...': 'جاري تحميل الطلبات...', 'No Orders Found': 'لا توجد طلبات',
    'Order ID': 'رقم الطلب', 'Date': 'التاريخ', 'Customer Name': 'اسم العميل',
    'Phone (Click to Call)': 'الهاتف (اضغط للاتصال)', 'Items': 'المنتجات', 'Total': 'الإجمالي',
    'Status': 'الحالة', 'Manager Notes': 'ملاحظات المدير', 'Action': 'الإجراء', 'View & Edit': 'عرض وتعديل',
    'Order Details': 'تفاصيل الطلب', 'Full Name': 'الاسم الكامل', 'Phone Number': 'رقم الهاتف',
    'Email Address': 'البريد الإلكتروني', 'Delivery Address': 'عنوان التوصيل', 'Customer Notes': 'ملاحظات العميل',
    'Order Status & Manager Notes': 'حالة الطلب وملاحظات المدير', 'Opened (Pending Delivery)': 'مفتوحة (بانتظار التوصيل)',
    'Closed (Delivered & Paid)': 'مغلقة (تم التوصيل والدفع)', 'Manager Internal Notes': 'ملاحظات المدير الداخلية',
    'Add a new note': 'إضافة ملاحظة جديدة', 'Close': 'إغلاق', 'Save Changes': 'حفظ التغييرات', 'Saving...': 'جاري الحفظ...',
    'Delete this manager note': 'حذف هذه الملاحظة',
    'Item Categories': 'فئات المنتجات', 'Add New Category': 'إضافة فئة جديدة', 'Image': 'الصورة',
    'Category Name': 'اسم الفئة', 'Description': 'الوصف', 'Created At': 'تاريخ الإنشاء', 'Actions': 'الإجراءات',
    'No Categories Found': 'لا توجد فئات', 'Create your first category to start organizing products.': 'أنشئ أول فئة لتنظيم المنتجات.',
    'Add Category': 'إضافة فئة', 'Edit Category': 'تعديل الفئة', 'Delete Category': 'حذف الفئة',
    'Store Items & Stock Inventory': 'منتجات المخزن والمخزون', 'Add New Item': 'إضافة منتج جديد',
    'Loading catalog items...': 'جاري تحميل المنتجات...', 'No Items Found': 'لا توجد منتجات',
    'Start adding products with price, description and stock quantity.': 'ابدأ بإضافة المنتجات والسعر والوصف والكمية.',
    'Add First Item': 'إضافة أول منتج', 'Product': 'المنتج', 'Category': 'الفئة', 'Price': 'السعر',
    'Stock': 'المخزون', 'Available': 'متاح', 'Unavailable': 'غير متاح', 'Low Stock': 'مخزون منخفض',
    'Add Item': 'إضافة منتج', 'Edit Item': 'تعديل المنتج', 'Delete Item': 'حذف المنتج',
    'Store Management': 'إدارة المتجر', 'Categories': 'الفئات', 'Items & Stock': 'المنتجات والمخزون', 'Orders': 'الطلبات',
    'Navigation': 'التنقل', 'Back to Store': 'العودة للمتجر', 'Logout': 'تسجيل الخروج',
    'Sign in to access store management dashboard': 'سجل الدخول للوصول إلى لوحة إدارة المتجر',
    'Manager Email': 'بريد المدير الإلكتروني', 'Password': 'كلمة المرور', 'Sign In': 'تسجيل الدخول',
    'Signing in...': 'جاري تسجيل الدخول...',
    'Premium Collection 2026': 'مجموعة 2026 المميزة', 'Discover Quality Products Curated For You': 'اكتشف منتجات عالية الجودة مختارة لك',
    'Search products by name...': 'ابحث عن المنتجات بالاسم...', 'All Categories': 'كل الفئات',
    'Explore Items': 'استكشف المنتجات', 'Loading items...': 'جاري تحميل المنتجات...', 'No items found': 'لا توجد منتجات',
    'Add to Cart': 'أضف إلى السلة', 'Add to Favorites': 'أضف للمفضلة', 'Out of Stock': 'نفد المخزون',
    'View Details': 'عرض التفاصيل', 'Product details': 'تفاصيل المنتج', 'About This Item': 'عن هذا المنتج',
    'Quantity to Add': 'الكمية المراد إضافتها', 'Add to shopping cart': 'أضف إلى سلة التسوق',
    'My Favorites': 'مفضلتي', 'Your favorites list is empty': 'قائمة المفضلة فارغة',
    'Save items you like by clicking the heart icon while browsing our store.': 'احفظ المنتجات التي أعجبتك بالضغط على أيقونة القلب أثناء التصفح.',
    'Explore Products': 'استكشف المنتجات',
    'Review your items before proceeding to checkout': 'راجع منتجاتك قبل المتابعة إلى إتمام الطلب',
    'Your cart is empty': 'سلتك فارغة', 'Looks like you haven\'t added any products to your cart yet.': 'يبدو أنك لم تضف أي منتجات إلى سلتك بعد.',
    'Start Shopping': 'ابدأ التسوق', 'Quantity': 'الكمية', 'Subtotal': 'الإجمالي الفرعي',
    'Continue Shopping': 'متابعة التسوق', 'Remove item': 'إزالة المنتج', 'Clear Cart': 'تفريغ السلة',
    'Order Summary': 'ملخص الطلب', 'Proceed to Checkout': 'إتمام الطلب',
    'Complete Your Purchase': 'إتمام عملية الشراء', 'Confirm your delivery details to place your phone-verified order': 'أكد تفاصيل التوصيل لإرسال طلبك الذي سيتم تأكيده عبر الهاتف',
    'Customer & Delivery Details': 'بيانات العميل والتوصيل', 'Buy & Delivery Process': 'عملية الشراء والتوصيل',
    'Payment and delivery are handled via phone calls upon order dispatch.': 'يتم تأكيد الدفع والتوصيل عبر مكالمات هاتفية عند تجهيز الطلب.',
    'Phone Number (For Call & Delivery)': 'رقم الهاتف (للمكالمة والتوصيل)', 'Full Delivery Address': 'عنوان التوصيل الكامل',
    'Order Notes (Optional)': 'ملاحظات الطلب (اختياري)', 'Confirm & Place Order': 'تأكيد وإنشاء الطلب',
    'Please add products to your cart before proceeding to checkout.': 'يرجى إضافة منتجات إلى السلة قبل إتمام الطلب.',
    'Browse Products': 'تصفح المنتجات', 'Thank You For Your Order!': 'شكرًا لك على طلبك!',
    'Order Status: Opened': 'حالة الطلب: مفتوح', 'Phone Call Confirmation & Delivery': 'تأكيد وتسليم الطلب عبر الهاتف',
    'Total Amount': 'المبلغ الإجمالي', 'Return to Store': 'العودة إلى المتجر',
    'Remove': 'حذف', 'Edit': 'تعديل', 'Save': 'حفظ', 'Cancel': 'إلغاء', 'Search': 'بحث', 'No data available': 'لا توجد بيانات',
    'Wireless Noise-Cancelling Headphones': 'سماعات لاسلكية عازلة للضوضاء',
    'Ultra-Slim Gaming Laptop': 'جهاز لابتوب للألعاب نحيف للغاية',
    'Smart Fitness Watch Series X': 'ساعة ذكية للياقة البدنية سلسلة X',
    'Classic Minimalist Leather Watch': 'ساعة جلدية كلاسيكية بتصميم بسيط',
    'Premium Cotton Casual Hoodie': 'هودي كاجوال فاخر من القطن',
    'Ceramic Drip Coffee Maker Set': 'مجموعة صانع قهوة سيراميك بالتقطير',
    'Portable Waterproof Bluetooth Speaker': 'سماعة بلوتوث محمولة مقاومة للماء',
    'Ultra HD Action Camera Adventure Kit': 'كاميرا أكشن بدقة Ultra HD مع مجموعة المغامرات',
    'Minimalist Canvas Travel Backpack': 'حقيبة ظهر سفر من القماش بتصميم بسيط',
    'Rose Gold Stainless Steel Bracelet': 'سوار من الفولاذ بلون ذهبي وردي',
    'Performance Running Sneakers': 'حذاء رياضي للجري عالي الأداء',
    'Double-Walled Insulated Coffee Tumbler': 'كوب قهوة معزول مزدوج الجدار',
    'Electronics': 'إلكترونيات', 'Fashion & Apparel': 'الموضة والملابس', 'Home & Kitchen': 'المنزل والمطبخ', 'Accessories': 'إكسسوارات',
    'Premium acoustic sound with deep bass and up to 30 hours of continuous battery life.': 'صوت فاخر وواضح مع باس عميق وعمر بطارية يصل إلى 30 ساعة متصلة.',
    'Powerful processor, high-refresh display, and blazing fast graphics for creators and gamers.': 'معالج قوي وشاشة عالية التحديث ورسومات سريعة لصناع المحتوى واللاعبين.',
    'Heart rate tracking, GPS navigation, water resistance, and crisp AMOLED display.': 'تتبع نبض القلب وتحديد GPS ومقاومة للماء وشاشة AMOLED واضحة.',
    'Genuine leather strap paired with a durable stainless steel casing for timeless elegance.': 'حزام جلدي أصلي مع هيكل متين من الفولاذ الأنيق الخالد.',
    'Breathable, ultra-soft heavyweight organic cotton designed for everyday casual comfort.': 'قطن عضوي ثقيل الوزن وناعش ومريح للاستخدام اليومي الكاجوال.',
    'Artisan pour-over ceramic carafe with precision stainless steel filter for true coffee connoisseurs.': 'إبريق سيراميك للقهوة المقطرة مع مرشح فولاذي دقيق لعشاق القهوة.',
    'ApexShop E-Commerce.': 'متجر ApexShop الإلكتروني.',
    'MEAN Stack MVC': 'تطبيق MEAN المتكامل', 'Public Store': 'المتجر العام', 'Store Administration': 'إدارة المتجر', 'View Shop': 'عرض المتجر',
    'Manager Role': 'دور المدير', 'Store Manager': 'مدير المتجر', 'Sign Out': 'تسجيل الخروج',
    'Needs phone confirmation': 'بحاجة لتأكيد عبر الهاتف',
    'Completed purchases': 'المشتريات المكتملة', 'Exact product inventory quantities below are hidden from public users and visible exclusively within this manager portal.': 'كميات المخزون الدقيقة مخفية عن العملاء وتظهر حصريًا داخل بوابة المدير.',
    'Manager Clearance': 'صلاحية المدير', 'Refresh': 'تحديث', 'Active': 'نشط', 'Inactive': 'غير نشط',
    'Grand Total': 'الإجمالي الكلي', 'Ordered Items': 'المنتجات المطلوبة', 'Order Status (Opened / Closed)': 'حالة الطلب (مفتوحة / مغلقة)',
    'Phone Delivery Workflow': 'إجراءات التوصيل عبر الهاتف', 'Call customers with "Opened" orders to verify their address. Once delivered and collected, switch status to "Closed".': 'اتصل بالعملاء أصحاب الطلبات المفتوحة للتحقق من عنوانهم. عند التسليم والتحصيل، غيّر الحالة إلى مغلقة.',
    'e.g. Called customer on 3 PM, confirmed delivery for tomorrow morning at 10 AM...': 'مثال: اتصلت بالعميل الساعة 3 عصرًا وأكدت التسليم صباح الغد الساعة 10...',
    'e.g. John Doe': 'مثال: محمد أحمد', 'e.g. +1 555-0199 or 01012345678': 'مثال: 01012345678',
    'Street, Building No, Apartment, City, State': 'الشارع، رقم المبنى، الشقة، المدينة، المحافظة',
    'Any special instructions for phone call or delivery...': 'أي تعليمات خاصة للمكالمة أو التوصيل...',
    'Our sales team will call this number to confirm delivery.': 'سيتصل بك فريق المبيعات لتأكيد التوصيل.',
    'For Call & Delivery': 'للمكالمة والتوصيل', 'Optional': 'اختياري',
    'Loading...': 'جاري التحميل...', 'Please wait': 'يرجى الانتظار',
    'Showing': 'عرض', 'available products': 'منتجًا متاحًا', 'In Stock': 'متوفر بالمخزون', 'Toggle Favorite': 'تبديل المفضلة',
    'Add': 'إضافة', 'each': 'للواحدة', 'Qty': 'الكمية', 'Order Review': 'مراجعة الطلب',
    'Electric': 'إلكتروني', 'Fashion': 'موضة', 'Kitchen': 'مطبخ'
  };

  constructor(@Inject(DOCUMENT) private document: Document) {
    const saved = this.document.defaultView?.localStorage.getItem('siteLanguage');
    this.language.set(saved === 'en' ? 'en' : 'ar');
    this.applyLanguage();

    this.document.defaultView?.addEventListener('storage', (event: StorageEvent) => {
      if (event.key !== 'siteLanguage') return;
      const nextLanguage: SiteLanguage = event.newValue === 'en' ? 'en' : 'ar';
      this.setLanguage(nextLanguage);
    });
  }

  setLanguage(language: SiteLanguage): void {
    if (language === this.language()) return;
    this.language.set(language);
    this.buttonLabel.set(language === 'ar' ? 'EN' : 'ع');
    this.document.defaultView?.localStorage.setItem('siteLanguage', language);
    this.applyLanguage();
  }

  toggleLanguage(): void {
    const nextLanguage: SiteLanguage = this.language() === 'en' ? 'ar' : 'en';
    this.language.set(nextLanguage);
    this.buttonLabel.set(nextLanguage === 'ar' ? 'EN' : 'ع');
    this.document.defaultView?.localStorage.setItem('siteLanguage', nextLanguage);
    this.applyLanguage();

    const window = this.document.defaultView;
    this.translateDocument();
    window?.requestAnimationFrame(() => this.translateDocument());
    window?.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => this.translateDocument());
    });
    window?.setTimeout(() => this.translateDocument(), 100);
  }

  getSwitchButtonLabel(): string {
    return this.buttonLabel();
  }

  private applyLanguage(): void {
    const language = this.language();
    this.buttonLabel.set(language === 'ar' ? 'EN' : 'ع');
    this.document.documentElement.lang = language;
    this.document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    this.document.body.classList.toggle('rtl-layout', language === 'ar');

    this.refreshLanguage();
    this.startObserver();
  }

  refreshLanguage(): void {
    if (!this.document?.body) return;
    const window = this.document.defaultView;
    const delayList = [0, 16, 50, 150, 350];
    for (const delay of delayList) {
      window?.setTimeout(() => this.translateDocument(), delay);
    }
    window?.requestAnimationFrame(() => this.translateDocument());
  }

  private startObserver(): void {
    if (!this.document.defaultView?.MutationObserver || this.observer) return;
    this.observer = new MutationObserver(() => {
      if (this.observerScheduled) return;
      this.observerScheduled = true;
      this.document.defaultView?.setTimeout(() => {
        this.observerScheduled = false;
        this.translateDocument();
      }, 20);
    });
    this.observer.observe(this.document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'title']
    });
  }

  private translateDocument(): void {
    const walker = this.document.createTreeWalker(this.document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    const nodes: Node[] = [];
    let node = walker.nextNode();
    while (node) {
      nodes.push(node);
      node = walker.nextNode();
    }

    for (const item of nodes) {
      if (item instanceof HTMLElement && item.closest('.language-switch, .admin-language-switch')) {
        continue;
      }
      if (item.nodeType === Node.TEXT_NODE) {
        const parentElement = (item as Text).parentElement;
        if (parentElement?.closest('.language-switch, .admin-language-switch')) continue;
        const textNode = item as Text;
        const current = textNode.textContent ?? '';
        const previous = this.originalTexts.get(textNode);
        const original = previous && current === previous.translated
          ? previous.original
          : current;
        const trimmed = original.trim();
        if (!trimmed) continue;
        const translated = this.language() === 'ar'
          ? this.translateText(original)
          : this.translateToEnglish(original);
        this.originalTexts.set(textNode, { original, translated });
        if (textNode.textContent !== translated) {
          textNode.textContent = translated;
        }
      } else if (item instanceof HTMLElement) {
        if (item.hasAttribute('placeholder')) {
          const original = item.dataset['originalPlaceholder'] ?? item.getAttribute('placeholder') ?? '';
          item.dataset['originalPlaceholder'] = original;
          const translated = this.language() === 'ar' ? this.translateText(original) : this.translateToEnglish(original);
          if (item.getAttribute('placeholder') !== translated) item.setAttribute('placeholder', translated);
        }
        if (item.hasAttribute('title')) {
          const original = item.dataset['originalTitle'] ?? item.getAttribute('title') ?? '';
          item.dataset['originalTitle'] = original;
          const translated = this.language() === 'ar' ? this.translateText(original) : this.translateToEnglish(original);
          if (item.getAttribute('title') !== translated) item.setAttribute('title', translated);
        }
      }
    }
  }

  translate(text: string): string {
    if (!text) return text;
    return this.language() === 'ar'
      ? this.translateText(text)
      : this.translateToEnglish(text);
  }

  translateToEnglish(text: string): string {
    let translated = text;
    const entries = Object.entries(this.translations)
      .sort(([englishA], [englishB]) => englishB.length - englishA.length);

    for (const [english, arabic] of entries) {
      translated = translated.split(arabic).join(english);
    }
    return translated;
  }

  translateText(text: string): string {
    const exact = text.trim();
    if (this.translations[exact]) return text.replace(exact, this.translations[exact]);

    let translated = text;
    const phrases = Object.keys(this.translations).sort((a, b) => b.length - a.length);
    for (const phrase of phrases) {
      translated = translated.split(phrase).join(this.translations[phrase]);
    }
    return translated;
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
