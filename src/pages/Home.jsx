import { useState, Suspense, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import Loader from '../components/Loader'
import SnowHill from '../models/SnowHill'
import Sky from '../models/Sky'
import Snowfall from '../models/Snowfall'
import HomeInfo from '../components/HomeInfo'
import { cycleStage, DESCENT_END } from '../models/hillTerrain'

import sakura from '../assets/sakura.mp3'
import { soundoff, soundon } from '../assets/icons'

const wrap01 = (value) => ((value % 1) + 1) % 1

const Home = () => {
  const audioRef = useRef(new Audio(sakura));
  audioRef.current.volume = 0.4;
  audioRef.current.loop = true;

  const scrollProgress = useRef(0);
  const touchY = useRef(null);
  const [currentStage, setCurrentStage] = useState(1);
  const [onLift, setOnLift] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(true);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);

  useEffect(() => {
    if (isPlayingMusic) {
      audioRef.current.play();
    }

    return () => {
      audioRef.current.pause();
    }
  }, [isPlayingMusic])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);

    const syncUi = () => {
      const cycle = wrap01(scrollProgress.current);
      setCurrentStage(cycleStage(cycle));
      setOnLift(cycle > DESCENT_END);
      setShowScrollHint(Math.abs(scrollProgress.current) < 0.04);
    }

    const onWheel = (event) => {
      event.preventDefault();
      scrollProgress.current += event.deltaY * 0.0009;
      syncUi();
    }

    const onTouchStart = (event) => {
      touchY.current = event.touches[0].clientY;
    }

    const onTouchMove = (event) => {
      if (touchY.current == null) return;
      event.preventDefault();
      const nextY = event.touches[0].clientY;
      scrollProgress.current += (touchY.current - nextY) * 0.0022;
      touchY.current = nextY;
      syncUi();
    }

    const onKeyDown = (event) => {
      if (['ArrowDown', 'PageDown', ' '].includes(event.key)) {
        event.preventDefault();
        scrollProgress.current += 0.045;
        syncUi();
      } else if (['ArrowUp', 'PageUp'].includes(event.key)) {
        event.preventDefault();
        scrollProgress.current -= 0.045;
        syncUi();
      }
    }

    syncUi();
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    }
  }, [])

  return (
    <section className='relative w-full h-screen overflow-hidden'>
      <div className='absolute top-28 left-0 right-0 z-10 flex items-center justify-center pointer-events-none'>
        <div className='pointer-events-auto'>
          {currentStage && <HomeInfo currentStage={currentStage}/>}
        </div>
      </div>
      <Canvas
        className='w-full h-screen bg-transparent'
        style={{ touchAction: 'none' }}
        camera={{ position: [0, 8, 8], fov: 55, near: 0.1, far: 1000 }}
      >
        <Suspense fallback={<Loader />}>
          <directionalLight position={[6, 10, 4]} intensity={2.1}/>
          <ambientLight intensity={0.55}/>
          <hemisphereLight skyColor="#d7ecff" groundColor="#9bb4c4" intensity={1.05} />

          <Snowfall />
          <Sky />

          <SnowHill
            position={[0, -1.2, 0]}
            rotation={[0, 0, 0]}
            scrollProgress={scrollProgress}
          />
        </Suspense>
      </Canvas>

      {showScrollHint && (
        <p className='absolute bottom-16 left-0 right-0 z-10 text-center text-slate-600 font-medium pointer-events-none'>
          Scroll to ride down the hill
        </p>
      )}

      {onLift && (
        <p className='absolute bottom-16 left-0 right-0 z-10 text-center text-slate-600 font-medium pointer-events-none'>
          Lift back to the top
        </p>
      )}

      <div className='absolute bottom-2 ldft-2 z-10'>
        <img
          src={isPlayingMusic ? soundon : soundoff}
          alt='music'
          className='w-10 h-10 cursor-pointer object-contain'
          onClick={() => setIsPlayingMusic(!isPlayingMusic)}
          />
      </div>
    </section>
  )
}

export default Home
