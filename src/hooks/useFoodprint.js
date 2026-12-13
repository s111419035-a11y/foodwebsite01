import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import {
  addCheckin,
  addFavorite,
  fetchCheckins,
  fetchFavorites,
  removeFavorite,
} from '../firebase/foodprint'

// 用 react-query 管理 Firestore 的資料（後端狀態）
// queryKey 像是資料的名字：['favorites', uid] 代表「這個人的收藏」
// 沒登入時 enabled 是 false，就不會去讀資料庫

// 讀收藏
export function useFavorites() {
  const uid = useSelector((state) => state.user.current?.uid)
  const query = useQuery({
    queryKey: ['favorites', uid],
    queryFn: () => fetchFavorites(uid),
    enabled: !!uid,
    retry: 1, // 失敗只重試一次，才不會一直顯示「讀取中」
  })
  return { ...query, favorites: query.data ?? [] }
}

// 收藏／取消收藏（樂觀更新：先把愛心變色，再慢慢存進資料庫，失敗就變回來）
export function useToggleFavorite() {
  const uid = useSelector((state) => state.user.current?.uid)
  const queryClient = useQueryClient()
  const key = ['favorites', uid]

  return useMutation({
    mutationFn: ({ shopId, isFavorite }) =>
      isFavorite ? removeFavorite(uid, shopId) : addFavorite(uid, shopId),

    // 送出前：先改畫面上的資料
    onMutate: async ({ shopId, isFavorite }) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData(key) ?? []
      queryClient.setQueryData(
        key,
        isFavorite ? previous.filter((id) => id !== shopId) : [...previous, shopId],
      )
      return { previous }
    },

    // 失敗：把剛剛改的畫面還原
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(key, context.previous)
    },

    // 不管成功失敗，最後都重新讀一次資料庫，確保畫面和資料庫一致
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}

// 讀打卡紀錄
export function useCheckins() {
  const uid = useSelector((state) => state.user.current?.uid)
  const query = useQuery({
    queryKey: ['checkins', uid],
    queryFn: () => fetchCheckins(uid),
    enabled: !!uid,
    retry: 1, // 失敗只重試一次，才不會一直顯示「讀取中」
  })
  return { ...query, checkins: query.data ?? [] }
}

// 打卡
export function useAddCheckin() {
  const uid = useSelector((state) => state.user.current?.uid)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (shopId) => addCheckin(uid, shopId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['checkins', uid] }),
  })
}
