import { useState } from 'react'
import { useSelector } from 'react-redux'
import { AnimatePresence, motion } from 'framer-motion'
import LoginButton from '../../components/LoginButton/LoginButton'
import GroupForm from '../../components/GroupForm/GroupForm'
import GroupCard from '../../components/GroupCard/GroupCard'
import { useGroupMutations, useGroups } from '../../hooks/useGroups'
import { EXPIRE_MINUTES } from '../../firebase/groups'
import styles from './Together.module.css'

// 把錯誤翻成看得懂的話
function errorText(error) {
  if (error?.message === 'full') return '這團人滿了'
  if (error?.message === 'gone') return '這個揪團已經被取消了'
  return '操作失敗，請確認網路後再試一次'
}

// 揪團頁：進行中的揪團、發起揪團、加入／退出、留言
export default function Together() {
  const user = useSelector((state) => state.user.current)
  const { groups, isLoading, isError } = useGroups()
  const { create, join, cancel } = useGroupMutations()
  const [showForm, setShowForm] = useState(false)
  const [tab, setTab] = useState('all') // all 全部 | mine 我參加的

  const list = tab === 'mine' && user ? groups.filter((g) => g.memberUids.includes(user.uid)) : groups

  const handleCreate = (form) => {
    create.mutate(form, { onSuccess: () => setShowForm(false) })
  }

  const actionError = join.isError ? join.error : cancel.isError ? cancel.error : null

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>揪團</h1>
          <p className={styles.sub}>找人一起吃！集合時間過了 {EXPIRE_MINUTES} 分鐘，揪團會自動消失</p>
        </div>
        {user && !showForm && (
          <motion.button
            type="button"
            className={styles.newBtn}
            onClick={() => setShowForm(true)}
            whileTap={{ scale: 0.95 }}
          >
            ＋ 發起揪團
          </motion.button>
        )}
      </header>

      {!user && (
        <div className={styles.loginBox}>
          <p>登入後就可以發起或加入揪團</p>
          <LoginButton variant="primary" />
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <GroupForm
            key="form"
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
            submitting={create.isPending}
            error={create.isError ? '發起失敗，請確認網路後再試一次' : ''}
          />
        )}
      </AnimatePresence>

      {user && (
        <div className={styles.tabs} role="tablist">
          {[
            ['all', '全部揪團'],
            ['mine', '我參加的'],
          ].map(([id, name]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`${styles.tab} ${tab === id ? styles.on : ''}`}
              onClick={() => setTab(id)}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {actionError && (
        <p className={styles.error} role="alert">
          {errorText(actionError)}
        </p>
      )}

      {isLoading && <p className={styles.hint}>讀取揪團中…</p>}
      {isError && <p className={styles.hint}>揪團讀取失敗，請重新整理再試一次</p>}
      {!isLoading && !isError && list.length === 0 && (
        <p className={styles.empty}>
          {tab === 'mine' ? '你還沒有參加任何揪團' : '目前沒有進行中的揪團，來當第一個發起的人吧！'}
        </p>
      )}

      <motion.ul layout className={styles.list}>
        <AnimatePresence initial={false}>
          {list.map((g) => (
            <GroupCard
              key={g.id}
              group={g}
              busy={join.isPending || cancel.isPending}
              onToggleJoin={(id) => join.mutate(id)}
              onCancel={(id) => cancel.mutate(id)}
            />
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  )
}
