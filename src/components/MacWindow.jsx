import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft } from 'lucide-react'

const WindowChromeContext = createContext(null)

// eslint-disable-next-line react/only-export-components
export function useWindowChrome() {
  return useContext(WindowChromeContext)
}

const RESIZE_DIRS = [
  { dir: 'n', className: 'top-[-3px] left-3 right-3 h-[7px] cursor-ns-resize' },
  { dir: 's', className: 'bottom-[-3px] left-3 right-3 h-[7px] cursor-ns-resize' },
  { dir: 'e', className: 'right-[-3px] top-3 bottom-3 w-[7px] cursor-ew-resize' },
  { dir: 'w', className: 'left-[-3px] top-3 bottom-3 w-[7px] cursor-ew-resize' },
  { dir: 'ne', className: 'top-[-4px] right-[-4px] w-3 h-3 cursor-nesw-resize' },
  { dir: 'nw', className: 'top-[-4px] left-[-4px] w-3 h-3 cursor-nwse-resize' },
  { dir: 'se', className: 'bottom-[-4px] right-[-4px] w-3 h-3 cursor-nwse-resize' },
  { dir: 'sw', className: 'bottom-[-4px] left-[-4px] w-3 h-3 cursor-nesw-resize' },
]

function computeDockDelta(id, rect) {
  if (typeof document === 'undefined' || !rect) return { x: 0, y: 260 }
  const dockEl =
    document.querySelector(`[data-dock-app="${id}"]`) ||
    document.querySelector(`[data-dock-id="${id}"]`)
  const winCx = rect.x + rect.w / 2
  const winCy = rect.y + rect.h / 2
  if (!dockEl) {
    return {
      x: Math.round(window.innerWidth / 2 - winCx),
      y: Math.round(window.innerHeight - 36 - winCy),
    }
  }
  const d = dockEl.getBoundingClientRect()
  return {
    x: Math.round(d.left + d.width / 2 - winCx),
    y: Math.round(d.top + d.height / 2 - winCy),
  }
}

