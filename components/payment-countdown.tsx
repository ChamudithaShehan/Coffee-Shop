'use client'

import { useState, useEffect } from 'react'
import { Clock } from 'lucide-react'

interface PaymentCountdownProps {
  dueDate: Date
}

export function PaymentCountdown({ dueDate }: PaymentCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number
    hours: number
    minutes: number
    seconds: number
  } | null>(null)

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date()
      const due = new Date(dueDate)
      const difference = due.getTime() - now.getTime()

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24))
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((difference % (1000 * 60)) / 1000)

        setTimeLeft({ days, hours, minutes, seconds })
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
      }
    }

    calculateTimeLeft()
    const interval = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(interval)
  }, [dueDate])

  if (!timeLeft) {
    return null
  }

  const isUrgent = timeLeft.days < 3

  return (
    <div className={`p-4 rounded-lg border-2 ${
      isUrgent 
        ? 'bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-800' 
        : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-300 dark:border-yellow-800'
    }`}>
      <div className="flex items-center gap-2 mb-2">
        <Clock className={`h-5 w-5 ${isUrgent ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'}`} />
        <h3 className={`font-semibold ${isUrgent ? 'text-red-900 dark:text-red-200' : 'text-yellow-900 dark:text-yellow-200'}`}>
          Payment Due In:
        </h3>
      </div>
      <div className="flex items-center gap-4 text-center">
        {timeLeft.days > 0 && (
          <div>
            <div className={`text-2xl font-bold ${isUrgent ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
              {timeLeft.days}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Days</div>
          </div>
        )}
        <div>
          <div className={`text-2xl font-bold ${isUrgent ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
            {String(timeLeft.hours).padStart(2, '0')}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Hours</div>
        </div>
        <div>
          <div className={`text-2xl font-bold ${isUrgent ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
            {String(timeLeft.minutes).padStart(2, '0')}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Minutes</div>
        </div>
        <div>
          <div className={`text-2xl font-bold ${isUrgent ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
            {String(timeLeft.seconds).padStart(2, '0')}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Seconds</div>
        </div>
      </div>
      <p className={`text-xs mt-2 ${isUrgent ? 'text-red-700 dark:text-red-300' : 'text-yellow-700 dark:text-yellow-300'}`}>
        Due Date: {new Date(dueDate).toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}
      </p>
    </div>
  )
}

