'use client'

import {useState, type FormEvent} from 'react'
import {useTranslations} from 'next-intl'
import {ArrowUpRight} from 'lucide-react'

export function BookingForm() {
  const t = useTranslations('booking')
  const services = useTranslations('specialties')
  const [prepared, setPrepared] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPrepared(true)
  }

  return <form className="booking-form" onSubmit={handleSubmit}>
    <div className="form-grid">
      <label className="form-field"><span>{t('name')}</span><input name="name" autoComplete="name" placeholder={t('namePlaceholder')} required /></label>
      <label className="form-field"><span>{t('phone')}</span><input name="phone" type="tel" autoComplete="tel" placeholder={t('phonePlaceholder')} required /></label>
      <label className="form-field"><span>{t('service')}</span><select name="service" defaultValue="" required><option value="" disabled>{t('choose')}</option><option value="general">{services('one')}</option><option value="cosmetic">{services('two')}</option><option value="implant">{services('three')}</option></select></label>
      <label className="form-field"><span>{t('doctor')}</span><input name="doctor" placeholder={t('doctorPlaceholder')} /></label>
      <label className="form-field"><span>{t('date')}</span><input name="date" type="date" required /></label>
      <label className="form-field"><span>{t('period')}</span><select name="period" defaultValue="" required><option value="" disabled>{t('periodPlaceholder')}</option><option value="morning">{t('morning')}</option><option value="afternoon">{t('afternoon')}</option><option value="evening">{t('evening')}</option></select></label>
      <label className="form-field form-field-wide"><span>{t('contact')}</span><select name="contact" defaultValue="" required><option value="" disabled>{t('contactPlaceholder')}</option><option value="phone">{t('call')}</option><option value="whatsapp">{t('whatsapp')}</option><option value="email">{t('email')}</option></select></label>
    </div>
    <button className="form-submit" type="submit">{t('submit')} <ArrowUpRight size={17} /></button>
    {prepared && <p className="form-notice" role="status">{t('prepared')}</p>}
  </form>
}
