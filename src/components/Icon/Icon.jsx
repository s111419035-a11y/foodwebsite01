// 簡單的線條圖示，用在底部 tab
const paths = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  map: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  dice: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 4.5a1 1 0 1 0 0 .01M16 7.5a1 1 0 1 0 0 .01M12 12a1 1 0 1 0 0 .01M8 16.5a1 1 0 1 0 0 .01M16 16.5a1 1 0 1 0 0 .01',
  group: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm-6 9c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c2 .8 3 2.8 3 5.5',
  foot: 'M8 3c2 0 3 2 3 5s-1 6-3 6-3-3-3-6 1-5 3-5zm0 13c1.2 0 2 1 2 2.5S9.2 21 8 21s-2-1-2-2.5S6.8 16 8 16zm8-10c2 0 3 2 3 5s-1 6-3 6-3-3-3-6 1-5 3-5z',
}

export default function Icon({ name, size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
