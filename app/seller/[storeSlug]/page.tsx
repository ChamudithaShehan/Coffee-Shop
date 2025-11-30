import { redirect } from 'next/navigation'

export default function SellerDashboardRedirect({
  params,
}: {
  params: { storeSlug: string }
}) {
  redirect(`/seller/${params.storeSlug}/overview`)
}







