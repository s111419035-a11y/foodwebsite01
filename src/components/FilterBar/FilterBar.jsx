import { useDispatch, useSelector } from 'react-redux'
import { setArea, setCategory, toggleTag } from '../../store/filterSlice'
import { shopTags } from '../../utils/shopTags'
import { areaNames, categoryNames } from '../../data/shops'
import styles from './FilterBar.module.css'

const categoryOptions = [['all', '全部'], ...Object.entries(categoryNames)]
const areaOptions = [['all', '全部區域'], ...Object.entries(areaNames)]

// 分類與區域篩選按鈕：狀態存在 Redux，首頁點區域進來也會自動套用
export default function FilterBar({ count }) {
  const dispatch = useDispatch()
  const { category, area, tags } = useSelector((state) => state.filter)

  return (
    <div className={styles.bar}>
      <div className={styles.row} role="group" aria-label="分類">
        {categoryOptions.map(([id, name]) => (
          <button
            key={id}
            type="button"
            aria-pressed={category === id}
            className={`${styles.chip} ${category === id ? styles.on : ''}`}
            onClick={() => dispatch(setCategory(id))}
          >
            {id !== 'all' && <span className={`${styles.dot} ${styles[id]}`} aria-hidden="true" />}
            {name}
          </button>
        ))}
      </div>

      <div className={styles.row} role="group" aria-label="區域">
        {areaOptions.map(([id, name]) => (
          <button
            key={id}
            type="button"
            aria-pressed={area === id}
            className={`${styles.chip} ${styles.small} ${area === id ? styles.on : ''}`}
            onClick={() => dispatch(setArea(id))}
          >
            {name}
          </button>
        ))}
      </div>

      {/* 學生專屬標籤：可以同時選好幾個，店家要全部符合才會顯示 */}
      <div className={styles.row} role="group" aria-label="學生專屬標籤">
        {shopTags.map((tag) => (
          <button
            key={tag.id}
            type="button"
            aria-pressed={tags.includes(tag.id)}
            className={`${styles.chip} ${styles.small} ${styles.tag} ${tags.includes(tag.id) ? styles.tagOn : ''}`}
            onClick={() => dispatch(toggleTag(tag.id))}
          >
            {tags.includes(tag.id) && <span aria-hidden="true">✓</span>}
            {tag.name}
          </button>
        ))}
      </div>

      {/* 系統狀態能見度：讓使用者知道篩選後剩幾家 */}
      <p className={styles.count} aria-live="polite">
        共 {count} 家
      </p>
    </div>
  )
}
