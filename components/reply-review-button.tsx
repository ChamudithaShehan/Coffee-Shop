'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { MessageSquare } from 'lucide-react'
import { ReplyReviewDialog } from './reply-review-dialog'

interface ReplyReviewButtonProps {
  storeSlug: string
  reviewId: string
  productName: string
}

export function ReplyReviewButton({
  storeSlug,
  reviewId,
  productName,
}: ReplyReviewButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-2"
      >
        <MessageSquare className="h-4 w-4" />
        Reply to Review
      </Button>
      <ReplyReviewDialog
        open={open}
        onOpenChange={setOpen}
        storeSlug={storeSlug}
        reviewId={reviewId}
        productName={productName}
      />
    </>
  )
}

