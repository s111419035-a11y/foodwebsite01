import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import {
  addComment,
  createGroup,
  deleteComment,
  deleteGroup,
  fetchComments,
  fetchGroups,
  isExpired,
  toggleJoin,
} from '../firebase/groups'

// 所有進行中的揪團
// refetchInterval：每 30 秒自動重新讀一次，別人加入時不用重新整理也看得到
export function useGroups() {
  const uid = useSelector((state) => state.user.current?.uid)
  const query = useQuery({
    queryKey: ['groups'],
    queryFn: fetchGroups,
    refetchInterval: 30 * 1000,
    retry: 1,
  })
  const all = query.data ?? []

  // 已經結束的揪團：有登入的話順手刪掉（沒登入的人沒有權限刪）
  useEffect(() => {
    if (!uid) return
    all.filter((g) => isExpired(g)).forEach((g) => deleteGroup(g.id).catch(() => {}))
  }, [all, uid])

  return { ...query, groups: all.filter((g) => !isExpired(g)) }
}

// 發起、加入／退出、取消揪團
export function useGroupMutations() {
  const user = useSelector((state) => state.user.current)
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['groups'] })

  return {
    create: useMutation({ mutationFn: (form) => createGroup(user, form), onSuccess: refresh }),
    join: useMutation({ mutationFn: (groupId) => toggleJoin(user, groupId), onSettled: refresh }),
    cancel: useMutation({ mutationFn: (groupId) => deleteGroup(groupId), onSuccess: refresh }),
  }
}

// 某個揪團的留言（展開留言區時才讀）
export function useComments(groupId) {
  const user = useSelector((state) => state.user.current)
  const queryClient = useQueryClient()
  const key = ['comments', groupId]
  const query = useQuery({
    queryKey: key,
    queryFn: () => fetchComments(groupId),
    refetchInterval: 15 * 1000,
    retry: 1,
  })
  const refresh = () => queryClient.invalidateQueries({ queryKey: key })

  return {
    ...query,
    comments: query.data ?? [],
    add: useMutation({ mutationFn: (text) => addComment(user, groupId, text), onSuccess: refresh }),
    remove: useMutation({ mutationFn: (id) => deleteComment(groupId, id), onSuccess: refresh }),
  }
}
