import { headers } from "next/headers"
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Moon,
  Navigation,
  Sun,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

const FALLBACK = { city: "Adenta", lat: 5.71, lon: -0.16, country: "GH" }

// Vercel adds the visitor's approximate location to every request; anywhere else (local dev) we use FALLBACK
async function locate() {
  const h = await headers()
  const lat = Number(h.get("x-vercel-ip-latitude"))
  const lon = Number(h.get("x-vercel-ip-longitude"))
  // Written as !(x <= max) on purpose: NaN fails it, so junk headers fall back too
  if (!h.has("x-vercel-ip-latitude") || !(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) {
    return FALLBACK
  }

  let city = ""
  try {
    city = decodeURIComponent(h.get("x-vercel-ip-city") ?? "")
  } catch {}

  // Rounded to ~1km so nearby visitors share a cached forecast
  return {
    city: city || "Your Location",
    lat: Math.round(lat * 100) / 100,
    lon: Math.round(lon * 100) / 100,
    country: h.get("x-vercel-ip-country") ?? "",
  }
}

type Forecast = {
  current: { temperature_2m: number; weather_code: number; is_day: number }
  hourly: { time: string[]; temperature_2m: number[]; weather_code: number[]; is_day: number[] }
  daily: { temperature_2m_max: number[]; temperature_2m_min: number[] }
}

async function getForecast(lat: number, lon: number, fahrenheit: boolean) {
  const url = new URL("https://api.open-meteo.com/v1/forecast")
  url.search = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,weather_code,is_day",
    hourly: "temperature_2m,weather_code,is_day",
    forecast_hours: "6", // starts at the current hour
    daily: "temperature_2m_max,temperature_2m_min",
    forecast_days: "1",
    timezone: "auto",
    ...(fahrenheit && { temperature_unit: "fahrenheit" }),
  }).toString()

  try {
    // Short timeout: the widget streams in behind Suspense, but a slow API shouldn't hold the response open
    const res = await fetch(url, { next: { revalidate: 900 }, signal: AbortSignal.timeout(3000) })
    return res.ok ? ((await res.json()) as Forecast) : null
  } catch {
    return null
  }
}

type Condition = { label: string; icon: LucideIcon; partly?: boolean; overcast?: boolean }

// WMO weather codes (open-meteo.com/en/docs), labelled the way Apple's Weather app words them
function describe(code: number, isDay: boolean): Condition {
  const clear = isDay ? Sun : Moon
  if (code === 0) return { label: isDay ? "Sunny" : "Clear", icon: clear }
  if (code === 1) return { label: isDay ? "Mostly Sunny" : "Mostly Clear", icon: clear, partly: true }
  if (code === 2) return { label: "Partly Cloudy", icon: clear, partly: true }
  if (code === 3) return { label: "Cloudy", icon: Cloud, overcast: true }
  if (code === 45 || code === 48) return { label: "Foggy", icon: CloudFog, overcast: true }
  if (code >= 51 && code <= 57) return { label: "Drizzle", icon: CloudDrizzle, overcast: true }
  if (code === 65 || code === 82) return { label: "Heavy Rain", icon: CloudRain, overcast: true }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 81)) return { label: "Rain", icon: CloudRain, overcast: true }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { label: "Snow", icon: CloudSnow, overcast: true }
  if (code >= 95) return { label: "Thunderstorms", icon: CloudLightning, overcast: true }
  return { label: "Cloudy", icon: Cloud, overcast: true }
}

async function WeatherWidget() {
  const place = await locate()
  const fahrenheit = place.country === "US"
  const forecast = await getForecast(place.lat, place.lon, fahrenheit)
  if (!forecast) {
    return null
  }

  const isDay = forecast.current.is_day === 1
  const condition = describe(forecast.current.weather_code, isDay)
  const temp = Math.round(forecast.current.temperature_2m)
  const high = Math.round(forecast.daily.temperature_2m_max[0])
  const low = Math.round(forecast.daily.temperature_2m_min[0])
  const { hourly } = forecast

  // macOS medium widget: now on the left, today on the right, the next hours along the bottom
  return (
    <section
      aria-label={`Weather in ${place.city}`}
      title="Weather data by Open-Meteo.com"
      className={cn(
        "flex h-[170px] w-[364px] flex-col justify-between rounded-[22px] p-4 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.15),0_10px_30px_rgb(0_0_0/0.25)] select-none",
        !isDay
          ? "bg-linear-to-b from-[#0b1633] to-[#283c6b]"
          : condition.overcast
            ? "bg-linear-to-b from-[#56677a] to-[#8798ab]"
            : "bg-linear-to-b from-[#3466ad] to-[#6d9bd8]"
      )}
    >
      <div className="flex justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-[0.9375rem] leading-tight font-semibold">
            <span className="truncate">{place.city}</span>
            <Navigation aria-label="Current location" className="size-3 shrink-0 fill-current" />
          </p>
          <p className="text-[2.75rem] leading-none font-light tracking-[-0.02em]">{temp}°</p>
        </div>
        <div className="flex shrink-0 flex-col items-end text-right text-[0.8125rem] leading-snug font-semibold">
          <ConditionIcon condition={condition} isDay={isDay} className="mb-1 size-5" />
          <p>{condition.label}</p>
          <p>
            H:{high}° L:{low}°
          </p>
        </div>
      </div>
      <ol className="flex justify-between text-center text-[0.8125rem] leading-none font-semibold">
        {hourly.time.map((time, i) => {
          // "Now" repeats the current reading so it agrees with the top half
          const hourIsDay = i === 0 ? isDay : hourly.is_day[i] === 1
          return (
            <li key={time} className="flex w-9 flex-col items-center gap-1.5">
              <span className="text-[0.6875rem] text-white/75">{i === 0 ? "Now" : formatHour(time)}</span>
              <ConditionIcon
                condition={i === 0 ? condition : describe(hourly.weather_code[i], hourIsDay)}
                isDay={hourIsDay}
                className="size-4"
              />
              <span>{i === 0 ? temp : Math.round(hourly.temperature_2m[i])}°</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

// "2026-10-26T15:00" is already in the location's own timezone (timezone=auto), so read the hour as text
function formatHour(time: string) {
  const hour = Number(time.slice(11, 13))
  return `${hour % 12 || 12}${hour < 12 ? "AM" : "PM"}`
}

// Apple's icons are multicolour; approximate with a filled sun or moon peeking out behind a white cloud.
// className sets the box size; the partly-cloudy parts scale with it.
function ConditionIcon({ condition, isDay, className }: { condition: Condition; isDay: boolean; className: string }) {
  const glow = isDay ? "fill-yellow-300 text-yellow-300" : "fill-white text-white"

  if (condition.partly) {
    return (
      <span aria-hidden className={cn("relative block", className)}>
        {/* Moon dimmed so it doesn't merge into the white cloud */}
        <condition.icon
          className={cn("absolute -top-[5%] right-0 size-[70%]", isDay ? glow : "fill-white/55 text-white/55")}
        />
        <Cloud className="absolute bottom-0 left-0 size-[80%] fill-white text-white" />
      </span>
    )
  }

  return (
    <condition.icon
      aria-hidden
      className={cn(className, condition.icon === Sun || condition.icon === Moon ? glow : "fill-white/90 text-white")}
    />
  )
}

export { WeatherWidget }
