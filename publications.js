(() => {
  const root = document.documentElement;
  let language = 'en';
  const words = {
    en: {
      nav_name: 'Mohammad Kashmar', status_open: 'Open to Opportunities',
      theme_light: 'Light', theme_dark: 'Dark', skip: 'Skip to publications',
      eyebrow: 'Research · Data analysis', heading: 'Publications & conferences',
      full_name: 'Mohammad Bassam Kashmar',
      intro: 'Full-stack developer, data analyst and academic researcher based in Hama, Syria. Explore my collaborative journal articles and conference contributions.',
      portfolio: 'Back to portfolio', articles: 'Journal articles',
      conference_short: 'Conference contributions', years: 'Publication years',
      articles_hint: 'Published research & original sources',
      conferences_hint: 'Presentations, programs & abstracts',
      section_one: '01 / Research', section_two: '02 / Conferences',
      conferences: 'Conference contributions & published abstracts',
      contributor: 'Co-author / contributor', source: 'View original source', abstract: 'Published abstract',
      note: 'These are collaborative research contributions. Original author lists and publication details are available from the linked publishers. Research titles are shown in their original language.',
      explore: 'Explore projects & experience',
    },
    ar: {
      nav_name: 'محمد قشمر', status_open: 'متاح للفرص والمشاريع',
      theme_light: 'فاتح', theme_dark: 'داكن', skip: 'الانتقال إلى المنشورات',
      eyebrow: 'البحث العلمي · تحليل البيانات', heading: 'المقالات والمؤتمرات',
      full_name: 'محمد بسام قشمر',
      intro: 'مطور ويب وموبايل ومحلل بيانات وباحث من حماة، سوريا. هنا مقالاتي العلمية ومشاركاتي البحثية المشتركة في المؤتمرات.',
      portfolio: 'العودة للبورتفوليو', articles: 'المقالات العلمية',
      conference_short: 'مشاركات المؤتمرات', years: 'سنوات النشر',
      articles_hint: 'الأبحاث المنشورة ومصادرها الأصلية',
      conferences_hint: 'المشاركات والبرامج والملخصات البحثية',
      section_one: '01 / الأبحاث', section_two: '02 / المؤتمرات',
      conferences: 'مشاركات المؤتمرات والملخصات المنشورة',
      contributor: 'مؤلف مشارك / مساهم', source: 'عرض المصدر الأصلي', abstract: 'الملخص المنشور',
      note: 'هذه مساهمات بحثية مشتركة. يمكن الاطلاع على أسماء جميع المؤلفين وتفاصيل النشر عبر المصادر الأصلية المرفقة. تظهر عناوين الأبحاث بلغتها الأصلية.',
      explore: 'استكشف المشاريع والخبرات',
    },
  };
  const moon = '<svg class="w-4 h-4 text-cyan-300" fill="none" stroke="currentColor" stroke-width="2.1" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>';
  const icon = document.getElementById('theme-icon');
  const sun = icon.innerHTML;
  const rail = document.querySelector('.publication-rail');
  const sectionLinks = [...rail.querySelectorAll('a[href^="#"]')];
  function selectSection() {
    const index = location.hash === '#conferences' ? 1 : 0;
    rail.style.setProperty('--rail-position',index ? '75%' : '25%');
    sectionLinks.forEach((link,i) => {
      link.classList.toggle('active',i === index);
      if (i === index) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  addEventListener('hashchange',selectSection);
  selectSection();
  function translate() {
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const text = words[language][element.dataset.i18n];
      if (text) element.textContent = text;
    });
    document.getElementById('lang-btn').setAttribute('aria-label',language === 'en' ? 'Switch to Arabic' : 'Switch to English');
    document.querySelector('.publication-navigation').setAttribute('aria-label',language === 'en' ? 'Publication sections' : 'أقسام المنشورات');
    document.querySelector('.publication-stats').setAttribute('aria-label',language === 'en' ? 'Research overview' : 'لمحة عن الأبحاث');
  }
  document.getElementById('lang-btn').addEventListener('click', () => {
    language = language === 'en' ? 'ar' : 'en';
    root.lang = language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    translate();
  });
  document.getElementById('theme-btn').addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    icon.innerHTML = dark ? moon : sun;
    document.getElementById('theme-label').dataset.i18n = dark ? 'theme_dark' : 'theme_light';
    translate();
  });
  translate();
})();
