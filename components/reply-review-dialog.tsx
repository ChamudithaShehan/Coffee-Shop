'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'

interface ReplyReviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  storeSlug: string
  reviewId: string
  productName: string
}

export function ReplyReviewDialog({
  open,
  onOpenChange,
  storeSlug,
  reviewId,
  productName,
}: ReplyReviewDialogProps) {
  const [reply, setReply] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!reply.trim()) {
      setError('Please enter a reply')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`/api/${storeSlug}/reviews/${reviewId}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reply: reply.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit reply')
      }

      // Reset form and close dialog
      setReply('')
      onOpenChange(false)
      // Refresh the page to show the new reply
      window.location.reload()
    } catch (error: any) {
      setError(error.message || 'Failed to submit reply. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] dark:bg-black dark:border-gray-800">
        <DialogHeader>
          <DialogTitle className="dark:text-white">Reply to Review</DialogTitle>
          <DialogDescription className="dark:text-gray-400">
            Reply to customer review for: <span className="font-semibold">{productName}</span>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded text-sm">
                {error}
              </div>
            )}
            <div>
              <Label htmlFor="reply" className="dark:text-gray-300">
                Your Reply
              </Label>
              <Textarea
                id="reply"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Thank you for your review..."
                className="dark:bg-black dark:border-gray-800 dark:text-white min-h-[120px] mt-2"
                maxLength={1000}
                disabled={loading}
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {reply.length}/1000 characters
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !reply.trim()}
              style={{ backgroundColor: '#3b82f6', color: 'white' }}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Reply'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

