// Íconos de las aplicaciones del sistema, uno por sección.
const TRAZOS = {
  home: 'M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z',
  about: 'M12 11.5a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5M4.5 20c.6-3.7 3.6-5.5 7.5-5.5s6.9 1.8 7.5 5.5',
  experience: 'M5 8h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1M9 8V5.5h6V8M4 13h16M12 12v2',
  projects: 'M4 18V6.5a1 1 0 0 1 1-1h4.5l2 2.5H19a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1M10 11.5 8 13.5l2 2M14 11.5l2 2-2 2',
  education: 'M12 5 2.5 9.5 12 14l9.5-4.5zM6.5 11.5V16c1.5 1.7 3.3 2.5 5.5 2.5s4-.8 5.5-2.5v-4.5M21.5 9.5V15',
  skills: 'M8 8h8v8H8zM5.5 5.5h13v13h-13zM9.5 5.5V3M14.5 5.5V3M9.5 21v-2.5M14.5 21v-2.5M5.5 9.5H3M5.5 14.5H3M21 9.5h-2.5M21 14.5h-2.5',
  contact: 'M5 6h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1M4.5 7l7.5 6 7.5-6',
}

export default function Simbolo({ id }) {
  return (
    <svg className="simbolo" viewBox="0 0 24 24" aria-hidden="true">
      <path d={TRAZOS[id]} />
    </svg>
  )
}
