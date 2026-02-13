import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  Animated,
  Easing,
} from 'react-native';
import { ASCIIText } from './ASCIIText';
import { COLORS, ASCII, APP_BUILD } from '../utils/constants';
import { gameHaptics } from '../utils/sounds';
import { ShareTarget } from '../utils/share';

interface GameOverProps {
  visible: boolean;
  score: number;
  bestScore: number;
  isNewBest: boolean;
  gameOverReason?: string;
  screenshotUri?: string | null;
  onSaveScreenshot?: () => Promise<void> | void;
  onShareScreenshot?: (target: ShareTarget) => Promise<void> | void;
  onRestart: () => void;
  onHome: () => void;
}

export function GameOver({
  visible,
  score,
  bestScore,
  isNewBest,
  gameOverReason,
  screenshotUri,
  onSaveScreenshot,
  onShareScreenshot,
  onRestart,
  onHome,
}: GameOverProps) {
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [shareHint, setShareHint] = useState('Tap SHARE to open options');
  const waveAnim = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    if (!visible) {
      setShowShareOptions(false);
      setShareHint('Tap SHARE to open options');
    }
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const loop = Animated.loop(
      Animated.timing(waveAnim, {
        toValue: 1,
        duration: 1200,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => {
      loop.stop();
      waveAnim.setValue(0);
    };
  }, [visible, waveAnim]);

  const handleRestart = () => {
    gameHaptics.buttonPress();
    onRestart();
  };

  const handleHome = () => {
    gameHaptics.buttonPress();
    onHome();
  };

  const handleOpenShare = () => {
    gameHaptics.selection();
    setShowShareOptions(true);
    setShareHint('Choose WhatsApp, X, or Insta');
  };

  const handleShare = async (target: ShareTarget) => {
    if (!screenshotUri) {
      setShareHint('Screenshot not ready yet');
      return;
    }
    gameHaptics.buttonPress();
    await onShareScreenshot?.(target);
  };

  const shareButtonAnimStyle = {
    transform: [
      {
        scale: waveAnim.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [1, 1.06, 1],
        }),
      },
    ],
    opacity: waveAnim.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0.9, 1, 0.9],
    }),
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Top border */}
          <ASCIIText color="primary" center>
            {ASCII.TOP_LEFT}{ASCII.HORIZONTAL.repeat(22)}{ASCII.TOP_RIGHT}
          </ASCIIText>

          {/* Title */}
          <View style={styles.row}>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText color="secondary" size="lg" glow center style={styles.title}>
              GAME OVER
            </ASCIIText>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          </View>

          {/* Divider */}
          <ASCIIText color="primary" center>
            {ASCII.VERTICAL}{ASCII.HORIZONTAL.repeat(22)}{ASCII.VERTICAL}
          </ASCIIText>

          {/* New High Score Banner */}
          {isNewBest && (
            <View style={styles.row}>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
              <ASCIIText color="warning" size="sm" glow center style={styles.content}>
                {'  '}★ NEW HIGH SCORE ★{'  '}
              </ASCIIText>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            </View>
          )}

          {/* Score */}
          <View style={styles.row}>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText color="textDimmed" center style={styles.content}>
              {'      '}SCORE{'       '}
            </ASCIIText>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          </View>
          <View style={styles.row}>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText color="primary" size="xl" glow center style={styles.content}>
              {score.toLocaleString().padStart(12, ' ').padEnd(22, ' ')}
            </ASCIIText>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          </View>

          {/* Best Score */}
          <View style={styles.row}>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText color="textDimmed" center style={styles.content}>
              {'       '}BEST{'        '}
            </ASCIIText>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          </View>
          <View style={styles.row}>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText color="accent" size="lg" center style={styles.content}>
              {bestScore.toLocaleString().padStart(12, ' ').padEnd(22, ' ')}
            </ASCIIText>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          </View>

          {!!gameOverReason && (
            <View style={styles.row}>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
              <ASCIIText color="warning" size="xs" center style={styles.content}>
                {`REASON: ${gameOverReason}`.slice(0, 22).padEnd(22, ' ')}
              </ASCIIText>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            </View>
          )}
          <View style={styles.row}>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText color="textDimmed" size="xs" center style={styles.content}>
              {`BUILD: ${APP_BUILD}`.slice(0, 22).padEnd(22, ' ')}
            </ASCIIText>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          </View>

          {/* Empty row */}
          <View style={styles.row}>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText color="primary" center style={styles.content}>
              {'                      '}
            </ASCIIText>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          </View>

          {!!screenshotUri && (
            <View style={styles.previewBox}>
              <Image
                source={{ uri: screenshotUri }}
                style={styles.previewImage}
                resizeMode="cover"
              />
              <ASCIIText color="textDimmed" size="xs" center>
                Final screenshot
              </ASCIIText>
            </View>
          )}

          <View style={styles.shareHandleWrap}>
            <View style={styles.shareHandle} />
            <ASCIIText color="textDimmed" size="xs" center>
              {shareHint}
            </ASCIIText>
            <View style={styles.shareActionRow}>
              <Animated.View style={shareButtonAnimStyle}>
                <TouchableOpacity onPress={handleOpenShare} style={styles.shareButton}>
                  <ASCIIText color="warning" size="sm" glow>[ SHARE ]</ASCIIText>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </View>

          {showShareOptions && (
            <View style={styles.shareOptionsRow}>
              <TouchableOpacity onPress={() => handleShare('whatsapp')}>
                <ASCIIText color="primary" size="xs">[WHATSAPP]</ASCIIText>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleShare('x')}>
                <ASCIIText color="accent" size="xs">[X]</ASCIIText>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleShare('insta')}>
                <ASCIIText color="secondary" size="xs">[INSTA]</ASCIIText>
              </TouchableOpacity>
            </View>
          )}

          {/* Buttons */}
          <TouchableOpacity onPress={handleRestart} activeOpacity={0.7}>
            <View style={styles.row}>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
              <ASCIIText color="primary" center style={styles.button}>
                {'   '}[R] RESTART{'    '}
              </ASCIIText>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            </View>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleHome} activeOpacity={0.7}>
            <View style={styles.row}>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
              <ASCIIText color="accent" center style={styles.button}>
                {'   '}[H] HOME{'      '}
              </ASCIIText>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            </View>
          </TouchableOpacity>

          {/* Bottom border */}
          <ASCIIText color="primary" center>
            {ASCII.BOTTOM_LEFT}{ASCII.HORIZONTAL.repeat(22)}{ASCII.BOTTOM_RIGHT}
          </ASCIIText>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: COLORS.background,
    padding: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  title: {
    width: 176,
  },
  content: {
    width: 176,
  },
  button: {
    width: 176,
    paddingVertical: 5,
  },
  previewBox: {
    alignItems: 'center',
    marginVertical: 8,
  },
  previewImage: {
    width: 176,
    height: 110,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: '#111111',
  },
  shareHandleWrap: {
    alignItems: 'center',
    marginBottom: 8,
  },
  shareHandle: {
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.dimmed,
    marginBottom: 4,
  },
  shareOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginBottom: 8,
    gap: 8,
  },
  shareActionRow: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 4,
  },
  shareButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.warning,
    backgroundColor: 'rgba(255, 255, 0, 0.08)',
  },
});
