'use client';
import { type RefObject, useLayoutEffect, useRef, useState } from 'react';

interface MouseState {
  x: number | null;
  y: number | null;
  elementX: number | null;
  elementY: number | null;
  elementPositionX: number | null;
  elementPositionY: number | null;
}

export function useMouse(): [MouseState, RefObject<HTMLDivElement | null>] {
  const [state, setState] = useState<MouseState>({
    x: null,
    y: null,
    elementX: null,
    elementY: null,
    elementPositionX: null,
    elementPositionY: null,
  });

  const ref = useRef<HTMLDivElement | null>(null);
  const lastMousePosition = useRef({ x: 0, y: 0 });

  useLayoutEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      lastMousePosition.current = {
        x: event.clientX,
        y: event.clientY
      };

      const newState: Partial<MouseState> = {
        x: event.clientX + window.scrollX,
        y: event.clientY + window.scrollY,
      };

      if (ref.current instanceof Element) {
        const { left, top } = ref.current.getBoundingClientRect();
        const elementPositionX = left + window.scrollX;
        const elementPositionY = top + window.scrollY;
        const elementX = event.clientX + window.scrollX - elementPositionX;
        const elementY = event.clientY + window.scrollY - elementPositionY;

        newState.elementX = elementX;
        newState.elementY = elementY;
        newState.elementPositionX = elementPositionX;
        newState.elementPositionY = elementPositionY;
      }

      setState((s) => ({
        ...s,
        ...newState,
      }));
    };

    const handleScroll = () => {
      const { x, y } = lastMousePosition.current;
      const newState: Partial<MouseState> = {
        x: x + window.scrollX,
        y: y + window.scrollY,
      };

      if (ref.current instanceof Element) {
        const { left, top } = ref.current.getBoundingClientRect();
        const elementPositionX = left + window.scrollX;
        const elementPositionY = top + window.scrollY;
        const elementX = x + window.scrollX - elementPositionX;
        const elementY = y + window.scrollY - elementPositionY;

        newState.elementX = elementX;
        newState.elementY = elementY;
        newState.elementPositionX = elementPositionX;
        newState.elementPositionY = elementPositionY;
      }

      setState((s) => ({
        ...s,
        ...newState,
      }));
    };

    document.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return [state, ref];
}