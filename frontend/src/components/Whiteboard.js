import React, { useRef, useEffect, useState } from 'react';

function Whiteboard({ socket, roomId }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [context, setContext] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = canvas.parentElement.clientWidth; 
    canvas.height = 400; 
    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 3;
    setContext(ctx);

    socket.on('draw', (data) => {
      const { x0, y0, x1, y1 } = data;
      drawLine(ctx, x0, y0, x1, y1);
    });

    return () => socket.off('draw');
  }, [socket]);

  const drawLine = (ctx, x0, y0, x1, y1) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.closePath();
  };

  const startDrawing = (e) => {
    setIsDrawing(true);
    const { offsetX, offsetY } = e.nativeEvent;
    context.beginPath();
    context.moveTo(offsetX, offsetY);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const { offsetX, offsetY } = e.nativeEvent;
    drawLine(context, context.lastX || offsetX, context.lastY || offsetY, offsetX, offsetY);
    context.lastX = offsetX;
    context.lastY = offsetY;
    
    socket.emit('draw', { 
      roomId, 
      x0: context.lastX || offsetX, 
      y0: context.lastY || offsetY, 
      x1: offsetX, 
      y1: offsetY 
    });
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    context.lastX = null;
    context.lastY = null;
  };

  return (
    <div className="card mt-4 shadow-sm">
      <div className="card-header bg-dark text-white">Whiteboard</div>
      <div className="card-body p-0">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          style={{ cursor: 'crosshair', display: 'block' }}
        />
      </div>
    </div>
  );
}

export default Whiteboard;