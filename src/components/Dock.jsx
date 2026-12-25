import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  FinderIcon,
  SafariIcon,
  ProjectsIcon,
  TerminalIcon,
  NotesIcon,
  MusicIcon,
  RemindersIcon,
  MailIcon,
  TrashIcon,
} from './AppIcons'

// Dock order: Finder, Safari, Projects, Terminal, Notes, Music, Reminders, Mail | Trash
const DOCK_ITEMS = [
  { id: 'finder', label: 'Finder', Icon: FinderIcon },
  { id: 'safari', label: 'Safari', Icon: SafariIcon },
  { id: 'projects', label: 'Projects', Icon: ProjectsIcon },
  { id: 'terminal', label: 'Terminal', Icon: TerminalIcon },
  { id: 'notes', label: 'Notes', Icon: NotesIcon },
  { id: 'music', label: 'Music', Icon: MusicIcon },
  { id: 'reminders', label: 'Reminders', Icon: RemindersIcon },
  { id: 'mail', label: 'Mail', Icon: MailIcon },
  { divider: true },
  { id: 'trash', label: 'Trash', Icon: TrashIcon },
]

function DockIcon({ item, mouseX, isOpen, onClick, onContextMenu }) {
  const ref = useRef(null)
  const hopTimerRef = useRef(null)
  const [hovered, setHovered] = useState(false)
  const [hopping, setHopping] = useState(false)

  useEffect(() => {
    const onBounce = (e) => {
      if (e.detail !== item.id) return
      setHopping(false)
      requestAnimationFrame(() => setHopping(true))
      if (hopTimerRef.current) clearTimeout(hopTimerRef.current)
      hopTimerRef.current = setTimeout(() => setHopping(false), 560)
    }
    window.addEventListener('dock-bounce', onBounce)
    return () => {
      window.removeEventListener('dock-bounce', onBounce)
      if (hopTimerRef.current) clearTimeout(hopTimerRef.current)
    }
  }, [item.id])

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 }
    return val - bounds.x - bounds.width / 2
  })

  const sizeSync = useTransform(distance, [-135, 0, 135], [54, 78, 54])
  const size = useSpring(sizeSync, { mass: 0.1, stiffness: 210, damping: 18 })

  const { Icon } = item

  const handleClick = () => {
    setHopping(false)
    requestAnimationFrame(() => setHopping(true))
    onClick(item.id)
    if (hopTimerRef.current) clearTimeout(hopTimerRef.current)
    hopTimerRef.current = setTimeout(() => setHopping(false), 560)
  }

  return (
    <div className="relative flex flex-col items-center justify-end">
      {/* Light frosted hover tooltip matching reference */}
      {hovered && (
        <motion.div
          initial={{ opacity: 0, y: 4, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.1 }}
          className="pointer-events-none absolute -top-10 px-[10px] py-[3px] rounded-[6px] text-[13px] font-medium whitespace-nowrap bg-[#ececee]/92 text-[#1d1d1f] shadow-[0_6px_16px_rgba(0,0,0,0.22),0_0_0_0.5px_rgba(0,0,0,0.12)] backdrop-blur-xl"
        >
          {item.label}
        </motion.div>
      )}

      <motion.button
        ref={ref}
        type="button"
        data-dock-id={item.id}
        data-dock-app={item.id}
        onClick={handleClick}
        onContextMenu={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setHovered(false)
          onContextMenu(item, e.clientX)
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{ width: size, height: size, transformOrigin: 'bottom center' }}
        aria-label={item.label}
        className={`relative flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 transition-[filter] duration-150 hover:drop-shadow-[0_4px_10px_rgba(0,0,0,0.16)] ${
          hopping ? 'animate-dock-hop' : ''
        }`}
      >
        <Icon className="w-full h-full" />
      </motion.button>

      {/* Running app 4px dot */}
      <div className="h-[5px] flex items-center justify-center mt-[2px]">
        <span
          className={`h-1 w-1 rounded-full transition-opacity duration-200 bg-white/95 shadow-[0_0_3px_rgba(0,0,0,0.45)] ${
            isOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    </div>
  )
}

export default function Dock({
  openApps,
  hidden = false,
  dockMenuOpen = false,
  onOpenDockMenu,
  onCloseOverlays,
  onOpenApp,
  onHideApp,
  onQuitApp,
  onDockMouseEnter,
  onDockMouseLeave,
}) {
  const mouseX = useMotionValue(Infinity)
  const [ctxMenu, setCtxMenu] = useState(null)
  const menuVisible = dockMenuOpen && Boolean(ctxMenu)

  return (
    <>
      <div
        onMouseEnter={() => onDockMouseEnter?.()}
        onMouseLeave={() => {
          if (!menuVisible) onDockMouseLeave?.()
        }}
        className={`fixed bottom-[6px] left-1/2 -translate-x-1/2 z-[45] max-w-[calc(100vw-20px)] select-none transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
          hidden ? 'translate-y-[130%] pointer-events-none' : 'translate-y-0'
        }`}
      >
        <motion.div
          onMouseMove={(e) => mouseX.set(e.pageX)}
          onMouseLeave={() => mouseX.set(Infinity)}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="os-dock flex items-end gap-[4px] px-[6px] pt-[5px] pb-[3px]"
        >
          {DOCK_ITEMS.map((item, idx) =>
            item.divider ? (
              <div
                key={`divider-${idx}`}
                className="self-center h-10 w-px mx-[4px] bg-white/32"
              />
            ) : (
              <DockIcon
                key={item.id}
                item={item}
                mouseX={mouseX}
                isOpen={openApps.includes(item.id)}
                onClick={onOpenApp}
                onContextMenu={(target, x) => {
                  setCtxMenu({ item: target, x })
                  onOpenDockMenu?.()
                }}
              />
            )
          )}
        </motion.div>
      </div>

      {/* macOS-style right-click Dock context menu */}
      <AnimatePresence>
        {menuVisible && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.12 }}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            style={{
              left: Math.min(Math.max(12, ctxMenu.x - 76), window.innerWidth - 168),
              bottom: 84,
            }}
            className="os-ctx-menu pointer-events-auto fixed z-[68] w-[156px] p-1.5 select-none"
          >
            <button
              type="button"
              onClick={() => {
                onOpenApp(ctxMenu.item.id)
                setCtxMenu(null)
                onCloseOverlays?.()
              }}
              className="w-full px-2.5 py-[5px] rounded-[6px] text-left text-[12.5px] font-medium hover:bg-[#007aff] hover:text-white cursor-pointer"
            >
              Open
            </button>
            {openApps.includes(ctxMenu.item.id) && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onHideApp?.(ctxMenu.item.id)
                    setCtxMenu(null)
                    onCloseOverlays?.()
                  }}
                  className="w-full px-2.5 py-[5px] rounded-[6px] text-left text-[12.5px] font-medium hover:bg-[#007aff] hover:text-white cursor-pointer"
                >
                  Hide
                </button>
                <div className="my-1 h-px mx-2 bg-[var(--pop-sep)]" />
                <button
                  type="button"
                  onClick={() => {
                    onQuitApp?.(ctxMenu.item.id)
                    setCtxMenu(null)
                    onCloseOverlays?.()
                  }}
                  className="w-full px-2.5 py-[5px] rounded-[6px] text-left text-[12.5px] font-medium hover:bg-[#007aff] hover:text-white cursor-pointer"
                >
                  Quit
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
