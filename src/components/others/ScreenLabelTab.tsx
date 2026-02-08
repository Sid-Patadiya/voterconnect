import {StyleSheet, Text, View, Animated, useAnimatedValue} from 'react-native';
import React, {memo, useContext, useEffect, useRef} from 'react';
import {Colors, Fonts, moderateScale} from '@utils/theme';
import {useIsFocused} from '@react-navigation/native';
import {ThemeContext} from '@context/ThemeContext';

const ScreenLabelTab: React.FC<{label: string; width: number}> = ({
  label,
  width,
}) => {
  const theme = useContext(ThemeContext);

  const isFocused: boolean = useIsFocused();
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    theme?.isShowTabs && isFocused ? hide() : show();
  }, [isFocused, theme?.isShowTabs]);

  const show = () => {
    Animated.timing(translateX, {
      toValue: 0,
      delay: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const hide = () => {
    Animated.timing(translateX, {
      toValue: -35,
      delay: 1500,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  if (!theme?.isShowTabs) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          minHeight: width,
          maxHeight: width * 2,
          transform: [{translateX: translateX}],
        },
      ]}>
      <Text style={[styles.labelStyle, {width: width}]}>{label}</Text>
    </Animated.View>
  );
};

export default memo(ScreenLabelTab);

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors['dark'].PRIMARY_COLOR,
    position: 'absolute',
    top: moderateScale(100),
    width: undefined,
    zIndex: 5000,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: moderateScale(16),
    borderTopRightRadius: moderateScale(10),
    borderBottomRightRadius: moderateScale(10),
  },
  labelStyle: {
    position: 'absolute',
    fontSize: moderateScale(15),
    color: Colors['light'].WHITE,
    fontFamily: Fonts.SemiBold,
    textAlign: 'center',
    textTransform: 'uppercase',
    transform: [
      {
        rotate: '-90deg',
      },
    ],
  },
});
