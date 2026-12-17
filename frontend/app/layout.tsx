import { Toaster } from 'sonner'
import { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

export const inter = Inter({
  subsets: ['latin'],
  preload: false
})

export const metadata: Metadata = {
  title: "StudyHub"
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body>
        {children}
        <Toaster
          position='bottom-right'
          id='toastNormal'
          richColors
          closeButton
          visibleToasts={4}
        />
        <Toaster
          position='top-center'
          id='toastConfirm'
          offset={{top: "0"}}
          mobileOffset={{top: "0", left: "0", right: "0"}}
          style={{width: "100%", display: "flex", justifyContent: "center", height: "100%", backgroundColor: "#00000091"}}
        />
      </body>
    </html>
  )
}
