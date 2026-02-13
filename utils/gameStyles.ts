import { StyleSheet } from 'react-native';
import { COLORS } from './constants';

export const gameScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  backButton: {
    padding: 5,
  },
  pauseButton: {
    minWidth: 50,
    alignItems: 'flex-end',
    padding: 5,
  },
  gameShot: {
    flex: 1,
  },
  gameArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  rendererWrap: {
    alignItems: 'center',
  },
  instructions: {
    minHeight: 30,
    paddingBottom: 12,
  },
});
