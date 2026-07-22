"use client";
import React, { useEffect, useRef } from 'react';

interface ClapListenerProps {
  onClap: () => void;
}

export default function ClapListener({ onClap }: ClapListenerProps) {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastClapTimeRef = useRef<number>(0);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let analyser: AnalyserNode | null = null;
    let animFrame: number;

    const initAudio = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        analyser = audioCtxRef.current.createAnalyser();
        analyser.fftSize = 256;

        const source = audioCtxRef.current.createMediaStreamSource(stream);
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const detectSpike = () => {
          if (!analyser) return;
          analyser.getByteFrequencyData(dataArray);

          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const average = sum / dataArray.length;

          // Transient energy spike threshold for clap
          if (average > 75) {
            const now = Date.now();
            const delta = now - lastClapTimeRef.current;

            // Double clap check within 400ms - 1000ms
            if (delta > 300 && delta < 1000) {
              console.log('Double clap detected! Waking Friday...');
              onClap();
              lastClapTimeRef.current = 0;
            } else {
              lastClapTimeRef.current = now;
            }
          }

          animFrame = requestAnimationFrame(detectSpike);
        };

        detectSpike();
      } catch (err) {
        console.warn('Microphone permission not granted for ClapListener:', err);
      }
    };

    initAudio();

    return () => {
      if (animFrame) cancelAnimationFrame(animFrame);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, [onClap]);

  return null; // Silent ambient listener
}
