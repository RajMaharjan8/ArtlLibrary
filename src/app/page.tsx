import { getSite, lines } from './cms'
import Portfolio from './Portfolio'
import ClientFeature from './ClientFeature'
import Footer from './Footer'

export default async function Page() {
  const { settings, home, works, clips, faqs } = await getSite()
  return (
    <>
      <Portfolio
        settings={settings} home={home} works={works} clips={clips} faqs={faqs}
        stages={lines(settings.stageNames)} feature={<ClientFeature />}
      />
      <Footer />
    </>
  )
}
