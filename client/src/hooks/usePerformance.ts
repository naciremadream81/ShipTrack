import { useEffect, useRef } from 'react';

interface PerformanceMetrics {
  renderTime: number;
  mountTime: number;
  updateCount: number;
}

export function usePerformance(componentName: string) {
  const startTime = useRef(performance.now());
  const mountTime = useRef<number | null>(null);
  const updateCount = useRef(0);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      mountTime.current = performance.now() - startTime.current;
      isFirstRender.current = false;
    } else {
      updateCount.current++;
    }

    const renderTime = performance.now() - startTime.current;
    
    // Log performance metrics in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${componentName}:`, {
        renderTime: `${renderTime.toFixed(2)}ms`,
        mountTime: mountTime.current ? `${mountTime.current.toFixed(2)}ms` : 'N/A',
        updateCount: updateCount.current,
      });
    }

    // Reset timer for next render
    startTime.current = performance.now();
  });

  return {
    renderTime: performance.now() - startTime.current,
    mountTime: mountTime.current,
    updateCount: updateCount.current,
  };
}
