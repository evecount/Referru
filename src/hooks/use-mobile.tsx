
import { useState, useEffect } from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState<boolean>(false)
  const [hasMounted, setHasMounted] = useState<boolean>(false)

  useEffect(() => {
    setHasMounted(true);
    const checkDevice = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    // Check on initial mount
    checkDevice()
    
    // Add resize listener
    window.addEventListener("resize", checkDevice)
    
    // Cleanup
    return () => {
      window.removeEventListener("resize", checkDevice)
    }
  }, [])

  return { isMobile, hasMounted }
}

    