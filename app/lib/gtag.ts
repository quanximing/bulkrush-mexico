// app/lib/gtag.ts
export const GA_TRACKING_ID = 'G-2HFWBYWKRY';

// 这一步是关键：手动告诉 TS，全局 window 对象里确实有 gtag 这个函数
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
  }
}

export const pageview = (url: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', GA_TRACKING_ID, {
      page_path: url,
    });
  }
};
 
export const event = (action: string, { category, label, value, show_price}: any) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
      transport_type: 'beacon', 
    });
  }
};