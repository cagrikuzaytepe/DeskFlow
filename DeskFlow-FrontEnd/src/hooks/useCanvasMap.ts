import { useState, useCallback, useRef, useEffect } from 'react';

interface CanvasMapOptions {
    containerWidth: number;
    containerHeight: number;
    imageWidth: number;
    imageHeight: number;
}

interface CanvasMapResult {
    scale: number;
    offsetX: number;
    offsetY: number;
    stageWidth: number;
    stageHeight: number;
    toCanvasCoords: (x: number, y: number) => { x: number; y: number };
    toWorldCoords: (x: number, y: number) => { x: number; y: number };
}

export function useCanvasMap(): CanvasMapResult & {
    containerRef: React.RefObject<HTMLDivElement | null>;
    updateDimensions: (imageWidth: number, imageHeight: number) => void;
} {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [dimensions, setDimensions] = useState<CanvasMapOptions>({
        containerWidth: 800,
        containerHeight: 600,
        imageWidth: 800,
        imageHeight: 600,
    });

    const updateDimensions = useCallback((imageWidth: number, imageHeight: number) => {
        if (containerRef.current) {
            const containerWidth = containerRef.current.offsetWidth;
            const containerHeight = containerRef.current.offsetHeight;
            setDimensions({ containerWidth, containerHeight, imageWidth, imageHeight });
        }
    }, []);

    useEffect(() => {
        const handleResize = () => {
            if (containerRef.current) {
                setDimensions((prev) => ({
                    ...prev,
                    containerWidth: containerRef.current!.offsetWidth,
                    containerHeight: containerRef.current!.offsetHeight,
                }));
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Calculate scale to fit image in container while maintaining aspect ratio
    const scaleX = dimensions.containerWidth / dimensions.imageWidth;
    const scaleY = dimensions.containerHeight / dimensions.imageHeight;
    const scale = Math.min(scaleX, scaleY, 1); // Don't scale up, only down

    const stageWidth = dimensions.imageWidth * scale;
    const stageHeight = dimensions.imageHeight * scale;
    const offsetX = (dimensions.containerWidth - stageWidth) / 2;
    const offsetY = (dimensions.containerHeight - stageHeight) / 2;

    // Convert world coordinates (original image) to canvas coordinates
    const toCanvasCoords = useCallback(
        (x: number, y: number) => ({
            x: x * scale,
            y: y * scale,
        }),
        [scale]
    );

    // Convert canvas coordinates to world coordinates
    const toWorldCoords = useCallback(
        (x: number, y: number) => ({
            x: x / scale,
            y: y / scale,
        }),
        [scale]
    );

    return {
        scale,
        offsetX,
        offsetY,
        stageWidth,
        stageHeight,
        toCanvasCoords,
        toWorldCoords,
        containerRef,
        updateDimensions,
    };
}
