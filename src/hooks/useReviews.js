import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { deleteReview, fetchMyReviews, fetchShopReviews, saveReview } from '../firebase/reviews'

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
