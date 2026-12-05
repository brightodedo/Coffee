import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { BarChart, Bar, Cell, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import './App.css'

type MonthResult = { month?: string; year?: number; count?: number }
type DrinkResult = { drink?: string | null; count?: number }
type DunkinOrder = {
  orderLocation?: string
  order?: string
  orderSize?: string
  drinkTemperature?: string
  orderDate?: string
}

type ApiSummary = {
  count: number
  withoutBright: number
  brightCount: number
  month?: MonthResult
  monthBars: Array<{ month: string; count: number }>
  favorite?: DrinkResult
  drinks: Array<{ drink: string; count: number }>
  locations: Array<{ location: string; count: number }>
  hotCold?: { result: string; hot: number; cold: number; total?: number; hotPercentage?: number }
  sizes: Array<{ size: string; count: number }>
  specialCount: number
  specials: Array<{ drink: string; count: number }>
  earliest?: { value?: string | null; timestamp?: string | null }
  latest?: { value?: string | null; timestamp?: string | null }
  names: Array<{ name: string; count: number }>
  oddName?: { name?: string | null; count?: number }
  starbucks: Array<{ location: string; count: number }>
}

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')
const emptySummary: ApiSummary = {
  count: 0,
  withoutBright: 0,
  brightCount: 0,
  monthBars: [],
  drinks: [],
  locations: [],
  sizes: [],
  specialCount: 0,
  specials: [],
  names: [],
  starbucks: [],
}

function number(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function createRandomBarDelays(length: number): number[] {
  const shuffledIndices = Array.from({ length }, (_, index) => index)
  for (let index = shuffledIndices.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const currentIndex = shuffledIndices[index]
    shuffledIndices[index] = shuffledIndices[swapIndex]
    shuffledIndices[swapIndex] = currentIndex
  }

  const delays = Array<number>(length).fill(0)
  shuffledIndices.forEach((barIndex, order) => {
    delays[barIndex] = order * 0.18
  })
  return delays
}

function useCountUp(sectionRef: RefObject<HTMLElement | null>, target: number, loading: boolean) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    if (loading || !section) return

    let animationFrame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return

      observer.disconnect()
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setCount(target)
        return
      }

      const duration = 1400
      const startTime = performance.now()
      const animate = (time: number) => {
        const progress = Math.min((time - startTime) / duration, 1)
        const easedProgress = 1 - (1 - progress) ** 3
        setCount(Math.round(target * easedProgress))
        if (progress < 1) animationFrame = window.requestAnimationFrame(animate)
      }

      animationFrame = window.requestAnimationFrame(animate)
    }, { threshold: 0.35 })

    observer.observe(section)
    return () => {
      observer.disconnect()
      window.cancelAnimationFrame(animationFrame)
    }
  }, [loading, sectionRef, target])

  return count
}

