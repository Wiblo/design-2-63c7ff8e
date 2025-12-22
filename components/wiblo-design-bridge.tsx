"use client"

import { useEffect } from "react"

const STYLE_PROPS = [
  "fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "textAlign", "color",
  "backgroundColor", "backgroundImage", "padding", "paddingTop", "paddingRight", "paddingBottom",
  "paddingLeft", "margin", "marginTop", "marginRight", "marginBottom", "marginLeft", "display",
  "flexDirection", "justifyContent", "alignItems", "gap", "borderRadius", "borderWidth",
  "borderColor", "borderStyle", "width", "height", "minWidth", "maxWidth", "minHeight", "maxHeight",
]

export function WibloDesignBridge() {
  useEffect(() => {
    let enabled = false
    let selectedEl: HTMLElement | null = null
    let hoveredEl: HTMLElement | null = null

    // Create highlight overlays
    const hoverHL = document.createElement("div")
    hoverHL.style.cssText = "position:fixed;pointer-events:none;border:2px solid #60a5fa;background:rgba(96,165,250,0.1);z-index:999998;display:none;box-sizing:border-box;"
    document.body.appendChild(hoverHL)

    const selectHL = document.createElement("div")
    selectHL.style.cssText = "position:fixed;pointer-events:none;border:2px solid #7156FF;background:rgba(113,86,255,0.1);z-index:999999;display:none;box-sizing:border-box;"
    const label = document.createElement("span")
    label.style.cssText = "position:absolute;top:-22px;left:0;background:#7156FF;color:#fff;font-size:11px;font-weight:500;padding:2px 6px;border-radius:3px;font-family:system-ui;white-space:nowrap;"
    selectHL.appendChild(label)
    document.body.appendChild(selectHL)

    const ignore = (el: HTMLElement) => !el || ["SCRIPT","STYLE","META","LINK","HEAD","HTML","NOSCRIPT"].includes(el.tagName)

    const updateHighlight = (el: HTMLElement, hl: HTMLDivElement) => {
      const r = el.getBoundingClientRect()
      hl.style.top = r.top + "px"
      hl.style.left = r.left + "px"
      hl.style.width = r.width + "px"
      hl.style.height = r.height + "px"
    }

    const onScroll = () => {
      if (!enabled) return
      if (selectedEl && selectHL.style.display !== "none") {
        updateHighlight(selectedEl, selectHL)
      }
      if (hoveredEl && hoverHL.style.display !== "none") {
        updateHighlight(hoveredEl, hoverHL)
      }
    }

    const getInfo = (el: HTMLElement) => {
      const cs = getComputedStyle(el)
      const r = el.getBoundingClientRect()
      const styles: Record<string,string> = {}
      STYLE_PROPS.forEach(p => { styles[p] = cs.getPropertyValue(p.replace(/[A-Z]/g, m => "-" + m.toLowerCase())) })

      const path: string[] = []
      let cur: HTMLElement | null = el
      while (cur && cur !== document.body) {
        let s = cur.tagName.toLowerCase()
        if (cur.id) { path.unshift("#" + cur.id); break }
        if (cur.className && typeof cur.className === "string") {
          const cls = cur.className.split(" ").filter(Boolean).slice(0, 2)
          if (cls.length) s += "." + cls.join(".")
        }
        path.unshift(s)
        cur = cur.parentElement
      }

      return {
        selector: path.join(" > "),
        tagName: el.tagName.toLowerCase(),
        className: typeof el.className === "string" ? el.className : "",
        id: el.id || null,
        textContent: el.childNodes.length === 1 && el.childNodes[0]?.nodeType === 3 ? el.textContent?.slice(0, 100) : null,
        rect: { top: r.top, left: r.left, width: r.width, height: r.height },
        styles,
      }
    }

    const onClick = (e: MouseEvent) => {
      if (!enabled) return
      const t = e.target as HTMLElement
      if (ignore(t)) return
      e.preventDefault()
      e.stopPropagation()
      selectedEl = t
      selectHL.style.display = "block"
      updateHighlight(t, selectHL)
      label.textContent = t.tagName.toLowerCase()
      window.parent?.postMessage({ type: "ELEMENT_CLICKED", element: getInfo(t) }, "*")
    }

    const onOver = (e: MouseEvent) => {
      if (!enabled) return
      const t = e.target as HTMLElement
      if (ignore(t) || t === selectedEl) {
        hoverHL.style.display = "none"
        hoveredEl = null
        return
      }
      hoveredEl = t
      hoverHL.style.display = "block"
      updateHighlight(t, hoverHL)
    }

    const onOut = () => {
      if (enabled) {
        hoverHL.style.display = "none"
        hoveredEl = null
      }
    }

    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === "DESIGN_MODE_ENABLE") {
        enabled = true
        document.body.style.cursor = "crosshair"
        document.addEventListener("click", onClick, true)
        document.addEventListener("mouseover", onOver, true)
        document.addEventListener("mouseout", onOut, true)
        window.addEventListener("scroll", onScroll, true)
        window.parent?.postMessage({ type: "DESIGN_MODE_READY" }, "*")
      } else if (e.data?.type === "DESIGN_MODE_DISABLE") {
        enabled = false
        document.body.style.cursor = ""
        document.removeEventListener("click", onClick, true)
        document.removeEventListener("mouseover", onOver, true)
        document.removeEventListener("mouseout", onOut, true)
        window.removeEventListener("scroll", onScroll, true)
        hoverHL.style.display = "none"
        selectHL.style.display = "none"
        selectedEl = null
        hoveredEl = null
      }
    }

    window.addEventListener("message", onMsg)

    // NEW: Send BRIDGE_READY on mount - parent will respond with current state
    // This handles hot-reloads: new iframe content announces itself, parent re-sends enable/disable
    window.parent?.postMessage({ type: "BRIDGE_READY" }, "*")

    // Error monitoring
    const reportedErrors = new Set<string>()

    // Uncaught exceptions
    const onError = (e: ErrorEvent) => {
      if (!e.filename || e.filename.includes('extension://')) return
      const key = e.message + ':' + e.lineno + ':' + e.colno
      if (reportedErrors.has(key)) return
      reportedErrors.add(key)
      window.parent?.postMessage({
        type: 'PREVIEW_ERROR',
        error: { message: e.message, filename: e.filename, lineno: e.lineno, colno: e.colno, stack: e.error?.stack, type: 'runtime' }
      }, '*')
    }
    window.addEventListener('error', onError)

    // Unhandled promise rejections
    const onUnhandledRejection = (e: PromiseRejectionEvent) => {
      const message = e.reason?.message || String(e.reason)
      if (reportedErrors.has(message)) return
      reportedErrors.add(message)
      window.parent?.postMessage({
        type: 'PREVIEW_ERROR',
        error: { message, stack: e.reason?.stack, type: 'unhandled-rejection' }
      }, '*')
    }
    window.addEventListener('unhandledrejection', onUnhandledRejection)

    // Check for Next.js error overlay
    const checkForBuildError = () => {
      const nextjsError = document.querySelector('nextjs-portal')
      const errorOverlay = document.querySelector('[data-nextjs-dialog]')
      const buildError = document.querySelector('body > pre')

      if (nextjsError || errorOverlay) {
        const errorTitle = document.querySelector('[data-nextjs-dialog-header]')?.textContent
          || document.querySelector('h1')?.textContent
          || 'Build error detected'
        const errorBody = document.querySelector('[data-nextjs-codeframe]')?.textContent
          || document.querySelector('[data-nextjs-dialog-body]')?.textContent
          || ''

        const msg = errorTitle + (errorBody ? '\n' + errorBody : '')
        if (!reportedErrors.has(msg)) {
          reportedErrors.add(msg)
          window.parent?.postMessage({ type: 'PREVIEW_ERROR', error: { message: msg, type: 'build' } }, '*')
        }
      } else if (buildError && document.title.includes('Error')) {
        // Plain text error page (common for syntax errors)
        const msg = buildError.textContent?.slice(0, 1000) || 'Build error'
        if (!reportedErrors.has(msg)) {
          reportedErrors.add(msg)
          window.parent?.postMessage({ type: 'PREVIEW_ERROR', error: { message: msg, type: 'build' } }, '*')
        }
      }
    }

    // Check immediately if page is loaded, otherwise wait for load event
    if (document.readyState === 'complete') {
      checkForBuildError()
    } else {
      window.addEventListener('load', checkForBuildError)
    }
    // Also check after delay for dynamically rendered errors
    setTimeout(checkForBuildError, 1000)

    return () => {
      window.removeEventListener("message", onMsg)
      window.removeEventListener("scroll", onScroll, true)
      window.removeEventListener('error', onError)
      window.removeEventListener('unhandledrejection', onUnhandledRejection)
      window.removeEventListener('load', checkForBuildError)
      hoverHL.remove()
      selectHL.remove()
    }
  }, [])

  return null
}
