'use client'

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { useLocale } from './Locale'

type Drag = { pointer: number; x: number; y: number; scroll: number; moved: boolean }

const CONTROL = 'a, button, input, textarea, select, summary, [role="button"], [contenteditable="true"]'

export function ComparisonScroller({ count, children }: { count: number; children: ReactNode }) {
  const { t } = useLocale()
  const strip = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag>(null)
  const [dragging, setDragging] = useState(false)
  const [edges, setEdges] = useState({ left: false, right: false })
  const enabled = count > 2

  useEffect(() => {
    const element = strip.current
    if (!element || !enabled) return
    const measure = () => {
      const left = element.scrollLeft > 2
      const right = element.scrollWidth - element.clientWidth - element.scrollLeft > 2
      setEdges((before) => before.left === left && before.right === right ? before : { left, right })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    element.addEventListener('scroll', measure, { passive: true })
    measure()
    return () => {
      observer.disconnect()
      element.removeEventListener('scroll', measure)
    }
  }, [count, enabled])

  function down(event: PointerEvent<HTMLDivElement>) {
    if (!enabled || event.pointerType !== 'mouse' || event.button !== 0 || event.target instanceof Element && event.target.closest(CONTROL)) return
    drag.current = {
      pointer: event.pointerId, x: event.clientX, y: event.clientY,
      scroll: event.currentTarget.scrollLeft, moved: false,
    }
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current
    if (!start || start.pointer !== event.pointerId) return
    const delta = event.clientX - start.x
    if (!start.moved) {
      if (Math.abs(delta) < 6 || Math.abs(delta) < Math.abs(event.clientY - start.y)) return
      start.moved = true
      event.currentTarget.style.scrollSnapType = 'none'
      event.currentTarget.setPointerCapture(event.pointerId)
      const selection = window.getSelection()
      if (selection?.anchorNode && event.currentTarget.contains(selection.anchorNode)) selection.removeAllRanges()
      setDragging(true)
    }
    event.preventDefault()
    event.currentTarget.scrollLeft = start.scroll - delta
  }

  function end(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer !== event.pointerId) return
    drag.current = null
    event.currentTarget.style.removeProperty('scroll-snap-type')
    setDragging(false)
  }

  return (
    <Box>
      {enabled && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {t('scrollResults')}
        </Typography>
      )}
      <Box sx={{ position: 'relative' }}>
        <Box
          ref={strip}
          role="region"
          aria-label={t('comparisonResults')}
          tabIndex={enabled ? 0 : undefined}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onLostPointerCapture={end}
          onPointerLeave={(event) => { if (!drag.current?.moved) end(event) }}
          sx={{
            overflowX: 'auto', pb: 1,
            scrollSnapType: enabled ? 'x proximity' : undefined,
            overscrollBehaviorX: enabled ? 'contain' : undefined,
            cursor: enabled ? (dragging ? 'grabbing' : 'grab') : undefined,
            userSelect: dragging ? 'none' : undefined,
          }}
        >
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: enabled ? 'repeat(' + count + ', 100%)' : 'minmax(0, 1fr)',
              md: count === 1 ? 'minmax(0, 1fr)' : 'repeat(' + count + ', calc((100% - 24px) / 2))',
            },
            columnGap: 3,
            rowGap: { xs: !enabled ? 3 : 0, md: 0 },
            '& > *': { scrollSnapAlign: 'start' },
          }}>
            {children}
          </Box>
        </Box>
        {enabled && edges.left && <Edge direction="left" />}
        {enabled && edges.right && <Edge direction="right" />}
      </Box>
    </Box>
  )
}

function Edge({ direction }: { direction: 'left' | 'right' }) {
  return (
    <Box
      aria-hidden
      data-scroll-edge={direction}
      sx={{
        position: 'absolute', top: 0, bottom: 14, width: 35, [direction]: 0, pointerEvents: 'none',
        background: (theme) => 'linear-gradient(to ' + direction + ', transparent, ' + theme.palette.background.default + ')',
      }}
    >
      <Box sx={{
        position: 'absolute', top: 46, [direction]: 2, display: 'grid', placeItems: 'center',
        width: 26, height: 26, bgcolor: 'background.paper', color: 'primary.main',
        border: 1, borderColor: 'divider', borderRadius: '50%', boxShadow: 1,
      }}>
        {direction === 'left' ? <ChevronLeftIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
      </Box>
    </Box>
  )
}
