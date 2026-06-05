import { useRef } from 'react'

export function useDragDrop({ todo, draggedIdRef, draggedCompletedRef, onReorder }) {
  const liRef = useRef(null)

  function removeDragIndicators() {
    liRef.current?.classList.remove('drag-over-top', 'drag-over-bottom')
  }

  const dragHandlers = {
    onDragStart(e) {
      draggedIdRef.current = todo.id
      draggedCompletedRef.current = todo.completed
      e.dataTransfer.effectAllowed = 'move'
      requestAnimationFrame(() => liRef.current?.classList.add('is-dragging'))
    },
    onDragEnd() {
      if (liRef.current) {
        liRef.current.draggable = false
        liRef.current.classList.remove('is-dragging')
      }
      draggedIdRef.current = null
      draggedCompletedRef.current = null
      removeDragIndicators()
    },
    onDragOver(e) {
      if (draggedIdRef.current === null || draggedIdRef.current === todo.id) return
      if (draggedCompletedRef.current !== todo.completed) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
      const midY = liRef.current.getBoundingClientRect().top + liRef.current.offsetHeight / 2
      liRef.current.classList.toggle('drag-over-top', e.clientY < midY)
      liRef.current.classList.toggle('drag-over-bottom', e.clientY >= midY)
    },
    onDragLeave(e) {
      if (!liRef.current?.contains(e.relatedTarget)) removeDragIndicators()
    },
    onDrop(e) {
      e.preventDefault()
      if (draggedIdRef.current === null || draggedIdRef.current === todo.id) return
      if (draggedCompletedRef.current !== todo.completed) return
      const midY = liRef.current.getBoundingClientRect().top + liRef.current.offsetHeight / 2
      onReorder(draggedIdRef.current, todo.id, e.clientY < midY)
      removeDragIndicators()
    },
  }

  return { liRef, dragHandlers }
}
