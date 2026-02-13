import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { GameEngine as RNGameEngine } from 'react-native-game-engine';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { COLORS } from '../utils/constants';

const { width, height } = Dimensions.get('window');

interface GameEngineProps {
  systems: any[];
  entities: any;
  running: boolean;
  onEvent?: (event: any) => void;
  children?: React.ReactNode;
  style?: any;
}

export function GameEngineWrapper({
  systems,
  entities,
  running,
  onEvent,
  children,
  style,
}: GameEngineProps) {
  const engineRef = useRef<any>(null);

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={[styles.gameContainer, style]}>
        <RNGameEngine
          ref={engineRef}
          style={styles.engine}
          systems={systems}
          entities={entities}
          running={running}
          onEvent={onEvent}
        />
        {children}
      </View>
    </GestureHandlerRootView>
  );
}

export function useGameLoop(
  callback: (deltaTime: number) => void,
  running: boolean
) {
  const frameRef = useRef<number | undefined>(undefined);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!running) {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      return;
    }

    const loop = (time: number) => {
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = time;
      }
      const deltaTime = time - lastTimeRef.current;
      lastTimeRef.current = time;

      callback(deltaTime);
      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [callback, running]);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  gameContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  engine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
