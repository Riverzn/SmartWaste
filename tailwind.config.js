/** SmartWaste tokens — arah B "Kota Mini". Lihat DESIGN.md */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    screens: { sm: '480px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1440px' },
    colors: {
      transparent: 'transparent', current: 'currentColor', white: '#FFFFFF',
      asphalt: { 50:'#F5F7FA',100:'#E4E7EB',200:'#CBD2D9',300:'#9AA5B1',400:'#7B8794',500:'#616E7C',600:'#52606D',700:'#3E4C59',800:'#323F4B',900:'#1F2933',950:'#111820' },
      sky: { 50:'#F4F9FD',100:'#EAF3FB',200:'#D6E8F7',300:'#9CC7EC',600:'#2C6E9E',700:'#22577D' },
      grass: { 50:'#EAF6EF',100:'#CDEBD8',300:'#7CC79A',500:'#2F9E5B',600:'#26844B',700:'#1E6B3D',800:'#17542F' },
      bin: { 50:'#FFFAE6',100:'#FFF4C7',400:'#F2B705',500:'#D9A300',700:'#7A5A00' },
      brick: { 50:'#FDEDE8',100:'#FAD7CC',500:'#E4572E',600:'#C9431C',700:'#A3361A' },
    },
    fontFamily: { sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'] },
    fontSize: {
      xs: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.01em' }],      // 12 caption
      sm: ['0.875rem', { lineHeight: '1.25rem' }],                         // 14 meta
      base: ['1rem', { lineHeight: '1.5rem' }],                            // 16 body
      md: ['1.25rem', { lineHeight: '1.625rem', letterSpacing: '-0.01em' }],// 20 heading-sm
      lg: ['1.5rem', { lineHeight: '1.875rem', letterSpacing: '-0.015em' }],// 24 heading
      xl: ['1.875rem', { lineHeight: '2.25rem', letterSpacing: '-0.02em' }],// 30 title
      '2xl': ['2.5rem', { lineHeight: '2.625rem', letterSpacing: '-0.03em' }],// 40 display angka
    },
    borderRadius: { none:'0', sm:'8px', DEFAULT:'12px', md:'12px', lg:'16px', xl:'24px', sheet:'28px', full:'9999px' },
    extend: {
      boxShadow: {
        sheet: '0 -8px 32px -12px rgba(31,41,51,0.28)',
        raise: '0 2px 0 rgba(31,41,51,0.06), 0 6px 16px -8px rgba(31,41,51,0.22)',
        float: '0 12px 32px -12px rgba(31,41,51,0.35)',
      },
      maxWidth: { prose: '68ch' },
      transitionTimingFunction: { out: 'cubic-bezier(.2,.8,.2,1)' },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        rise: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'none' } },
        ping2: { '0%': { transform: 'scale(.6)', opacity: .7 }, '100%': { transform: 'scale(2.2)', opacity: 0 } },
      },
      animation: { shimmer: 'shimmer 1.4s infinite', rise: 'rise .35s cubic-bezier(.2,.8,.2,1) both', ping2: 'ping2 1.8s cubic-bezier(.2,.8,.2,1) infinite' },
    },
  },
  plugins: [],
};
