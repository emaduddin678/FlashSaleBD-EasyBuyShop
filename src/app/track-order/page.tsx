import { Suspense } from "react"
import OrderTrackingPage from "../../components/pages/OrderTrackingPage"

export default function Page() {
  return (
    <Suspense fallback={null}>
      <OrderTrackingPage />
    </Suspense>
  )
}
