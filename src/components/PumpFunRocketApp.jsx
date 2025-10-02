import React, { useEffect, useState, useRef } from 'react'
import { motion, useMotionValue, useTransform } from 'framer-motion'

const MORALIS_API_KEY = import.meta.env.VITE_MORALIS_API_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub25jZSI6IjRmYzdiMmMwLTZkZTAtNDQ1MS1hZDI4LTU0ZTI5Mzk1NzNmYiIsIm9yZ0lkIjoiNDczNTg4IiwidXNlcklkIjoiNDg3MTg3IiwidHlwZUlkIjoiYzFkOGQ3N2YtZDAyOC00MDEwLTkxNjQtN2YxZGI0YWZhNzA4IiwidHlwZSI6IlBST0pFQ1QiLCJpYXQiOjE3NTkzNzU0OTgsImV4cCI6NDkxNTEzNTQ5OH0.QO3jztIUVioSVdoPuu1U47uHc99qn3KBWFqUIUrZHHQ"
const TOKEN_ADDRESS = import.meta.env.VITE_TOKEN_ADDRESS
const MARKETCAP_TOP = Number(import.meta.env.VITE_MARKETCAP_TOP ?? 85000)

const MILESTONE_PAYDEX = 25000
const MILESTONE_BOOST = 50000
const POLL_INTERVAL_MS = 5000

function formatMoney(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—'
  return n >= 1000 ? n.toLocaleString(undefined, { maximumFractionDigits: 0 }) : n.toFixed(2)
}

export default function PumpFunRocketApp() {
  const [priceUsd, setPriceUsd] = useState(null)
  const [supply, setSupply] = useState(null)
  const [marketCap, setMarketCap] = useState(null)
  const [bondingProgress, setBondingProgress] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [error, setError] = useState(null)

  const progressMV = useMotionValue(0)

  useEffect(() => {
    const controller = new AbortController()
    let mounted = true

    async function fetchData() {
      try {
        const priceRes = await fetch(`https://solana-gateway.moralis.io/token/mainnet/${TOKEN_ADDRESS}/price`, {
          headers: { 'Accept': 'application/json', 'X-API-Key': MORALIS_API_KEY },
          signal: controller.signal,
        })
        if (!priceRes.ok) throw new Error(`Price request failed: ${priceRes.status}`)
        const priceJson = await priceRes.json()

        const metaRes = await fetch(`https://solana-gateway.moralis.io/token/mainnet/${TOKEN_ADDRESS}`, {
          headers: { 'Accept': 'application/json', 'X-API-Key': MORALIS_API_KEY },
          signal: controller.signal,
        })
        if (!metaRes.ok) throw new Error(`Meta request failed: ${metaRes.status}`)
        const metaJson = await metaRes.json()

        const usd = priceJson?.usdPrice ?? null
        const totalSupply = metaJson?.totalSupplyFormatted ?? metaJson?.totalSupply ?? null
        const supplyNum = totalSupply ? Number(totalSupply) : null
        const cap = usd && supplyNum ? usd * supplyNum : null

        if (mounted) {
          setPriceUsd(usd)
          setSupply(supplyNum)
          setMarketCap(cap)
          setBondingProgress(metaJson?.bondingProgress ?? null)
          setLastUpdated(new Date().toISOString())
          setError(null)

          const pct = cap ? Math.min(1, cap / MARKETCAP_TOP) : 0
          progressMV.set(pct)
        }
      } catch (e) {
        if (mounted) setError(String(e))
      }
    }

    fetchData()
    const iv = setInterval(fetchData, POLL_INTERVAL_MS)

    return () => {
      mounted = false
      controller.abort()
      clearInterval(iv)
    }
  }, [])

  const translateYPx = useTransform(progressMV, (p) => {
    const ground = 200
    const top = -420
    return ground + (top - ground) * p
  })

  const atPayDex = marketCap !== null && marketCap >= MILESTONE_PAYDEX
  const atBoost = marketCap !== null && marketCap >= MILESTONE_BOOST

  return (<div>/* UI omitida por brevedad, igual que la versión previa */</div>)
}
