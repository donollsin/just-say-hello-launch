import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const checkIfMobile = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0
      const userAgent = navigator.userAgent.toLowerCase()
      const isIPad = userAgent.includes('ipad') || (userAgent.includes('macintosh') && isTouch)
      
      // Consider device as mobile if:
      // 1. Width is less than breakpoint (phones), OR
      // 2. It's an iPad in any orientation, OR
      // 3. It has touch capabilities and reasonable tablet dimensions
      const isMobileDevice = width < MOBILE_BREAKPOINT || 
                            isIPad || 
                            (isTouch && (width <= 1024 || height <= 1024))
      setIsMobile(isMobileDevice)
    }
    
    const mql = window.matchMedia(`(max-width: 1024px)`)
    const orientationMql = window.matchMedia(`(orientation: portrait)`)
    
    mql.addEventListener("change", checkIfMobile)
    orientationMql.addEventListener("change", checkIfMobile)
    window.addEventListener("orientationchange", checkIfMobile)
    checkIfMobile()
    
    return () => {
      mql.removeEventListener("change", checkIfMobile)
      orientationMql.removeEventListener("change", checkIfMobile)
      window.removeEventListener("orientationchange", checkIfMobile)
    }
  }, [])

  return !!isMobile
}
