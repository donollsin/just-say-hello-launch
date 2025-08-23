import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const checkIfMobile = () => {
      const width = window.innerWidth
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0
      
      // Consider device as mobile if:
      // 1. Width is less than breakpoint (phones), OR
      // 2. It has touch capabilities and width is less than 1024px (tablets/iPads)
      const isMobileDevice = width < MOBILE_BREAKPOINT || (isTouch && width <= 1024)
      setIsMobile(isMobileDevice)
    }
    
    const mql = window.matchMedia(`(max-width: 1024px)`)
    mql.addEventListener("change", checkIfMobile)
    checkIfMobile()
    
    return () => mql.removeEventListener("change", checkIfMobile)
  }, [])

  return !!isMobile
}