function App() {
  const [scrollY, setScrollY] = useState(0)
  const [summary, setSummary] = useState<ApiSummary>(emptySummary)
  const [loading, setLoading] = useState(true)
  const brightCountSection = useRef<HTMLElement>(null)
  const monthScreenSection = useRef<HTMLElement>(null)
  const drinkScreenSection = useRef<HTMLElement>(null)
  const locationScreenSection = useRef<HTMLElement>(null)
  const temperatureScreenSection = useRef<HTMLElement>(null)
  const sizeScreenSection = useRef<HTMLElement>(null)
  const specialScreenSection = useRef<HTMLElement>(null)
  const timingScreenSection = useRef<HTMLElement>(null)
  const nameScreenSection = useRef<HTMLElement>(null)
  const starbucksScreenSection = useRef<HTMLElement>(null)
  const dunkinScreenSection = useRef<HTMLElement>(null)
  const [monthScreenVisible, setMonthScreenVisible] = useState(false)
  const [monthBarDelays, setMonthBarDelays] = useState<number[]>([])
  const [drinkScreenVisible, setDrinkScreenVisible] = useState(false)
  const [locationScreenVisible, setLocationScreenVisible] = useState(false)
  const [locationCounts, setLocationCounts] = useState<number[]>([])
  const [temperatureScreenVisible, setTemperatureScreenVisible] = useState(false)
  const [sizeScreenVisible, setSizeScreenVisible] = useState(false)
  const [specialScreenVisible, setSpecialScreenVisible] = useState(false)
  const [timingScreenVisible, setTimingScreenVisible] = useState(false)
  const [nameScreenVisible, setNameScreenVisible] = useState(false)
  const [starbucksScreenVisible, setStarbucksScreenVisible] = useState(false)
  const [dunkinScreenVisible, setDunkinScreenVisible] = useState(false)
  const [dunkinOrder, setDunkinOrder] = useState<DunkinOrder | null>(null)
  const animatedBrightCount = useCountUp(brightCountSection, summary.brightCount, loading)
  const monthBarCount = summary.monthBars.length

  useEffect(() => {
    const section = monthScreenSection.current
    if (!section) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || loading || monthBarCount === 0) return
      setMonthBarDelays(createRandomBarDelays(monthBarCount))
      setMonthScreenVisible(true)
      observer.disconnect()
    }, { threshold: 0.3 })

    observer.observe(section)
    return () => observer.disconnect()
  }, [loading, monthBarCount])

  useEffect(() => {
    const section = drinkScreenSection.current
    if (!section) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setDrinkScreenVisible(true)
      observer.disconnect()
    }, { threshold: 0.3 })

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const section = locationScreenSection.current
    if (!section) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setLocationScreenVisible(true)
      observer.disconnect()
    }, { threshold: 0.3 })

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const section = temperatureScreenSection.current
    if (!section) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || loading) return
      setTemperatureScreenVisible(true)
      observer.disconnect()
    }, { threshold: 0.3 })

    observer.observe(section)
    return () => observer.disconnect()
  }, [loading])

  useEffect(() => {
    if (!locationScreenVisible || loading || summary.locations.length === 0) return

    const targets = summary.locations.slice(0, 5).map((item) => number(item.count))
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reducedMotion ? 0 : 1200
    const startTime = performance.now()
    let animationFrame = 0

    const animate = (time: number) => {
      const progress = duration ? Math.min((time - startTime) / duration, 1) : 1
      const easedProgress = 1 - (1 - progress) ** 3
      setLocationCounts(targets.map((target) => Math.round(target * easedProgress)))
      if (progress < 1) animationFrame = window.requestAnimationFrame(animate)
    }

    animationFrame = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(animationFrame)
  }, [locationScreenVisible, loading, summary.locations])

  useEffect(() => {
    const section = sizeScreenSection.current
    if (!section) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setSizeScreenVisible(true)
      observer.disconnect()
    }, { threshold: 0.3 })

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const section = nameScreenSection.current
    if (!section) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setNameScreenVisible(true)
      observer.disconnect()
    }, { threshold: 0.3 })

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const section = starbucksScreenSection.current
    if (!section) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setStarbucksScreenVisible(true)
      observer.disconnect()
    }, { threshold: 0.3 })

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const section = dunkinScreenSection.current
    if (!section) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setDunkinScreenVisible(true)
      observer.disconnect()
    }, { threshold: 0.3 })

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const section = timingScreenSection.current
    if (!section) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setTimingScreenVisible(true)
      observer.disconnect()
    }, { threshold: 0.3 })

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const section = specialScreenSection.current
    if (!section) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setSpecialScreenVisible(true)
      observer.disconnect()
    }, { threshold: 0.3 })

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const setViewportHeight = () => {
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`)
    }

    setViewportHeight()
    window.addEventListener('resize', setViewportHeight)

    const handleScroll = () => {
      setScrollY(window.scrollY)
      const countPage = document.querySelector<HTMLElement>('.count-screen')
      if (!countPage) return

      const rect = countPage.getBoundingClientRect()
      if (rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.25) {
        countPage.classList.add('is-visible')

        if (!countPage.dataset.swapScheduled) {
          countPage.dataset.swapScheduled = 'true'
          window.setTimeout(() => {
            countPage.classList.add('is-changed')
          }, 1900)
        }
      }
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    const fetchData = async () => {
      try {
        const paths = [
          '/rhea',
          '/rhea/numberOfCoffee',
          '/rhea/numberCoffeeWithBright',
          '/rhea/numberCoffeeWithoutBright',
          '/rhea/mostCoffeeMonth',
          '/rhea/favoriteDrink',
          '/rhea/drinkTally',
          '/rhea/locationMode',
          '/rhea/hotOrCold',
          '/rhea/topDrinkSizes',
          '/rhea/numberOfSpecial',
          '/rhea/specialsRank',
          '/rhea/earliestCoffee',
          '/rhea/latestCoffee',
          '/rhea/orderNameTally',
          '/rhea/oddOrderName',
          '/rhea/starbucksLocations',
        ]

        const responses = await Promise.all(paths.map((path) => fetch(`${apiBaseUrl}${path}`).then((response) => response.json())))
        const [allData, totalData, brightData, withoutData, monthData, favoriteData, drinkData, locationData, hotColdData, sizeData, specialData, specialsRankData, earliestData, latestData, nameData, oddNameData, starbucksData] = responses

        const rawRecords: unknown = allData?.drecords
        const parsedRecords: unknown = typeof rawRecords === 'string' ? JSON.parse(rawRecords) : rawRecords
        const rows = Array.isArray(parsedRecords) ? parsedRecords : []
        const monthMap = new Map<string, number>()

        rows.forEach((value: unknown) => {
          if (!isRecord(value)) return
          const rawDate = value['Order date'] ?? value['order date']
          if (!rawDate) return
          const parsed = new Date(String(rawDate))
          if (Number.isNaN(parsed.getTime())) return
          const month = monthNames[parsed.getMonth()]
          monthMap.set(month, (monthMap.get(month) ?? 0) + 1)
        })

        setSummary({
          count: number(totalData?.count),
          brightCount: number(brightData?.count),
          withoutBright: number(withoutData?.count),
          month: monthData?.result,
          monthBars: monthNames.map((month) => ({ month: month.slice(0, 3), count: monthMap.get(month) ?? 0 })),
          favorite: favoriteData?.result,
          drinks: Array.isArray(drinkData?.tally) ? drinkData.tally.slice(0, 5) : [],
          locations: Array.isArray(locationData?.topLocations) ? locationData.topLocations : [],
          hotCold: hotColdData?.result,
          sizes: Array.isArray(sizeData?.sizes) ? sizeData.sizes : [],
          specialCount: number(specialData?.count),
          specials: Array.isArray(specialsRankData?.specials) ? specialsRankData.specials.slice(0, 7) : [],
          earliest: earliestData?.result,
          latest: latestData?.result,
          names: Array.isArray(nameData?.tally) ? nameData.tally.slice(0, 7) : [],
          oddName: oddNameData?.result,
          starbucks: Array.isArray(starbucksData?.starbucksLocations) ? starbucksData.starbucksLocations : [],
        })

        try {
          const dunkinResponse = await fetch(`${apiBaseUrl}/rhea/dunkinDonuts`)
          if (!dunkinResponse.ok) throw new Error(`Dunkin endpoint returned ${dunkinResponse.status}`)
          const dunkinData: unknown = await dunkinResponse.json()
          if (!isRecord(dunkinData) || !isRecord(dunkinData.result)) throw new Error('Dunkin endpoint returned an invalid response')
          const dunkinResult = dunkinData.result
          setDunkinOrder({
            orderLocation: typeof dunkinResult['Order Location'] === 'string' ? dunkinResult['Order Location'] : undefined,
            order: typeof dunkinResult.Order === 'string' ? dunkinResult.Order : undefined,
            orderSize: typeof dunkinResult['Order size'] === 'string' ? dunkinResult['Order size'] : undefined,
            drinkTemperature: typeof dunkinResult['Drink Temperature'] === 'string' ? dunkinResult['Drink Temperature'] : undefined,
            orderDate: typeof dunkinResult['Order date'] === 'string' ? dunkinResult['Order date'] : undefined,
          })
        } catch (error) {
          console.error('Failed to load Dunkin order:', error)
        }
      } catch (error) {
        console.error('Failed to load coffee analytics:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', setViewportHeight)
    }
  }, [])

  const motion = {
    ['--parallax' as string]: `${scrollY * 0.22}px`,
    ['--drift' as string]: `${scrollY * -0.14}px`,
  }

  const monthChartData = useMemo(() => summary.monthBars, [summary.monthBars])
  const topMonth = summary.month?.month ?? '—'
  const topMonthCount = number(summary.month?.count)
  const favoriteDrink = summary.favorite?.drink || '—'
  const topLocations = summary.locations.slice(0, 5)
  const largestLocationCount = Math.max(1, ...topLocations.map((item) => number(item.count)))
  const locationAmountTiers = [...new Set(topLocations.map((item) => number(item.count)))].sort((a, b) => b - a)
  const largestDrinkSizeCount = Math.max(1, ...summary.sizes.map((item) => number(item.count)))
  const largestSpecialCount = Math.max(1, ...summary.specials.map((item) => number(item.count)))
  const largestNameCount = Math.max(1, ...summary.names.map((item) => number(item.count)))
  const meanNameCount = summary.names.length
    ? summary.names.reduce((total, item) => total + number(item.count), 0) / summary.names.length
    : 0
  const meanNameBarHeight = (meanNameCount / largestNameCount) * 100
  const mostUsedName = summary.names[0]?.name ?? '—'
  const topStarbucks = summary.starbucks.slice(0, 5)
  const largestStarbucksCount = Math.max(1, ...topStarbucks.map((item) => number(item.count)))
  const starbucksCountTiers = [...new Set(topStarbucks.map((item) => number(item.count)))].sort((a, b) => b - a)
  const starbucksBubblePositions = topStarbucks.map((_, index) => ({
    x: topStarbucks.length === 1 ? 50 : 12 + (index / (topStarbucks.length - 1)) * 76,
    y: index % 2 === 0 ? 34 : 66,
  }))
  const starbucksRoute = starbucksBubblePositions.map(({ x, y }) => `${x},${y}`).join(' ')
  const hot = number(summary.hotCold?.hot)
  const cold = number(summary.hotCold?.cold)
  const temperatureTotal = hot + cold
  const reportedHotPercentage = summary.hotCold?.hotPercentage
  const temperaturePosition = typeof reportedHotPercentage === 'number' && Number.isFinite(reportedHotPercentage)
    ? Math.min(100, Math.max(0, reportedHotPercentage))
    : temperatureTotal
      ? (hot / temperatureTotal) * 100
      : summary.hotCold?.result === 'hot'
        ? 100
        : summary.hotCold?.result === 'cold'
          ? 0
          : 50

  const dateTimeLabel = (result?: { value?: string | null; timestamp?: string | null }) => {
    const value = result?.value ?? result?.timestamp
    if (!value) return '—'
    const date = new Date(String(value))
    return Number.isNaN(date.getTime())
      ? String(value)
      : date.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  }
  const dunkinDate = dunkinOrder?.orderDate
  const dunkinDateLabel = dunkinDate
    ? Number.isNaN(new Date(dunkinDate).getTime())
      ? dunkinDate
      : new Date(dunkinDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : '—'

  return (
    <div className="app-shell" style={motion}>
      <main className="story">
        <section className="screen hero-screen" aria-label="Rhea's coffee wrapped">
          <div className="hero-bean" aria-hidden="true">
            <img src="/coffee-beans.jpg" alt="" />
          </div>
          <h1>Rhea’s coffee 26 wrapped.</h1>
        </section>

        <section className="screen count-screen" aria-label="Total coffees this year">
          <p className="count-sentence count-sentence-count">
            <span>This year you got</span>
            <strong>{loading ? '—' : summary.count.toLocaleString()}</strong>
            <span>coffee</span>
          </p>
          <p className="count-sentence count-sentence-final">
            That’s a lot of coffee
          </p>
        </section>

        <section ref={brightCountSection} className="screen bright-count-screen" aria-label="Coffee orders with Bright">
          <p className="bright-count-sentence">
            <span>That’s</span>
            <strong>{loading ? '—' : animatedBrightCount.toLocaleString()}</strong>
            <span>no. of coffee <b aria-hidden="true">☕</b> with Bright</span>
          </p>
        </section>

        <section ref={monthScreenSection} className={`screen data-screen month-screen${monthScreenVisible ? ' is-visible' : ''}`}>
          <h2>{loading ? 'Finding your peak…' : `${topMonth} was your most caffeinated month 📈`}</h2>
          <div className="month-stat"><strong>{loading ? '—' : topMonthCount.toLocaleString()}</strong><span>orders</span></div>
          <div className="chart-card" aria-label="Monthly coffee distribution">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthChartData} margin={{ top: 18, right: 4, left: 4, bottom: 0 }}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#DDBB91', fontSize: 9 }} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,.035)' }} contentStyle={{ background: '#241710', border: '1px solid rgba(255,255,255,.08)', borderRadius: 12, color: '#fff' }} />
                <Bar dataKey="count" radius={[8, 8, 2, 2]} fill="#E1A45E" isAnimationActive={false}>
                  {monthChartData.map((item, index) => (
                    <Cell
                      className="month-bar-cell"
                      key={item.month}
                      style={{ animationDelay: `${monthBarDelays[index] ?? 0}s` }}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section ref={drinkScreenSection} className={`screen data-screen drink-screen${drinkScreenVisible ? ' is-visible' : ''}`}>
          <h3>
            {loading ? 'Finding your favorite drink…' : <><span className="drink-reveal drink-reveal-first">{favoriteDrink}</span> had you locked in at work.</>}
            {' '}You ordered <span className={loading ? undefined : 'drink-reveal drink-reveal-second'}>{loading ? '—' : favoriteDrink}</span>,{' '}
            <strong className={loading ? undefined : 'drink-reveal drink-reveal-amount'}>{loading ? '—' : number(summary.favorite?.count).toLocaleString()}</strong> times at Amazon.
          </h3>
          <ol className="drink-rank-list">
            {summary.drinks.map((item, index) => (
              <li
                className={`drink-rank drink-rank-${index + 1}`}
                key={item.drink}
                style={{ animationDelay: `${index * 0.12}s` }}
              >
                <span className="drink-rank-number">{index + 1}.</span>
                <strong>{item.drink}</strong>
              </li>
            ))}
          </ol>
        </section>

        <section ref={locationScreenSection} className={`screen data-screen location-screen${locationScreenVisible ? ' is-visible' : ''}`}>
          <h2>{loading ? 'Finding your coffee spots…' : 'Your Amazon coffee in a map.'}</h2>
          <ol className="location-bubbles" aria-label="Top five coffee locations">
            {topLocations.map((item, index) => {
              const count = number(item.count)
              const size = Math.round(72 + 112 * Math.sqrt(Math.max(count, 0) / largestLocationCount))
              const colorTier = locationAmountTiers.indexOf(count) + 1
              return (
                <li
                  className={`location-bubble location-bubble-tier-${colorTier}`}
                  key={item.location}
                  style={{ width: `${size}px`, height: `${size}px` }}
                  aria-label={`${item.location}, ${count}`}
                >
                  <span className="location-bubble-copy">
                    <strong>{item.location}</strong>
                    <small>{locationCounts[index] ?? 0}</small>
                  </span>
                </li>
              )
            })}
          </ol>
        </section>

        <section
          ref={temperatureScreenSection}
          className={`screen data-screen temperature-screen${temperatureScreenVisible ? ' is-visible' : ''}`}
        >
          <h2>This year you were feeling</h2>
          <div className="temperature-slider">
            <div className="temperature-labels" aria-hidden="true">
              <span>Cold</span>
              <span>Hot</span>
            </div>
            <div
              className="temperature-track"
              role="meter"
              aria-label="Coffee temperature preference"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={temperaturePosition}
              aria-valuetext={`${temperaturePosition.toFixed(2)}% toward hot`}
              style={{ '--temperature-position': `${temperaturePosition}%` } as CSSProperties}
            >
              <span className="temperature-marker" />
            </div>
          </div>
        </section>

        <section ref={sizeScreenSection} className={`screen data-screen size-screen${sizeScreenVisible ? ' is-visible' : ''}`}>
          <h2>Your perfect pour</h2>
          <div className="size-chart" role="list" aria-label="Drink sizes by order count">
            {summary.sizes.map((item) => {
              const count = number(item.count)
              const barWidth = count ? Math.max((count / largestDrinkSizeCount) * 100, 1) : 0
              return (
                <div className="size-chart-row" role="listitem" key={item.size}>
                  <span className="size-chart-label">{item.size}</span>
                  <div
                    className="size-chart-track"
                    role="meter"
                    aria-label={`${item.size} orders`}
                    aria-valuemin={0}
                    aria-valuemax={largestDrinkSizeCount}
                    aria-valuenow={count}
                  >
                    <span className="size-chart-fill" style={{ width: `${barWidth}%` }} />
                  </div>
                  <strong className="size-chart-count">{count}</strong>
                </div>
              )
            })}
          </div>
        </section>

        <section ref={specialScreenSection} className={`screen data-screen special-screen${specialScreenVisible ? ' is-visible' : ''}`}>
          <h2 className="special-story">
            {loading ? 'Finding your coffee specials…' : <>This year you were adventurous; you explored the AWS coffee specials <strong>{summary.specialCount.toLocaleString()}</strong> of times.</>}
          </h2>
          <div className="special-chart" role="list" aria-label="Special coffee orders by drink">
            {summary.specials.map((item, index) => {
              const count = number(item.count)
              const barWidth = count ? Math.max((count / largestSpecialCount) * 100, 1) : 0
              return (
                <div className={`special-chart-row special-chart-row-${index + 1}`} role="listitem" key={item.drink}>
                  <span className="special-chart-label">{item.drink}</span>
                  <div
                    className="special-chart-track"
                    role="meter"
                    aria-label={`${item.drink} orders`}
                    aria-valuemin={0}
                    aria-valuemax={largestSpecialCount}
                    aria-valuenow={count}
                  >
                    <span className="special-chart-fill" style={{ width: `${barWidth}%` }} />
                  </div>
                  <strong className="special-chart-count">{count}</strong>
                </div>
              )
            })}
          </div>
        </section>

        <section ref={timingScreenSection} className={`screen data-screen timing-screen${timingScreenVisible ? ' is-visible' : ''}`}>
          <h2 className="timing-story">
            {loading ? 'Finding your coffee times…' : <>☀️ Working at Amazon comes with early mornings and late nights. Your earliest coffee <strong>{dateTimeLabel(summary.earliest)}</strong> and your latest coffee <strong>{dateTimeLabel(summary.latest)}</strong> 🌙</>}
          </h2>
        </section>

        <section ref={nameScreenSection} className={`screen data-screen name-screen${nameScreenVisible ? ' is-visible' : ''}`}>
          <h2>{loading ? 'Finding your most-used name…' : <>You answered to one name more than the others. - <strong>{mostUsedName}</strong></>}</h2>
          <div className={`name-bar-chart${nameScreenVisible && !loading ? ' is-visible' : ''}`} role="list" aria-label="Coffee orders by name">
            {summary.names.map((item) => {
              const count = number(item.count)
              const height = (count / largestNameCount) * 100
              return (
                <div className="name-bar-column" role="listitem" key={item.name}>
                  <span className="name-bar-count">{count}</span>
                  <div className="name-bar-track">
                    <span
                      className="name-bar-fill"
                      style={{
                        '--name-bar-start-height': `${meanNameBarHeight}%`,
                        '--name-bar-target-height': `${height}%`,
                      } as CSSProperties}
                    />
                  </div>
                  <span className="name-bar-label">{item.name}</span>
                </div>
              )
            })}
          </div>
        </section>

        <section ref={starbucksScreenSection} className={`screen data-screen starbucks-screen${starbucksScreenVisible ? ' is-visible' : ''}`}>
          <h2 className="starbucks-title">Your favorite green dot.</h2>
          <div className="starbucks-constellation">
            {topStarbucks.length > 1 && (
              <svg className="starbucks-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <polyline className="starbucks-route-outline" points={starbucksRoute} />
                <polyline className="starbucks-route-line" points={starbucksRoute} />
              </svg>
            )}
            {topStarbucks.map((item, index) => {
              const count = number(item.count)
              const size = Math.round(72 + 78 * Math.sqrt(Math.max(count, 0) / largestStarbucksCount))
              const colorTier = starbucksCountTiers.indexOf(count) + 1
              const position = starbucksBubblePositions[index]
              return (
                <div
                  className={`starbucks-bubble starbucks-bubble-tier-${colorTier}`}
                  key={`${item.location}-${index}`}
                  style={{
                    left: `${position.x}%`,
                    top: `${position.y}%`,
                    width: `${size}px`,
                    height: `${size}px`,
                    animationDelay: `${0.75 + index * 0.2}s`,
                  }}
                  aria-label={`${item.location}: ${count} visits`}
                >
                  <span className="starbucks-bubble-copy">
                    <strong>{item.location}</strong>
                    <small>{count}</small>
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        <section ref={dunkinScreenSection} className={`screen data-screen dunkin-screen${dunkinScreenVisible ? ' is-visible' : ''}`}>
          <h2 className="dunkin-story">
            {loading ? 'Retracing your farthest coffee run…' : <>This year you went further for coffee, far off as <strong>Atlanta</strong>, <strong>{dunkinOrder?.orderLocation ?? '—'}</strong>, to get a <strong>{dunkinOrder?.orderSize ?? '—'} {dunkinOrder?.drinkTemperature ?? '—'} {dunkinOrder?.order ?? '—'}</strong> on <strong>{dunkinDateLabel}</strong>.</>}
          </h2>
          <figure className="dunkin-polaroid">
            <img src="/dunkin-donuts-order.png" alt="A Caramel Creme Coffee from Dunkin Donuts" />
            <figcaption>Atlanta · {dunkinDateLabel}</figcaption>
          </figure>
        </section>

        <section className="screen closing-screen">
          <h2 className="closing-message">
            That's all for 2026, see you in 2027.
            <strong>Bright loves drinking with you.</strong>
          </h2>
        </section>
      </main>
    </div>
  )
}

export default App
