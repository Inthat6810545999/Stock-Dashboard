import { nvidiaPaths, publicMetadata, siteOrigin, type NvidiaLanguage } from '@/lib/public-seo';
import styles from './nvidia-supply-chain.module.css';

const source = 'https://nvidianews.nvidia.com/news/nvidia-blackwell-platform-arrives-to-power-a-new-era-of-computing';
const copy = {
  en: {
    title: 'NVIDIA supply chain',
    description: 'See how NVIDIA and TSMC work together on Blackwell GPUs, and what the 4NP manufacturing process tells investors about NVDA’s supply chain.',
    intro: 'NVIDIA designs Blackwell GPUs. In its March 2024 launch announcement, NVIDIA said the GPUs use a customized version of TSMC’s 4NP manufacturing process.',
    diagram: 'From chip design to manufacturing',
    design: 'Designs the Blackwell GPUs',
    manufacturing: 'Manufactures the chips using 4NP',
    relationship: 'NVIDIA designs the GPU, and TSMC turns that design into silicon.',
    why: 'Why it matters for NVDA',
    analysis: 'NVIDIA relies on external manufacturing to turn its chip designs into products. Even when demand is strong, available foundry capacity and production yields can affect how quickly new chips ship. The launch announcement confirms the process used for Blackwell GPUs. It gives no figures for order volumes, pricing, or capacity commitments.',
    evidence: 'Source',
    date: 'March 18, 2024',
    announcement: 'NVIDIA’s Blackwell launch announcement',
    methodology: 'Market data and methodology',
    dashboard: 'Open the stock dashboard',
    switchLanguage: 'ภาษาไทย',
  },
  th: {
    title: 'ซัพพลายเชน NVIDIA',
    description: 'ดูบทบาทของ NVIDIA และ TSMC ในการผลิตชิป Blackwell ด้วยกระบวนการ 4NP และความสำคัญต่อผู้ติดตามหุ้น NVDA',
    intro: 'NVIDIA ออกแบบ GPU ตระกูล Blackwell และระบุในประกาศเปิดตัวเดือนมีนาคม 2024 ว่าชิปใช้กระบวนการผลิต 4NP ของ TSMC ที่ปรับให้เหมาะกับชิปตระกูลนี้',
    diagram: 'จากการออกแบบสู่การผลิตชิป',
    design: 'ออกแบบ GPU ตระกูล Blackwell',
    manufacturing: 'ผลิตชิปด้วยกระบวนการ 4NP',
    relationship: 'NVIDIA ออกแบบ GPU ส่วน TSMC นำแบบไปผลิตเป็นชิป',
    why: 'ทำไมผู้ติดตามหุ้น NVDA ควรรู้',
    analysis: 'NVIDIA พึ่งโรงงานภายนอกในการผลิตชิปที่ออกแบบไว้ แม้ความต้องการจะสูง แต่กำลังผลิตและสัดส่วนชิปที่ผ่านเกณฑ์คุณภาพอาจส่งผลต่อความเร็วในการส่งมอบ ประกาศเปิดตัวยืนยันกระบวนการผลิตที่ใช้กับ Blackwell โดยไม่ได้ระบุปริมาณสั่งซื้อ ราคา หรือกำลังผลิตตามสัญญา',
    evidence: 'แหล่งข้อมูล',
    date: '18 มีนาคม 2024',
    announcement: 'ประกาศเปิดตัว Blackwell จาก NVIDIA (ภาษาอังกฤษ)',
    methodology: 'ข้อมูลตลาดและวิธีคำนวณ (ภาษาอังกฤษ)',
    dashboard: 'เปิดแดชบอร์ดหุ้น',
    switchLanguage: 'English',
  },
};

export function nvidiaMetadata(language: NvidiaLanguage) {
  const content = copy[language];
  return {
    ...publicMetadata(nvidiaPaths[language], `${content.title} | TOPPICKSTOCK`, content.description),
    alternates: {
      canonical: new URL(nvidiaPaths[language], siteOrigin),
      languages: {
        en: new URL(nvidiaPaths.en, siteOrigin).href,
        th: new URL(nvidiaPaths.th, siteOrigin).href,
      },
    },
  };
}

export function NvidiaSupplyChain({ language }: { language: NvidiaLanguage }) {
  const content = copy[language];
  const alternate = language === 'en' ? 'th' : 'en';

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          {/* Full navigation restores the dashboard language runtime from the root layout. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/">TOPPICKSTOCK</a>
          <a href={nvidiaPaths[alternate]} hrefLang={alternate} lang={alternate}>
            {content.switchLanguage}
          </a>
        </header>
        <article className={styles.article}>
          <h1>{content.title}</h1>
          <p className={styles.intro}>{content.intro}</p>
          <figure className={styles.figure} aria-labelledby="nvidia-diagram">
            <h2 id="nvidia-diagram">{content.diagram}</h2>
            <div className={styles.nodes}>
              <div className={styles.node}><strong>NVIDIA (NVDA)</strong><span>{content.design}</span></div>
              <span className={styles.arrow} aria-hidden="true">→</span>
              <div className={styles.node}><strong>TSMC</strong><span>{content.manufacturing}</span></div>
            </div>
            <figcaption>{content.relationship}</figcaption>
          </figure>
          <section>
            <h2>{content.why}</h2>
            <p>{content.analysis}</p>
          </section>
          <section>
            <h2>{content.evidence}</h2>
            <p><a href={source} hrefLang="en">{content.announcement}</a> · <time dateTime="2024-03-18">{content.date}</time></p>
            <p><a href="/data-methodology" hrefLang="en">{content.methodology}</a></p>
          </section>
          <p><a href="/pricing">{language === 'th' ? 'เปรียบเทียบแพ็กเกจ Free และ Premium' : 'Compare Free and Premium research tools'}</a></p>
          {/* Full navigation restores the dashboard language runtime from the root layout. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className={styles.cta} href="/">{content.dashboard}</a>
        </article>
      </div>
    </main>
  );
}
