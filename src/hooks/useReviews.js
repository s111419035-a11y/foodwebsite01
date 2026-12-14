import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { deleteReview, fetchAllReviews, fetchMyReviews, fetchShopReviews, saveReview } from '../firebase/reviews'

// 某家店的評論（不用登入也能看）
export function useShopReviews(shopId) {
  const query = useQuery({
    queryKey: ['reviews', shopId],
    queryFn: () => fetchShopReviews(shopId),
    retry: 1,
  })
  const reviews = query.data ?? []
  // 平均星等：全部加起來除以則數，取到小數點一位
  const average = reviews.length
    ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
    : null
  return { ...query, reviews, average }
}

// 人氣排行：把所有評論依店家分組，算出平均星等，取前 limit 名
export function useRanking(limit = 5) {
  const query = useQuery({
    queryKey: ['ranking'],
    queryFn: fetchAllReviews,
    retry: 1,
    staleTime: 60 * 1000, // 一分鐘內回到首頁不用重新讀
  })

  // 分組：{ s001: { shopId, count, sum }, ... }
  const groups = {}
  ;(query.data ?? []).forEach((r) => {
    if (!groups[r.shopId]) groups[r.shopId] = { shopId: r.shopId, count: 0, sum: 0 }
    groups[r.shopId].count += 1
    groups[r.shopId].sum += r.rating
  })

  // 平均星等高的排前面；一樣高的話，評論多的排前面
  const ranking = Object.values(groups)
    .map((g) => ({ ...g, average: Math.round((g.sum / g.count) * 10) / 10 }))
    .sort((a, b) => b.average - a.average || b.count - a.count)
    .slice(0, limit)

  return { ...query, ranking }
}

// 我寫過的評論（Foodprint 頁用）
export function useMyReviews() {
  const uid = useSelector((state) => state.user.current?.uid)
  const query = useQuery({
    queryKey: ['myReviews', uid],
    queryFn: () => fetchMyReviews(uid),
    enabled: !!uid,
    retry: 1,
  })
  return { ...query, reviews: query.data ?? [] }
}

// 新增／修改／刪除評論，完成後重新讀取這家店和我的評論
export function useReviewMutations(shopId) {
  const user = useSelector((state) => state.user.current)
  const queryClient = useQueryClient()
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['reviews', shopId] })
    queryClient.invalidateQueries({ queryKey: ['ranking'] })
    queryClient.invalidateQueries({ queryKey: ['myReviews', user?.uid] })
  }

  const save = useMutation({
    mutationFn: ({ rating, text }) => saveReview(user, shopId, rating, text),
    onSuccess: refresh,
  })
  const remove = useMutation({
    mutationFn: () => deleteReview(user.uid, shopId),
    onSuccess: refresh,
  })
  return { save, remove }
}
