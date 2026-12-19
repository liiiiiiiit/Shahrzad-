import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { locales } from './menu'
import type { Locale } from './menu'

const labels = [
  ['QR منوی شهرزاد','بستن','در حال ساخت QR…','ساخت QR ممکن نشد.'],
  ['Շահրզադի ճաշացանկի QR','Փակել','QR-ը պատրաստվում է…','Չհաջողվեց ստեղծել QR-ը։'],
  ['QR меню Шахрзада','Закрыть','Создание QR…','Не удалось создать QR.'],
  ['Shahrzad menu QR','Close','Generating QR…','Unable to generate QR.'],
]
const qrOptions = { errorCorrectionLevel: 'M' as const, margin: 4, width: 512 }

export function QrDialog({ locale, close }: { locale: Locale; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const target = new URL('/menu', window.location.origin).href
  const [codes, setCodes] = useState<{ png: string; svg: string }>()
  const [error, setError] = useState(false)
  const [title, closeLabel, pending, failure] = labels[locales.indexOf(locale)]

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => { dialog?.close() }
  }, [])
  useEffect(() => {
    let disposed = false
    import('qrcode').then(async ({ toDataURL, toString }) => {
      const [png, svg] = await Promise.all([
        toDataURL(target, qrOptions),
        toString(target, { ...qrOptions, type: 'svg' }),
      ])
      if (!disposed) setCodes({ png, svg: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) })
    }).catch(() => { if (!disposed) setError(true) })
    return () => { disposed = true }
  }, [target])

  return <dialog ref={ref} className="qr-dialog" aria-labelledby="qr-title" onCancel={event => { event.preventDefault(); close() }}>
    <div className="section-head"><h2 id="qr-title">{title}</h2><button type="button" className="icon-button" onClick={close} aria-label={closeLabel}><X aria-hidden /></button></div>
    {codes ? <>
      <img src={codes.png} width="260" height="260" alt={title} />
      <div className="qr-downloads">
        <a className="button secondary" href={codes.png} download="shahrzad-menu-qr.png">PNG</a>
        <a className="button secondary" href={codes.svg} download="shahrzad-menu-qr.svg">SVG</a>
      </div>
    </> : <p role="status">{error ? failure : pending}</p>}
    <a className="qr-target" href={target} dir="ltr">{target}</a>
  </dialog>
}