export function TrafficLights({
  title,
  isActive,
  isMaximized,
  isAltHeld,
  fixedSize = false,
  onClose,
  onMinimize,
  onToggleMaximize,
}) {
  const [hovered, setHovered] = useState(false)
  const showColor = isActive || hovered

  return (
    <div
      className="flex items-center gap-[8px] z-20 shrink-0"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={`Close ${title}`}
        title="Close"
        className={`relative h-3 w-3 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
          showColor ? 'os-light-ring bg-[#ff5f57]' : 'os-light-inactive'
        }`}
      >
        <span className="absolute -inset-[5px]" />
        <svg
          viewBox="0 0 12 12"
          className={`h-[7px] w-[7px] text-[#4d0000] transition-opacity ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        >
          <path d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
        </svg>
      </button>

      <button
        type="button"
        onClick={(e) => onMinimize(e.shiftKey)}
        aria-label={`Minimize ${title}`}
        title="Minimize (hold Shift for slow-mo)"
        className={`relative h-3 w-3 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
          showColor ? 'os-light-ring bg-[#febc2e]' : 'os-light-inactive'
        }`}
      >
        <span className="absolute -inset-[5px]" />
        <svg
          viewBox="0 0 12 12"
          className={`h-[7px] w-[7px] text-[#995700] transition-opacity ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        >
          <path d="M2 6H10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </button>

      <button
        type="button"
        disabled={fixedSize}
        onClick={(e) => !fixedSize && onToggleMaximize(e.shiftKey)}
        aria-label={isMaximized ? `Restore ${title}` : `Zoom ${title}`}
        title={fixedSize ? undefined : isAltHeld ? 'Zoom' : isMaximized ? 'Restore' : 'Zoom (hold Shift for slow-mo)'}
        className={`relative h-3 w-3 rounded-full flex items-center justify-center transition-colors ${
          fixedSize
            ? 'os-light-inactive opacity-70 cursor-default'
            : showColor
              ? 'os-light-ring bg-[#28c840] cursor-pointer'
              : 'os-light-inactive cursor-pointer'
        }`}
      >
        <span className="absolute -inset-[5px]" />
        {!fixedSize &&
          (isAltHeld ? (
            <svg
              viewBox="0 0 12 12"
              className={`h-[7px] w-[7px] text-[#006500] transition-opacity ${
                hovered ? 'opacity-100' : 'opacity-0'
              }`}
              aria-hidden="true"
            >
              <path d="M6 2V10M2 6H10" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 12 12"
              className={`h-[7.5px] w-[7.5px] text-[#006500] transition-opacity ${
                hovered ? 'opacity-100' : 'opacity-0'
              }`}
              aria-hidden="true"
            >
              <path d="M2.2 2.2H6.4L2.2 6.4Z M9.8 9.8H5.6L9.8 5.6Z" fill="currentColor" />
            </svg>
          ))}
      </button>
    </div>
  )
}

export default function MacWindow({
  id,
  title,
  rect,
  isDark,
  isActive,
  isMaximized,
  isAltHeld,
  isPhone,
  darkChrome = false,
  terminalChrome = false,
  alwaysLight = false,
  alwaysDark = false,
  fixedSize = false,
  customChrome = false,
  glassModal = false,
  slowMo = false,
  exitMode = 'close',
  zIndex,
  minWidth = 320,
  minHeight = 220,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMoveResize,
  children,
}) {
  const dragStateRef = useRef(null)
  const rafRef = useRef(null)
  const sectionRef = useRef(null)
  const [dockDelta, setDockDelta] = useState(() => computeDockDelta(id, rect))

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  // Keep transform cleanly reset when transitioning to/from maximized mode
  useEffect(() => {
    if (!sectionRef.current) return
    if (isPhone) {
      sectionRef.current.style.transformOrigin = '50% 100%'
      return
    }
    if (isMaximized) {
      sectionRef.current.style.transformOrigin = '50% 50%'
      sectionRef.current.style.transform = 'none'
    } else {
      sectionRef.current.style.transform = ''
      sectionRef.current.style.transformOrigin = '50% 50%'
    }
  }, [isPhone, isMaximized])

  const handleDragStart = (e) => {
    if (isPhone || e.button !== 0) return
    onFocus(id)
    if (isMaximized) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragStateRef.current = {
      type: 'drag',
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startRect: { ...rect },
    }
  }

  const handleResizeStart = (dir) => (e) => {
    if (isPhone || isMaximized || fixedSize || e.button !== 0) return
    e.stopPropagation()
    onFocus(id)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragStateRef.current = {
      type: 'resize',
      dir,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startRect: { ...rect },
    }
  }

  const handlePointerMove = (e) => {
    const state = dragStateRef.current
    if (!state || !sectionRef.current) return
    const dx = e.clientX - state.startX
    const dy = e.clientY - state.startY
    const vw = window.innerWidth
    const vh = window.innerHeight
    const minTop = 28
    const maxTop = Math.max(minTop, vh - 90)

    if (state.type === 'drag') {
      // Keep left edge, traffic lights & titlebar reachable inside safe viewport bounds
      const maxX = Math.max(0, vw - 160)
      const nextX = Math.max(0, Math.min(maxX, state.startRect.x + dx))
      const nextY = Math.max(minTop, Math.min(maxTop, state.startRect.y + dy))
      const clampedDx = nextX - state.startRect.x
      const clampedDy = nextY - state.startRect.y
      state.pendingRect = { ...state.startRect, x: nextX, y: nextY }
      // Zero React re-renders during drag: mutate GPU transform directly for 60fps
      sectionRef.current.style.willChange = 'transform'
      sectionRef.current.style.transform = `translate3d(${clampedDx}px, ${clampedDy}px, 0)`
      return
    }

    let { x, y, w, h } = state.startRect
    const { dir } = state

    if (dir.includes('e')) {
      w = Math.max(minWidth, Math.min(vw - x, state.startRect.w + dx))
    }
    if (dir.includes('s')) {
      h = Math.max(minHeight, Math.min(vh - y, state.startRect.h + dy))
    }
    if (dir.includes('w')) {
      const rawW = state.startRect.w - dx
      const clampedW = Math.max(minWidth, rawW)
      x = state.startRect.x + (state.startRect.w - clampedW)
      w = clampedW
    }
    if (dir.includes('n')) {
      const rawH = state.startRect.h - dy
      const clampedH = Math.max(minHeight, rawH)
      const nextY = Math.max(minTop, state.startRect.y + (state.startRect.h - clampedH))
      h = state.startRect.y + state.startRect.h - nextY
      y = nextY
    }

    state.pendingRect = { x, y, w, h }
    if (rafRef.current) return
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null
      const latest = dragStateRef.current?.pendingRect
      if (!latest || !sectionRef.current) return
      sectionRef.current.style.left = `${latest.x}px`
      sectionRef.current.style.top = `${latest.y}px`
      sectionRef.current.style.width = `${latest.w}px`
      sectionRef.current.style.height = `${latest.h}px`
    })
  }

  const handlePointerUp = () => {
    const state = dragStateRef.current
    if (!state) return
    dragStateRef.current = null
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (sectionRef.current) {
      sectionRef.current.style.transform = ''
      sectionRef.current.style.willChange = ''
    }
    if (state.pendingRect) {
      setDockDelta(computeDockDelta(id, state.pendingRect))
      onMoveResize(id, state.pendingRect)
    }
  }

  // Clean up any in-flight drag/resize if browser window loses focus mid-gesture
  useEffect(() => {
    const cancelDrag = () => {
      const state = dragStateRef.current
      if (!state) return
      dragStateRef.current = null
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      if (sectionRef.current) {
        sectionRef.current.style.transform = ''
        sectionRef.current.style.willChange = ''
      }
      if (state.pendingRect) {
        setDockDelta(computeDockDelta(id, state.pendingRect))
        onMoveResize(id, state.pendingRect)
      }
    }
    window.addEventListener('blur', cancelDrag)
    return () => window.removeEventListener('blur', cancelDrag)
  }, [id, onMoveResize])

  const chromeValue = {
    onDragStart: handleDragStart,
    onDoubleClick: () => {
      dragStateRef.current = null
      if (sectionRef.current) {
        sectionRef.current.style.transform = ''
        sectionRef.current.style.willChange = ''
      }
      if (!fixedSize) onToggleMaximize(id)
    },
    isMaximized,
    isPhone,
    trafficLights: (
      <TrafficLights
        title={title}
        isActive={isActive}
        isMaximized={isMaximized}
        isAltHeld={isAltHeld}
        fixedSize={fixedSize}
        onClose={() => onClose(id)}
        onMinimize={(shift) => onMinimize(id, shift)}
        onToggleMaximize={(shift) => onToggleMaximize(id, shift)}
      />
    ),
  }

  // Mobile full-screen slide-up sheet
  if (isPhone) {
    const mobileDark = !alwaysLight && (alwaysDark || darkChrome || terminalChrome || isDark)
    return (
      <motion.section
        role="dialog"
        aria-label={title}
        initial={{ y: '105%' }}
        animate={{ y: 0 }}
        exit={{ y: '105%' }}
        transition={{ duration: 0.38, ease: [0.2, 0.8, 0.2, 1] }}
        style={{ zIndex }}
        className={`pointer-events-auto fixed inset-0 flex flex-col overflow-hidden ${
          alwaysLight
            ? 'os-light-surface bg-white text-[#1d1d1f]'
            : mobileDark
              ? 'os-dark-surface bg-[#1e1e20] text-[#f5f5f7]'
              : 'bg-white text-[#1d1d1f]'
        }`}
      >
        <div
          className={`h-11 px-3 flex items-center justify-between shrink-0 os-hairline-b ${
            mobileDark ? 'bg-[#1c1c1e]/95 text-[#f5f5f7]' : 'bg-[#f6f6f8]/95 text-[#1d1d1f]'
          }`}
        >
          <button
            type="button"
            onClick={() => onClose(id)}
            className="inline-flex items-center gap-0.5 text-[15px] font-medium text-[#007aff] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5 -ml-1" />
            <span>Home</span>
          </button>
          <span className="text-[15px] font-semibold truncate">{title}</span>
          <div className="w-14" />
        </div>
        <div className="flex-1 w-full min-h-0 overflow-hidden">
          <WindowChromeContext.Provider value={{ ...chromeValue, trafficLights: null }}>
            {children}
          </WindowChromeContext.Provider>
        </div>
      </motion.section>
    )
  }

  const desktopStyle = isMaximized
    ? { zIndex }
    : {
        zIndex,
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        borderRadius: glassModal || fixedSize ? 14 : 12,
      }

  const isNotes = id === 'notes'
  const appSurfaceClass = terminalChrome
    ? 'os-dark-surface os-term-glass text-[#f2f2f7]'
    : glassModal
      ? 'os-dark-surface os-glass-modal'
      : isNotes
        ? 'os-light-surface os-notes-window text-[#1d1d1f]'
        : alwaysLight
          ? 'os-light-surface bg-white text-[#1d1d1f]'
          : alwaysDark || darkChrome
            ? 'os-dark-surface bg-[#1e1e20] text-[#f5f5f7]'
            : customChrome
              ? 'bg-transparent'
              : ''

  return (
    <motion.section
      ref={sectionRef}
      role="dialog"
      aria-label={title}
      onMouseDown={() => onFocus(id)}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      initial={{
        opacity: 0,
        x: dockDelta.x,
        y: dockDelta.y,
        scaleX: 0.14,
        scaleY: 0.08,
      }}
      animate={{
        opacity: 1,
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
      }}
      exit={
        exitMode === 'minimize'
          ? {
              opacity: 0,
              x: dockDelta.x,
              y: dockDelta.y,
              scaleX: 0.12,
              scaleY: 0.06,
              transition: {
                duration: slowMo ? 1.4 : 0.3,
                ease: [0.32, 0.72, 0, 1],
              },
            }
          : {
              opacity: 0,
              x: Math.round(dockDelta.x * 0.22),
              y: Math.round(dockDelta.y * 0.22),
              scaleX: 0.88,
              scaleY: 0.88,
              transition: {
                duration: slowMo ? 1.1 : 0.22,
                ease: [0.4, 0, 1, 1],
              },
            }
      }
      transition={{
        duration: slowMo ? 1.4 : 0.34,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{
        ...desktopStyle,
        ...(terminalChrome
          ? {
              backgroundColor: 'rgba(18, 18, 22, 0.78)',
              backdropFilter: 'blur(44px) saturate(1.45)',
              WebkitBackdropFilter: 'blur(44px) saturate(1.45)',
            }
          : {}),
        ...(!terminalChrome && !darkChrome && !customChrome && !glassModal
          ? { background: 'var(--win-bg)', color: 'var(--win-fg)' }
          : {}),
      }}
      className={`pointer-events-auto fixed flex flex-col overflow-hidden ${
        !terminalChrome && !glassModal && !isNotes ? 'os-win-contain' : ''
      } ${
        slowMo ? 'transition-[left,top,width,height,border-radius] duration-[1400ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]' : ''
      } ${isMaximized ? 'win-max' : ''} ${appSurfaceClass} ${
        glassModal || isNotes ? '' : isActive ? 'os-win-active os-win-focused' : 'os-win-inactive'
      }`}
    >
      {/* 8-edge/corner invisible resize handles */}
      {!isMaximized &&
        !fixedSize &&
        RESIZE_DIRS.map(({ dir, className }) => (
          <i
            key={dir}
            data-rz={dir}
            onPointerDown={handleResizeStart(dir)}
            className={`absolute z-30 select-none ${className}`}
          />
        ))}

      {customChrome ? (
        <WindowChromeContext.Provider value={chromeValue}>
          {children}
        </WindowChromeContext.Provider>
      ) : (
        <>
          <div
            onPointerDown={handleDragStart}
            onDoubleClick={() => !fixedSize && onToggleMaximize(id)}
            style={
              !terminalChrome && !darkChrome
                ? { background: 'var(--win-bar)', color: 'var(--win-fg)' }
                : undefined
            }
            className={`relative h-[40px] px-[20px] flex items-center justify-between shrink-0 select-none ${
              isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
            } ${
              terminalChrome
                ? 'os-term-bar text-[#d1d1d6]'
                : darkChrome
                  ? 'bg-[#2a2a2f] os-hairline-b text-[#f5f5f7]'
                  : 'os-hairline-b'
            }`}
          >
            {chromeValue.trafficLights}
            <div className="pointer-events-none absolute inset-x-0 flex items-center justify-center text-[13px] font-semibold tracking-tight opacity-95">
              {title}
            </div>
            <div className="w-[52px]" />
          </div>
          <div className="flex-1 min-h-0 overflow-hidden">{children}</div>
        </>
      )}
    </motion.section>
  )
}
