import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { db } from './index'

// 揪團資料
//   groups/{揪團 id}                    一個揪團
//   groups/{揪團 id}/comments/{留言 id}  揪團底下的留言
// 集合時間過了 30 分鐘就算結束，任何登入的人打開揪團頁都會順手把它刪掉（安全規則有允許）

export const EXPIRE_MINUTES = 30

// 把 Firestore 文件轉成方便用的物件（時間轉成 Date）
function toGroup(d) {
  const data = d.data()
  return { id: d.id, ...data, meetAt: data.meetAt.toDate() }
}

// 讀取所有揪團，依集合時間排序
export async function fetchGroups() {
  const snap = await getDocs(collection(db, 'groups'))
  return snap.docs.map(toGroup).sort((a, b) => a.meetAt - b.meetAt)
}

// 這個揪團是否已經結束（集合時間過了 30 分鐘）
export function isExpired(group, now = new Date()) {
  return now - group.meetAt > EXPIRE_MINUTES * 60 * 1000
}

// 只留登入者需要的欄位，避免把 email 存到公開的資料裡
function memberOf(user) {
  return { uid: user.uid, name: user.name ?? '匿名', photo: user.photo ?? null }
}

// 發起揪團：發起人自動成為第一個成員
export function createGroup(user, { shopId, meetAt, maxPeople, note }) {
  return addDoc(collection(db, 'groups'), {
    shopId,
    meetAt: Timestamp.fromDate(meetAt),
    maxPeople,
    note,
    hostUid: user.uid,
    hostName: user.name ?? '匿名',
    members: [memberOf(user)],
    memberUids: [user.uid],
    createdAt: serverTimestamp(),
  })
}

// 加入或退出揪團
// 用 transaction：先讀最新資料再寫入，兩個人同時加入時也不會超過人數上限
export function toggleJoin(user, groupId) {
  const ref = doc(db, 'groups', groupId)
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref)
    if (!snap.exists()) throw new Error('gone') // 揪團已經被取消
    const g = snap.data()
    const joined = g.memberUids.includes(user.uid)

    if (joined) {
      tx.update(ref, {
        members: g.members.filter((m) => m.uid !== user.uid),
        memberUids: g.memberUids.filter((uid) => uid !== user.uid),
      })
    } else {
      if (g.memberUids.length >= g.maxPeople) throw new Error('full') // 人滿了
      tx.update(ref, {
        members: [...g.members, memberOf(user)],
        memberUids: [...g.memberUids, user.uid],
      })
    }
  })
}

// 刪除揪團（發起人取消，或時間過了自動清掉）：先刪留言再刪揪團
export async function deleteGroup(groupId) {
  const comments = await getDocs(collection(db, 'groups', groupId, 'comments'))
  await Promise.all(comments.docs.map((c) => deleteDoc(c.ref)))
  return deleteDoc(doc(db, 'groups', groupId))
}

// 讀某個揪團的留言：舊的在上面
export async function fetchComments(groupId) {
  const snap = await getDocs(collection(db, 'groups', groupId, 'comments'))
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data(), date: d.data().createdAt?.toDate() ?? new Date() }))
    .sort((a, b) => a.date - b.date)
}

// 新增留言
export function addComment(user, groupId, text) {
  return addDoc(collection(db, 'groups', groupId, 'comments'), {
    uid: user.uid,
    name: user.name ?? '匿名',
    text,
    createdAt: serverTimestamp(),
  })
}

// 刪除自己的留言
export function deleteComment(groupId, commentId) {
  return deleteDoc(doc(db, 'groups', groupId, 'comments', commentId))
}
