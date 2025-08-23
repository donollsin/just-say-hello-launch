import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const checkIfMobile = () => {
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0
      const userAgent = navigator.userAgent.toLowerCase()
      const isIPad = userAgent.includes('ipad') || (userAgent.includes('macintosh') && isTouch)
      const isIPhone = userAgent.includes('iphone')
      
      // Force ALL touch devices to be treated as mobile
      // This includes iPads, which should behave exactly like iPhones
      const isMobileDevice = isTouch || isIPad || isIPhone || window.innerWidth < MOBILE_BREAKPOINT
      setIsMobile(isMobileDevice)
    }
    
    // Listen for any changes that might affect mobile detection
    const mql = window.matchMedia(`(max-width: 1024px)`)
    mql.addEventListener("change", checkIfMobile)
    window.addEventListener("orientationchange", checkIfMobile)
    window.addEventListener("resize", checkIfMobile)
    checkIfMobile()
    
    return () => {
      mql.removeEventListener("change", checkIfMobile)
      window.removeEventListener("orientationchange", checkIfMobile)
      window.removeEventListener("resize", checkIfMobile)
    }
  }, [])

  return !!isMobile
}
