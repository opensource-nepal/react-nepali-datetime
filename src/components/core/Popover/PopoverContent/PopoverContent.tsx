import React, { useRef, useLayoutEffect, useCallback } from 'react'

import styles from './PopoverContent.module.scss'
import classNames from '../../../../utils/classNames'

const VIEWPORT_MARGIN = 8

interface IPopoverContentProps {
  children: React.ReactNode
  popoverChildRef?: React.RefObject<HTMLDivElement | null>
  onOutsideClick?: () => void
  onMouseDown?: (event: React.MouseEvent) => void
  onBlur?: (event: React.FocusEvent) => void
}

const PopoverContent: React.FC<IPopoverContentProps> = ({
  popoverChildRef,
  children,
  onOutsideClick,
  onMouseDown,
  onBlur,
}) => {
  const popupRef = useRef<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    const anchor = popoverChildRef?.current
    const popup = popupRef.current
    if (!anchor || !popup) {
      return
    }

    const viewport = window.visualViewport
    const placePopup = () => {
      const { top, left, bottom } = anchor.getBoundingClientRect()
      const x = viewport?.offsetLeft ?? 0
      const y = viewport?.offsetTop ?? 0
      const width = viewport?.width ?? window.innerWidth
      const height = viewport?.height ?? window.innerHeight
      // Pinch zoom can make the visible area narrower than 100vw.
      popup.style.maxWidth = `${Math.max(0, width - 2 * VIEWPORT_MARGIN)}px`
      const above = top - y - VIEWPORT_MARGIN
      const below = y + height - bottom - VIEWPORT_MARGIN
      const openAbove = popup.scrollHeight > below && above > below

      const rightLimit = x + width - VIEWPORT_MARGIN - popup.offsetWidth
      const popupLeft = Math.max(x + VIEWPORT_MARGIN, Math.min(left, rightLimit))
      popup.style.left = `${popupLeft - left}px`
      popup.style.top = openAbove ? 'auto' : '100%'
      popup.style.bottom = openAbove ? '100%' : 'auto'
      popup.style.maxHeight = `${Math.max(0, openAbove ? above : below)}px`
    }

    placePopup()
    // The number of weeks can change when browsing between months.
    const observer = window.ResizeObserver ? new ResizeObserver(placePopup) : null
    observer?.observe(anchor)
    observer?.observe(popup.firstElementChild ?? popup)
    window.addEventListener('resize', placePopup)
    window.addEventListener('scroll', placePopup, true)
    viewport?.addEventListener('resize', placePopup)
    viewport?.addEventListener('scroll', placePopup)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', placePopup)
      window.removeEventListener('scroll', placePopup, true)
      viewport?.removeEventListener('resize', placePopup)
      viewport?.removeEventListener('scroll', placePopup)
    }
  }, [popoverChildRef])

  const closeIfOutside = useCallback(
    (target: Node | null) => {
      if (
        !popoverChildRef?.current?.contains(target) &&
        !popupRef.current?.contains(target)
      ) {
        onOutsideClick?.()
      }
    },
    [popoverChildRef, onOutsideClick]
  )

  useLayoutEffect(() => {
    const handleOutsideClick = (event: MouseEvent) =>
      closeIfOutside(event.target as Node)
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [closeIfOutside])

  return (
    <div
      className={classNames('ndt-popover-content', styles.popoverContent)}
      ref={popupRef}
      onMouseDown={onMouseDown}
      onBlur={event => {
        onBlur?.(event)
        closeIfOutside(event.relatedTarget)
      }}
      tabIndex={-1}
    >
      {children}
    </div>
  )
}

export default PopoverContent
