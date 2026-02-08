import {Dimensions} from 'react-native';

const {width, height} = Dimensions.get('window');

export const DEVICE_HEIGHT: number = height;
export const DEVICE_WIDTH: number = width;
export const DEVICE_HEIGHT_STATUSBAR: number = Dimensions.get('screen').height;

const guidelineBaseWidth: number = 375;
const guidelineBaseHeight: number = 813;

const scale = (size: number): number => (width / guidelineBaseWidth) * size;
const verticalScale = (size: number): number =>
  (height / guidelineBaseHeight) * size;
const moderateScale = (size: number, factor: number = 0.5): number =>
  size + (scale(size) - size) * factor;

export {scale, verticalScale, moderateScale};

const CommonColors = {
  WHITE: '#FFFFFF',
  BLACK: '#000',
  SECONDARY_BLACK: '#262626',
  TRANSPARENT: '#00000000',
  PRIMARY_COLOR: '#0063FF',
  PRIMARY_LIGHT_COLOR: 'rgba(0,99,255,0.4)',
  SECONDARY_COLOR: 'rgba(0,99,255,0.8)',
  RED: '#F00F00',
  LIGHT_GREY: '#f8f8f8',
  GREY: '#C4C2C4',
  DARK_GREY_COLOR: '#828282',
  DARK_PINK: '#9F0D7F',
};

const dark = {  
  BACKGROUND: '#000000',
  CARD: '#262626',
  TEXT: '#ffffff',
  BORDER: 'rgba(255,255,255,0.6)',
  TEXT_REVERSE: '#262626',
  ...CommonColors,
};

const light = {
  BACKGROUND: '#ffffff',
  CARD: '#ffffff',
  TEXT: '#262626',
  TEXT_REVERSE: '#ffffff',
  BORDER: '#C4C2C4',
  ...CommonColors,
};


export const Colors = {
  dark: dark,
  light: light,
};

export const Fonts = {
  Bold: 'RethinkSans-Bold',
  ExtraBold: 'RethinkSans-ExtraBold',
  Medium: 'RethinkSans-Medium',
  Regular: 'RethinkSans-Regular',
  SemiBold: 'RethinkSans-SemiBold',
};
