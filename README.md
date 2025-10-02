# Pump.fun Rocket (Vite + React)

## Deploy en Vercel

1. Sube este repo a GitHub (puede ser privado).
2. Conéctalo en [vercel.com](https://vercel.com).
3. Configura en Project Settings → Environment Variables:

- `VITE_MORALIS_API_KEY` = tu API key de Moralis
- `VITE_TOKEN_ADDRESS` = dirección mint del token SPL

4. Build command: `npm run build`
5. Output directory: `dist`

La app mostrará un cohete subiendo según el MarketCap (tope $85k).
