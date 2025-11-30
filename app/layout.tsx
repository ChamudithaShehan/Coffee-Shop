import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import './globals.css'
import { SuppressConsoleErrors } from '@/components/suppress-console-errors'

const poppins = Poppins({ 
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Brew & Bean Coffee Co.',
  description: 'Premium Coffee & Artisan Pastries',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${poppins.variable} font-sans antialiased`}>
        <SuppressConsoleErrors />
        {children}
      </body>
    </html>
  )
}

