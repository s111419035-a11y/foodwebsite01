import { useState } from 'react'
import { motion } from 'framer-motion'
import { shops, areaNames } from '../../data/shops'
import styles from './GroupForm.module.css'

// 把 Date 轉成 <input type="datetime-local"> 要的格式：2026-12-15T12:30
function toInputValue(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`
}

// 預設集合時間：一小時後的整點或半點
function defaultTime() {
  const d = new Date(Date.now() + 60 * 60 * 1000)
  d.setMinutes(d.getMinutes() < 30 ? 30 : 60, 0, 0)
  return d
}

// 店家依區域分組，下拉選單用 <optgroup> 比較好找
const shopsByArea = Object.entries(areaNames).map(([areaId, name]) => ({
  name,
  shops: shops.filter((s) => s.area === areaId).sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant')),
}))

const NOTE_MAX = 100

// 發起揪團的表單
export default function GroupForm({ onSubmit, onCancel, submitting, error }) {
  const [shopId, setShopId] = useState('')
  const [time, setTime] = useState(toInputValue(defaultTime()))
  const [maxPeople, setMaxPeople] = useState(4)
  const [note, setNote] = useState('')
  const [formError, setFormError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const meetAt = new Date(time)
    // 預防錯誤：送出前先檢查，用看得懂的話告訴使用者哪裡要改
    if (!shopId) return setFormError('請選擇要去哪一家店')
    if (Number.isNaN(meetAt.getTime())) return setFormError('請選擇集合時間')
    if (meetAt < new Date()) return setFormError('集合時間不能比現在早')
    setFormError('')
    onSubmit({ shopId, meetAt, maxPeople, note: note.trim() })
  }

  return (
    <motion.form
      className={styles.form}
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
    >
      <h2>發起揪團</h2>

      <label className={styles.field}>
        <span>要去哪一家？</span>
        <select value={shopId} onChange={(e) => setShopId(e.target.value)}>
          <option value="">請選擇店家</option>
          {shopsByArea.map((area) => (
            <optgroup key={area.name} label={area.name}>
              {area.shops.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      <div className={styles.row}>
        <label className={styles.field}>
          <span>集合時間</span>
          <input
            type="datetime-local"
            value={time}
            min={toInputValue(new Date())}
            onChange={(e) => setTime(e.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span>人數上限（含自己）</span>
          <select value={maxPeople} onChange={(e) => setMaxPeople(Number(e.target.value))}>
            {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <option key={n} value={n}>
                {n} 人
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className={styles.field}>
        <span>備註（選填）</span>
        <input
          type="text"
          value={note}
          maxLength={NOTE_MAX}
          placeholder="例如：在校門口集合、想吃辣的來"
          onChange={(e) => setNote(e.target.value)}
        />
      </label>

      {(formError || error) && (
        <p className={styles.error} role="alert">
          {formError || error}
        </p>
      )}

      <div className={styles.buttons}>
        <button type="button" className={styles.secondary} onClick={onCancel}>
          取消
        </button>
        <button type="submit" className={styles.primary} disabled={submitting}>
          {submitting ? '發起中…' : '發起揪團'}
        </button>
      </div>
    </motion.form>
  )
}
