import Footer from './Footer'

// main + footer for every page except the home page (nav lives in layout.tsx)
export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="page">{children}</main>
      <Footer />
    </>
  )
}
